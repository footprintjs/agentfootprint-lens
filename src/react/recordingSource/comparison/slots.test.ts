import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { expect, it, vi } from 'vitest';
import { projectRecordingSource, readRecordingSubflow } from '../../../core/recordingSourceCodec/index.js';
import { openLensRecordingSource } from '../open.js';
import { recordedFork } from './occurrence.js';
import { responseWitness } from './response.js';
import { readSlots } from './slots.js';

const fixture = () => JSON.parse(gunzipSync(readFileSync('test/recording/fixtures/nl2/two-branches.json.gz')).toString());

it.each(['inline', 'cold', 'warm', 'wrong holder', 'wrong owner', 'host refusal', 'proved absence'] as const)(
  'binds %s slot evidence to the exact recorded side', async (mode) => {
    const full = fixture();
    const root = projectRecordingSource(full);
    if (root.status !== 'ready') throw Error('fixture root');
    const holder = 'amber/sf-llm-call/sf-system-prompt#9';
    const otherHolder = 'cobalt/sf-llm-call/sf-system-prompt#11';
    const readSubflow = vi.fn(async (request) => {
      const value = readRecordingSubflow(full, request);
      if (value.status !== 'ready') return { status: 'unavailable' } as const;
      let child: { result: unknown; payloads?: import('../../../core/recordingSourceCodec/index.js').RecordedInvocationPayloads } = value.value;
      if (request.mountRuntimeStageId === holder) {
        const result = structuredClone(child.result) as { treeContext: { logAddress: { logRunId: string } } };
        if (mode === 'wrong owner') result.treeContext.logAddress.logRunId = 'other-log-owner';
        if (mode === 'host refusal') child = { ...child, result, payloads: { exit: {
          status: 'unavailable', reason: 'private host diagnostic',
        } } };
        else if (mode !== 'inline' && mode !== 'proved absence') child = { ...child, result, payloads: {
          exit: { status: 'ready', value: 'Verified cached slot' },
        } };
      }
      return { status: 'ready', coverage: 'whole', value: child } as const;
    });
    const opened = await openLensRecordingSource({ reader: { readSubflow,
      async readRoot() { return { status: 'ready', coverage: 'whole', value: root.value }; },
    } });
    if (opened.status !== 'ready') throw Error('fixture source');
    const source = opened.source;
    const lease = new AbortController();
    try {
      const fork = recordedFork(source.getSnapshot())!;
      const witness = responseWitness(source.getSnapshot(), fork, fork.sides[0]!.request!)!;
      expect(await source.resolveAddress(witness.address)).toEqual(witness.address);
      const recorder = source.observed.recorder;
      const graph = recorder.getStepGraph()!;
      vi.spyOn(recorder, 'getStepGraph').mockReturnValue({ ...graph, nodes: [...graph.nodes.filter(row =>
        row.runtimeStageId !== witness.address.runtimeStageId), {
        id: 'fixture-holder', kind: 'llm->user', runtimeStageId: witness.address.runtimeStageId,
        slotBoundaries: { systemPrompt: {
          runtimeStageId: mode === 'wrong holder' ? otherHolder : holder,
          ...(mode === 'inline' || mode === 'wrong holder' ? { exitPayload: 'Authorized inline slot' }
            : mode === 'proved absence' ? {} : { exitPayloadWith: 'invocation' }),
        } },
      } as (typeof graph.nodes)[number]] });
      const slot = root.value.invocations.find(row => row.mountRuntimeStageId === holder)!;
      if (mode === 'warm' || mode === 'wrong owner') await source.loadPayloads!(slot, { signal: lease.signal });
      const slots = await readSlots(source, witness, lease.signal);
      expect(slots.systemPrompt).toEqual(mode === 'inline' ? { state: 'recorded', text: 'Authorized inline slot' }
        : mode === 'cold' || mode === 'warm' ? { state: 'recorded', text: 'Verified cached slot' }
        : mode === 'proved absence' ? { state: 'none' } : { state: 'unavailable' });
      expect(readSubflow.mock.calls.filter(([row]) => row.mountRuntimeStageId === holder)).toHaveLength(mode === 'wrong holder' ? 0 : 1);
      expect(readSubflow.mock.calls.every(([row]) => row.invocationPath[0] === 'amber#1')).toBe(true);
    } finally {
      lease.abort();
      source.dispose();
    }
  },
);

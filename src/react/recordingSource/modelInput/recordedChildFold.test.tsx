import React from 'react';
import { render, screen, within } from '@testing-library/react';
import { FlowChartExecutor, flowChart } from 'footprintjs';
import { expect, it, vi } from 'vitest';
import { projectRecordingSource, readRecordingSubflow } from '../../../core/recordingSourceCodec/index.js';
import type { RecordedInvocation } from '../../../core/recordingSourceCodec/index.js';
import { servedGraphAt } from '../../../core/served/servedGraphAt.js';
import { createLensRecordingSource } from '../controller.js';
import type { LensRecordedModelInputReader } from '../types.js';
import { RecordedChildServed } from './RecordedChildServed.js';

async function inspectChild(stateValuesWithheld: boolean) {
  const leaf = flowChart<{ iteration?: number; stepPointer?: string }>('Call', scope => {
    scope.iteration = 2;
    scope.stepPointer = 'synthetic withheld value';
  }, 'call').addFunction('later', scope => { scope.iteration = 9; }, 'later').build();
  const root = flowChart('Root', () => {}, 'root').addSubFlowChartNext('child', leaf, 'Child').build();
  const run = new FlowChartExecutor(root);
  run.setRedactionPolicy({ keys: ['stepPointer'] });
  await run.run();
  const snapshot = run.getSnapshot({ redact: true })!;
  const mount = Object.keys(snapshot.subflowResults!).find(key => key.includes('#'))!;
  const result = snapshot.subflowResults![mount] as {
    treeContext: { history: NonNullable<typeof snapshot.commitLog>; logAddress: typeof snapshot.logAddress };
  };
  const tree = result.treeContext;
  const first = tree.history[0]!;
  const full = {
    snapshot: {
      ...snapshot,
      subflowResults: { ...snapshot.subflowResults, [mount]: {
        ...result,
        treeContext: {
          ...tree, stateValuesWithheld,
        },
      } },
    },
    events: [{
      type: 'agentfootprint.stream.llm_start',
      meta: {
        runtimeStageId: first.runtimeStageId,
        sourcePosition: { ...tree.logAddress, engineRunId: snapshot.runId, committedThroughIdx: 0 },
      },
    }],
  };
  const projected = projectRecordingSource(full);
  if (projected.status !== 'ready') throw new Error('Synthetic recording was refused.');
  const request = projected.value.invocations.find(value => value.mountRuntimeStageId === mount)!;
  const loadSubflow = vi.fn((selected: RecordedInvocation) => {
    const reply = readRecordingSubflow(full, selected);
    if (reply.status !== 'ready') throw new Error('Selected child was refused.');
    return reply.value;
  });
  const readModelInput = vi.fn<LensRecordedModelInputReader>(async () => ({
    status: 'ready',
    view: {
      epoch: 1, callRuntimeStageId: first.runtimeStageId,
      system: { text: 'Synthetic model input', pieces: [] },
      messages: { asSent: [], requestOnly: [] }, tools: { names: [], schemas: [] }, gaps: [],
    },
  }));
  const source = createLensRecordingSource({ root: projected.value, loadSubflow, readModelInput });
  try {
    await source.load(request);
    const stop = source.getAxis(request.invocationPath).find(row => row.kind === 'commit' && row.runtimeStageId === first.runtimeStageId);
    if (!stop) throw new Error('Selected call was absent from the native child axis.');
    const read = vi.fn(source.readModelInputAt!);
    const tab = render(<RecordedChildServed read={read} invocationPath={request.invocationPath} stop={stop} />);
    try {
      const fold = await screen.findByTestId('served-fold');
      expect(readModelInput).toHaveBeenCalledExactlyOnceWith(
        expect.objectContaining({ commitIdx: 0, runtimeStageId: first.runtimeStageId, invocationPath: request.invocationPath }),
        expect.objectContaining({ signal: expect.any(AbortSignal) }),
      );
      expect(loadSubflow).toHaveBeenCalledExactlyOnceWith(request, expect.objectContaining({ signal: expect.any(AbortSignal) }));
      const reading = await read.mock.results[0]?.value;
      if (!reading) throw new Error('The selected call was not read.');
      const redaction = servedGraphAt(reading).held.find(node => node.key === 'redacted');
      return { text: fold.textContent, unavailable: within(fold).queryByTestId('served-fold-error')?.textContent, redaction };
    } finally { tab.unmount(); }
  } finally { source.dispose(); }
}

it('shows the selected child commit and its already-redacted value', async () => {
  const fold = await inspectChild(false);
  expect(fold.text).toContain('iteration2');
  expect(fold.text).toContain('redactedtrue');
  expect(fold.text).toContain('REDACTED');
  expect(fold.text).not.toContain('synthetic withheld value');
  expect(fold.redaction).toMatchObject({ value: true, status: 'reconstructed' });
  expect(fold.text).not.toContain('iteration9');
  expect(fold.unavailable).toBeUndefined();
});

it('shows a Fold gap when the same child withholds state values', async () => {
  const fold = await inspectChild(true);
  expect(fold.unavailable ?? '').toContain('Recorded child fold could not be read.');
  expect(fold.text).not.toContain('REDACTED');
  expect(fold.redaction).toEqual({ key: 'redacted', status: 'not-on-record' });
  expect(fold.text).not.toContain('iteration2');
});

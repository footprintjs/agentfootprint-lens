import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { expect, it } from 'vitest';
import { projectRecordingSource } from '../../../core/recordingSourceCodec/index.js';
import { recordedFork } from './occurrence.js';
import { targetBelongsTo } from './side.js';

const fixture = (name: string) => JSON.parse(gunzipSync(readFileSync(`test/recording/fixtures/nl2/${name}.json.gz`)).toString());

it('requires exactly one witnessed fork visit and refuses a single ambiguous member independently', () => {
  const root = projectRecordingSource(fixture('two-branches'));
  if (root.status !== 'ready') throw Error('fixture root');
  const state = { revision: 0, loads: [], ...root.value };
  expect(recordedFork(state)?.sides.map(side => side.request?.mountRuntimeStageId)).toEqual(['amber#1', 'cobalt#3']);
  const snapshot = structuredClone(state.recording.snapshot) as {
    commitLog: { stageId: string; runtimeStageId: string }[];
    executionTree: { children: { subflowId: string; runtimeStageId: string }[] };
  };
  const modified = { ...state, recording: { ...state.recording, snapshot } };
  const stages = snapshot.commitLog;
  stages.push({ ...stages[0]!, runtimeStageId: 'seed#100' });
  expect(recordedFork(modified)).toBeUndefined();
  stages.pop();
  snapshot.executionTree.children.push({ ...snapshot.executionTree.children[1]!, runtimeStageId: 'cobalt#101' });
  expect(recordedFork(modified)?.sides.map(side => side.request?.mountRuntimeStageId)).toEqual(['amber#1', undefined]);
});

it('separates complete addresses from two visits to the same static branch', () => {
  const root = projectRecordingSource(fixture('repeat'));
  if (root.status !== 'ready') throw Error('fixture root');
  const first = root.value.invocations.find(row => row.mountRuntimeStageId === 'body/amber#4')!;
  const second = root.value.invocations.find(row => row.mountRuntimeStageId === 'body/amber#31')!;
  const address = { drillPath: second.invocationPath, runtimeStageId: 'body/amber/client#51', commitIdx: 3 };
  expect(first.subflowId).toBe(second.subflowId);
  expect(targetBelongsTo(first, address, 'first')).toBe(false);
  expect(targetBelongsTo(second, address, 'first')).toBe(true);
});

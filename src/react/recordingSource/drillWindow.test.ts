import { expect, it } from 'vitest';
import { flowChart, FlowChartExecutor } from 'footprintjs';
import { projectRecordingSource, type RecordedInvocation } from '../../core/recordingSourceCodec/index.js';
import { createLensRecordingSource } from './controller.js';
import { holdDrills } from './drillWindow.js';

async function sequence(count: number) {
  const chart = flowChart('Root', () => {}, 'root');
  for (let i = 0; i < count; i++) {
    const leaf = flowChart('Call', () => {}, 'call').build();
    const parent = flowChart('Pass', () => {}, 'pass').addSubFlowChartNext('model', leaf, 'Model').build();
    chart.addSubFlowChartNext('visit-' + i, parent, 'Visit');
  }
  const executor = new FlowChartExecutor(chart.build());
  await executor.run();
  const full = { snapshot: executor.getSnapshot(), events: [] };
  const root = projectRecordingSource(full);
  if (root.status !== 'ready') throw Error(root.reason);
  const requests = root.value.invocations.filter(row => row.invocationPath.length === 2);
  expect(requests).toHaveLength(count);
  const reads: string[] = [];
  function loadSubflow(request: RecordedInvocation) {
    reads.push(request.mountRuntimeStageId);
    // Use an indexed host lookup. The test exercises the real native renderer
    // without scanning the entire recording once per drill.
    const result = full.snapshot.subflowResults?.[request.mountRuntimeStageId];
    if (!result) throw Error('No recorded child');
    return { result: JSON.parse(JSON.stringify(result)) };
  }
  return { root: root.value, loadSubflow, requests, reads };
}

it('visits 38 nested calls in both directions and preserves visible scopes across reauthorization', async () => {
  const { root, loadSubflow, requests, reads } = await sequence(38);
  const first = requests[0]!, later = requests[32]!;
  let fault: 'denial' | 'abort' | 'superseded' | undefined;
  const stop = new AbortController();
  const source = createLensRecordingSource({ root, loadSubflow(request) {
    if (request.mountRuntimeStageId === later.mountRuntimeStageId) {
      if (fault === 'denial') throw Error('private rejection');
      if (fault === 'abort') stop.abort();
      if (fault === 'superseded') void source.load(first);
    }
    return loadSubflow(request);
  } });
  const observer = source.observed;
  const release = holdDrills(source, first);
  try {
    for (const request of requests.slice(0, 32)) await source.load(request);
    expect(reads).toHaveLength(64);
    const before = source.getSnapshot();
    for (fault of ['denial', 'abort', 'superseded'] as const) {
      await expect(source.load(later, fault === 'abort' ? { signal: stop.signal } : undefined)).rejects.toThrow();
      expect(source.getSnapshot()).toBe(before);
    }
    fault = undefined;
    const cancelled = new AbortController();
    const one = source.load(later);
    const two = source.load(later);
    const otherSide = source.load(requests[33]!);
    const withdrawing = source.load(later, { signal: cancelled.signal });
    cancelled.abort();
    const stale = source.load(first, { signal: cancelled.signal });
    const results = await Promise.allSettled([one, two, otherSide, withdrawing, stale]);
    expect(results.map(row => row.status)).toEqual(['fulfilled', 'fulfilled', 'fulfilled', 'rejected', 'rejected']);
    for (const request of [...requests.slice(32), ...[...requests].reverse()]) {
      await source.load(request);
      expect(source.observed).toBe(observer);
      expect(source.getSnapshot().revision).toBeGreaterThan(before.revision);
      expect(source.getSnapshot().loads.length).toBeLessThanOrEqual(64);
      expect(source.getAxis(request.invocationPath).length).toBeGreaterThan(0);
      expect(source.getAxis(first.invocationPath).length).toBeGreaterThan(0);
    }
    expect(reads.filter(id => id === first.mountRuntimeStageId).length).toBeGreaterThan(1);
  } finally { release?.(); source.dispose(); }
});

it('waits for the last free slots and permits an unrelated queued caller to withdraw', async () => {
  const { root, loadSubflow, requests } = await sequence(33);
  let release!: () => void;
  const gate = new Promise<void>(resolve => { release = resolve; });
  const source = createLensRecordingSource({ root, async loadSubflow(request) {
    if (request.mountRuntimeStageId === requests[31]!.mountRuntimeStageId) await gate;
    return loadSubflow(request);
  } });
  try {
    for (const request of requests.slice(0, 31)) await source.load(request);
    const stop = new AbortController();
    const left = source.load(requests[31]!);
    const right = source.load(requests[32]!);
    const waiting = source.load(requests[32]!, { signal: stop.signal });
    stop.abort();
    await expect(waiting).rejects.toThrow();
    release();
    await Promise.all([left, right]);
    for (const item of requests.slice(31)) expect(source.getAxis(item.invocationPath).length).toBeGreaterThan(0);
  } finally { release(); source.dispose(); }
});

it('preserves the explicit host retention limit and its return location', async () => {
  const { root, loadSubflow, requests, reads } = await sequence(2);
  const source = createLensRecordingSource({ root, loadSubflow, maxCachedSubflows: 2 });
  try {
    await source.load(requests[0]!);
    await expect(source.load(requests[1]!)).rejects.toThrow();
    expect(reads).toHaveLength(2);
    expect(source.getAxis(requests[0]!.invocationPath).length).toBeGreaterThan(0);
  } finally { source.dispose(); }
});

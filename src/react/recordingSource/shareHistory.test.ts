import { describe, expect, it } from 'vitest';
import { own } from '../../core/recordingSourceCodec/fields.js';
import { shareHistory, shareInvocation } from './shareHistory.js';

// The root has already passed the codec. Child replies are still host-owned.
const detached = <T>(input: T) => own<T>(input);
const value = () => ({ series: [{ sample: 1 }, { sample: 2 }] });
const reply = () => ({
  result: {
    subflowId: 'job',
    treeContext: {
      history: [{ step: 1, patch: value() }, { step: 2, patch: value() }],
      globalContext: { output: value() },
      stageContexts: { id: 'work', next: { id: 'work' } },
      logAddress: { logRunId: 'run', drillPath: ['job#4'] },
    },
  },
});

describe('shared native history', () => {
  it('reuses equal nested values across commits and state while keeping all visits in order', () => {
    const { history, globalContext } = detached(reply()).result.treeContext;
    const original = JSON.stringify({ commitLog: history, sharedState: globalContext });
    const out = shareHistory(history, globalContext);
    expect(JSON.stringify(out)).toBe(original);
    expect(out.commitLog).toHaveLength(2);
    expect(out.commitLog[0]).not.toBe(out.commitLog[1]);
    expect(out.commitLog[1]!.patch).toBe(out.commitLog[0]!.patch);
    expect(out.sharedState.output).toBe(out.commitLog[0]!.patch);
    expect(Object.isFrozen(out.commitLog)).toBe(true);
    expect(Object.isFrozen(out.commitLog[1])).toBe(true);
    expect(Object.isFrozen(out.sharedState)).toBe(true);
    // The codec's descriptor remains independent. A new source has its own pool.
    expect(history[0]!.patch).not.toBe(history[1]!.patch);
    expect(history[0]!.patch).not.toBe(globalContext.output);
    const second = shareHistory(detached(history), detached(globalContext));
    expect(second.sharedState.output).not.toBe(out.sharedState.output);
  });

  it('preserves signed zero, type, container kind, key order and nested reference identity', () => {
    const log = detached([
      { n: -0 }, { n: 0 }, { n: '0' }, { n: ['-0'] }, { n: [0] },
      { n: [] }, { n: {} }, { n: null }, { n: false }, { n: 'false' },
      { n: { a: 1, b: 2 } }, { n: { b: 2, a: 1 } }, { n: { 0: 0 } },
    ]);
    const { commitLog, sharedState } = shareHistory(log, detached({ n: -0 }));
    expect(new Set(commitLog).size).toBe(log.length);
    expect(sharedState).toBe(commitLog[0]);
    expect(Object.is(sharedState.n, -0)).toBe(true);
    expect(Object.is(commitLog[1]!.n, 0)).toBe(true);
    expect(JSON.stringify(commitLog)).toBe(JSON.stringify(log));
  });

  it('keeps own special keys on rebuilt objects, including beside a repeated value', () => {
    const log = detached([value(), { ['__proto__']: value(), constructor: 'data', toJSON: 'data' }]);
    const { commitLog } = shareHistory(log, null);
    const second = commitLog[1]!;
    expect(Object.prototype.hasOwnProperty.call(second, '__proto__')).toBe(true);
    expect(Object.getOwnPropertyDescriptor(second, '__proto__')?.value).toBe(commitLog[0]);
    expect(Object.getPrototypeOf(second)).toBe(Object.prototype);
    expect(JSON.stringify(commitLog)).toBe(JSON.stringify(log));
  });

  it('owns a mutable host reply before sharing its values and never combines stages or addresses', () => {
    const input = reply();
    const before = JSON.stringify(input);
    const one = shareInvocation(input) as typeof input;
    const two = shareInvocation(input) as typeof input;
    const first = one.result.treeContext;
    const second = two.result.treeContext;
    expect(first.history[0]!.patch).toBe(first.globalContext.output);
    expect(first.globalContext.output).not.toBe(second.globalContext.output);
    expect(first.stageContexts.next).not.toBe(second.stageContexts.next);
    expect(first.logAddress).not.toBe(second.logAddress);
    expect(Object.isFrozen(first.history[0]!.patch.series[0])).toBe(true);
    input.result.treeContext.globalContext.output.series[0]!.sample = 700;
    input.result.treeContext.history[0]!.patch.series.splice(0);
    input.result.treeContext.stageContexts.next.id = 'changed';
    input.result.treeContext.logAddress.drillPath.push('other#9');
    expect(JSON.stringify(one)).toBe(before);
    expect(JSON.stringify(two)).toBe(before);
  });

  it('leaves two identical stage nodes distinct inside one invocation', () => {
    const input = { result: { treeContext: {
      history: [], globalContext: {}, stageContexts: { children: [{ id: 'work' }, { id: 'work' }] },
    } } };
    const out = shareInvocation(input) as typeof input;
    const [a, b] = out.result.treeContext.stageContexts.children;
    expect(a).toEqual(b);
    expect(a).not.toBe(b);
  });

  it('keeps missing history and missing global context absent', () => {
    for (const treeContext of [{ history: [] }, { globalContext: {} }]) {
      const input = { result: { treeContext } };
      const out = shareInvocation(input) as typeof input;
      expect(out).toStrictEqual(input);
      expect(out.result.treeContext).not.toBe(treeContext);
    }
  });

  it('refuses accessors, holes, cycles and unexpected reply fields before sharing', () => {
    let reads = 0;
    const get = () => { reads++; return value(); };
    const cyclic: unknown[] = [];
    cyclic.push(cyclic);
    const hidden = Object.defineProperty({}, 'hidden', { value: 1 });
    const accessor = Object.defineProperty({}, 'sample', { get, enumerable: true });
    for (const bad of [cyclic, new Array(1), hidden, accessor, [accessor]]) {
      expect(() => shareInvocation({ result: { treeContext: { history: [bad], globalContext: {} } } })).toThrow();
    }
    expect(() => shareInvocation(Object.defineProperty({}, 'result', { get, enumerable: true }))).toThrow();
    expect(() => shareInvocation({ ...reply(), extra: 1 })).toThrow();
    expect(() => shareInvocation({ other: 1 })).toThrow();
    expect(reads).toBe(0);
  });
});

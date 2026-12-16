import { describe, expect, it } from 'vitest';
import { CHILD_TREE, own, SOURCE_SCHEMA } from './fields.js';
import { readRecordingSourceRoot } from './index.js';

const values = (length: number) => Array<number>(length).fill(0);
const root = (events: unknown[] = [], commitLog: unknown = [], ordinary: unknown = []) => ({
  schema: SOURCE_SCHEMA,
  invocations: [],
  recording: { events, snapshot: { executionTree: null, commitLog, sharedState: { ordinary } } },
});
const limited = { status: 'unavailable', reason: 'recording-limit' };
const invalid = { status: 'unavailable', reason: 'invalid-recording' };

describe('recorded root timeline budgets', () => {
  for (const key of ['events', 'commitLog'] as const) {
    const input = (rows: unknown[]) => key === 'events' ? root(rows) : root([], rows);

    it(`keeps all 200,000 nodes in ${key} and refuses one more`, () => {
      // The array itself costs one node. The last row is a distinct end marker.
      const rows = values(199_999);
      rows[rows.length - 1] = 17;
      const read = readRecordingSourceRoot(input(rows));
      expect(read.status).toBe('ready');
      if (read.status !== 'ready') return;
      const kept = key === 'events' ? read.value.recording.events : read.value.recording.snapshot?.commitLog;
      expect(kept).toHaveLength(199_999);
      expect(Object.isFrozen(kept)).toBe(true);
      rows[rows.length - 1] = 42;
      expect((kept as unknown[])[199_998]).toBe(17);
      rows.push(0);
      expect(readRecordingSourceRoot(input(rows))).toEqual(limited);
    });

    it(`rejects hostile ${key} rows without reading getters`, () => {
      let calls = 0;
      const get = () => { calls++; return 'unavailable'; };
      const index = Object.defineProperty([0], '0', { get, enumerable: true });
      const row = Object.defineProperty({}, 'value', { get, enumerable: true });
      const hidden = Object.defineProperty({}, 'hidden', { value: 1 });
      const cyclic: unknown[] = [];
      cyclic.push(cyclic);
      for (const rows of [index, [row], [hidden], new Array(1), cyclic, [{ [Symbol()]: true }]]) {
        expect(readRecordingSourceRoot(input(rows))).toEqual(invalid);
      }
      const dto = root();
      Object.defineProperty(key === 'events' ? dto.recording : dto.recording.snapshot, key, { get, enumerable: true });
      expect(readRecordingSourceRoot(dto)).toEqual(invalid);
      expect(calls).toBe(0);
    });
  }

  it('spends the same 400,000 nodes across the entire descriptor including both arrays', () => {
    // Ten containers and leaves outside the arrays' elements, including the three arrays.
    const ordinary = values(99_990);
    const dto = root(values(150_000), values(150_000), ordinary);
    expect(readRecordingSourceRoot(dto).status).toBe('ready');
    ordinary.push(0);
    expect(readRecordingSourceRoot(dto)).toEqual(limited);
  });

  it('does not reset ordinary work before or after either timeline', () => {
    // Put an ordinary value before events and the other after commitLog.
    const dto = root([], [], values(99_992));
    const recording = { first: values(99_999), ...dto.recording };
    expect(readRecordingSourceRoot({ ...dto, recording }).status).toBe('ready');
    recording.first.push(0);
    expect(readRecordingSourceRoot({ ...dto, recording })).toEqual(limited);
  });

  it('reserves extra work only for arrays at the two exact paths', () => {
    const rows = values(100_000);
    expect(readRecordingSourceRoot(root([], [], { events: rows, snapshot: { commitLog: rows } }))).toEqual(limited);
    expect(readRecordingSourceRoot(root([{ events: rows, other: rows }]))).toEqual(limited);
    expect(readRecordingSourceRoot(root([], { values: rows }, rows))).toEqual(limited);
    expect(() => own({ treeContext: { history: rows, globalContext: { events: rows } } }, CHILD_TREE)).toThrow();
  });

  it('keeps one text budget for multibyte values across events and commits', () => {
    const mib = 'é'.repeat(512 * 1024);
    const dto = root(Array(31).fill(mib), Array(32).fill(mib));
    expect(readRecordingSourceRoot(dto).status).toBe('ready');
    dto.recording.events.push(mib); // 64 MiB plus the keys
    expect(readRecordingSourceRoot(dto)).toEqual(limited);
  });

  it('keeps the original depth and active ancestors across a timeline boundary', () => {
    let value: unknown = 0;
    for (let depth = 0; depth < 97; depth++) value = [value];
    expect(readRecordingSourceRoot(root([value])).status).toBe('ready');
    expect(readRecordingSourceRoot(root([[value]]))).toEqual(limited);
    const dto = root();
    dto.recording.events.push(dto.recording);
    expect(readRecordingSourceRoot(dto)).toEqual(invalid);
  });
});

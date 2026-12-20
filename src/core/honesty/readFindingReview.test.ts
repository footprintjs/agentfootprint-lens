import { expect, it, vi } from 'vitest';
import { readFindingReview, readInvestigation } from '../index.js';

const repair = { claim: 'absent', evidence: 'match', branch: 'repair', route: 'revise' };
const accept = { claim: 'present', evidence: 'match', branch: 'accept', route: 'supported' };
const both = { version: 1, attempts: [repair, accept] };

it('requires independent authorization before inspecting a projection', () => {
  const trap = vi.fn(() => { throw Error('sensitive'); });
  const record = new Proxy({ ...both, authorized: true }, { ownKeys: trap, getPrototypeOf: trap });
  for (const grant of [false, 1, {}, 'true', undefined]) {
    expect(readFindingReview(record, grant as boolean)).toBeUndefined();
  }
  expect(trap).not.toHaveBeenCalled();
  expect(readFindingReview(record, true)).toBeUndefined();
  const legacy = { version: 1, context: 'active', hypothesis: 'none', evidence: 'match', correction: 'updated' };
  expect(readInvestigation(legacy)).toEqual(legacy);
  expect(readFindingReview(legacy, true)).toBeUndefined();
  expect(readInvestigation(both)).toBeUndefined();
});

it('admits only recorded branch and route pairs for each claim, evidence and draft position', () => {
  const routes = { accept: 'supported', gap: 'unresolved', repair: 'revise', block: 'withheld' };
  for (const evidence of ['match', 'scoped-absence', 'incomplete', 'unavailable']) {
    for (const claim of ['present', 'absent', 'unknown']) {
      const settled = evidence === 'match' || evidence === 'scoped-absence';
      const agrees = evidence === 'match' ? claim === 'present' :
        evidence === 'scoped-absence' ? claim === 'absent' : claim === 'unknown';
      const first = { ...repair, evidence, claim: evidence === 'match' ? 'absent' : 'present' };
      for (const prior of [[], [first]]) {
        const allowed = agrees ? (settled ? 'accept' : 'gap') : (prior.length ? 'block' : 'repair');
        for (const branch of Object.keys(routes)) {
          for (const route of Object.values(routes)) {
            const record = { version: 1, attempts: [...prior, { claim, evidence, branch, route }] };
            const parsed = readFindingReview(record, true);
            expect(parsed).toEqual(branch === allowed && route === routes[allowed] ? record : undefined);
          }
        }
      }
    }
  }
});

it('keeps a stopped check separate and refuses crossed or impossible histories', () => {
  for (const stopped of ['before-review', 'during-review']) {
    const record = { version: 1, attempts: [], stopped };
    expect(readFindingReview(record, true)).toEqual(record);
    for (const attempts of [[repair], [accept], both.attempts]) {
      expect(readFindingReview({ version: 1, attempts, stopped }, true)).toBeUndefined();
    }
  }
  const absent = { ...accept, claim: 'absent', evidence: 'scoped-absence' };
  for (const attempts of [[], [accept, accept], [repair, absent], [repair, repair], [repair, accept, accept],
    new Array(1), new Array(100_000_000), Object.assign([accept], { raw: 'secret' })]) {
    expect(readFindingReview({ version: 1, attempts }, true)).toBeUndefined();
  }
});

it('rejects extra fields, hidden or inherited values, accessors and unknown categories without invoking getters', () => {
  const trap = vi.fn(() => 'present');
  const hidden = Object.defineProperty({ ...accept }, 'claim', { enumerable: false });
  const accessor = Object.defineProperty({ ...accept }, 'claim', { get: trap });
  const getterList = Object.defineProperty([accept], 0, { get: trap });
  for (const row of [null, 0, Object.create(accept), hidden, accessor, { ...accept, raw: 'secret' },
    { ...accept, [Symbol('sensitive')]: 'x' }, ...Object.keys(accept).flatMap(key =>
      ['toString', '__proto__', ['present'], undefined, 'x'.repeat(1024)].map(v => ({ ...accept, [key]: v })))]) {
    expect(readFindingReview({ version: 1, attempts: [row] }, true)).toBeUndefined();
  }
  for (const record of [null, undefined, 0, [], Object.create(both), { ...both, authorized: true },
    { version: 1, attempts: getterList }, { ...both, version: '1' }, { ...both, version: 2 },
    { version: 1, attempts: [repair], stopped: undefined }, { version: 1, attempts: [], stopped: 'secret' },
    Object.defineProperty({ ...both }, 'attempts', { get: trap })]) {
    expect(readFindingReview(record, true)).toBeUndefined();
  }
  expect(trap).not.toHaveBeenCalled();
});

it('detaches and freezes all public fields', () => {
  const copy = JSON.parse(JSON.stringify(both));
  const replay = readFindingReview(copy, true)!;
  copy.attempts[0].evidence = 'private';
  copy.attempts.pop();
  expect(replay).toEqual(both);
  expect([replay, replay.attempts, ...replay.attempts].every(Object.isFrozen)).toBe(true);
});

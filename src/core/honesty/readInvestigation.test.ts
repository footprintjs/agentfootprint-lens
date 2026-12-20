/** @vitest-environment node */
import { expect, it, vi } from 'vitest';
import { projectHonestyTurn } from './projectHonestyTurn.js';
import { readInvestigation } from './readInvestigation.js';

const found = { version: 1, context: 'active', hypothesis: 'scope-gap', evidence: 'match', correction: 'updated' };
const restricted = { ...found, context: 'restricted', evidence: 'unavailable', correction: 'withheld' };
const event = (name: string, payload: object, runId = 'a') => ({ type: 'agentfootprint.' + name, payload, meta: { runId } });
const assessment = (investigation: unknown) => ({ standing: 'not-sure', reasons: [], checked: [], investigation });
const start = event('agent.turn_start', { turnIndex: 0 });
const assessed = event('answer.assessed', assessment(found));
const end = (value: unknown, fields = {}) => event('agent.turn_end',
  { turnIndex: 0, answerAssessment: assessment(value), finalContent: 'Answer', ...fields });

it('detaches the fixed vocabulary and leaves private fields unread', () => {
  const trap = vi.fn(() => 'private');
  const input = Object.defineProperty({ ...found, raw: 'private' }, 'result', { get: trap });
  const saved = readInvestigation(input);
  input.evidence = 'other';
  expect(saved).toStrictEqual(found);
  expect(Object.isFrozen(saved)).toBe(true);
  expect(trap).not.toHaveBeenCalled();
});

it('rejects unsupported, inherited, masked, accessor and unreadable fields without invoking getters', () => {
  const trap = vi.fn(() => 'match');
  for (const name of Object.keys(found)) {
    expect(readInvestigation({ ...found, [name]: '[REDACTED]' })).toBeUndefined();
    expect(readInvestigation({ ...found, [name]: '__proto__' })).toBeUndefined();
    expect(readInvestigation(Object.defineProperty({ ...found }, name, { get: trap }))).toBeUndefined();
  }
  for (const input of [undefined, null, [], Object.create(found), { ...found, version: '1' },
    new Proxy(found, { getOwnPropertyDescriptor() { throw Error('private'); } })]) {
    expect(readInvestigation(input)).toBeUndefined();
  }
  expect(trap).not.toHaveBeenCalled();
});

it('admits only compatible evidence, context and correction states', () => {
  for (const context of ['active', 'missing', 'superseded', 'restricted']) {
    for (const evidence of ['match', 'scoped-absence', 'incomplete', 'unavailable']) {
      for (const correction of ['updated', 'preserved', 'clarify', 'unresolved', 'withheld']) {
        const allowed = context !== 'active'
          ? evidence === 'unavailable' && ['clarify', 'withheld'].includes(correction)
          : ['match', 'scoped-absence'].includes(evidence) === ['updated', 'preserved'].includes(correction);
        expect(!!readInvestigation({ ...found, context, evidence, correction })).toBe(allowed);
      }
    }
  }
});

it('reads the selected turn and prefix only, including a terminal-only assessment', () => {
  const events = [start, event('answer.assessed', assessment(restricted), 'other'), assessed, end(found), start, end(restricted)];
  const turn = (startEventIndex: number, throughEventIndex?: number) =>
    projectHonestyTurn({ events }, { startEventIndex, throughEventIndex });
  expect(turn(0, 1).investigation).toBeUndefined();
  expect(turn(0, 2).investigation).toEqual(found);
  expect(turn(0).investigation).toEqual(found);
  expect(turn(4).investigation).toEqual(restricted);
  expect(turn(0, 1).investigation).toBeUndefined();
});

it('never revives prior values across refusal, masking, conflict or a missing terminal summary', () => {
  for (const terminal of [end(undefined), end('REDACTED'), end(restricted), end(found, { refused: {} }),
    end(found, { answerAssessment: undefined }), end(found, { finalContent: '[REDACTED]' })]) {
    const result = projectHonestyTurn({ events: [start, assessed, terminal] }, { startEventIndex: 0 });
    expect(result.investigation).toBeUndefined();
    expect(result.trust.state).not.toBe('unreadable');
  }
});

it('a malformed optional summary cannot hide a valid standing', () => {
  const trap = vi.fn();
  const answerAssessment = Object.defineProperty(assessment(null), 'investigation', { get: trap });
  const result = projectHonestyTurn({ events: [start, end(null, { answerAssessment })] }, { startEventIndex: 0 });
  expect(result.trust.state).toBe('not-sure');
  expect(result.investigation).toBeUndefined();
  expect(trap).not.toHaveBeenCalled();
});

it('drops conflicting inputs and duplicate assessment occurrences', () => {
  for (const suffix of [
    [assessed, assessed], [assessed, assessed, end(found)],
    [event('answer.assessed', assessment('REDACTED')), end(found)],
    [event('answer.assessed', assessment(restricted)), end(found)],
  ]) {
    const result = projectHonestyTurn({ events: [start, ...suffix] }, { startEventIndex: 0 });
    expect(result.investigation).toBeUndefined();
    expect(result.trust.state).toBe('not-sure');
  }
});

it('does not surface a previous result when an entire assessment event is masked', () => {
  const masked = { ...assessed, payload: '[REDACTED]' };
  for (const events of [[start, assessed, masked], [start, masked, end(found)]]) {
    const result = projectHonestyTurn({ events }, { startEventIndex: 0 });
    expect(result.investigation).toBeUndefined();
    expect(result.trust.state).toBe('not-sure');
  }
});

it('retires an assessment when a possible terminal has no usable turn index', () => {
  for (const turnIndex of [undefined, null, '[REDACTED]', '0', -1, 0.25]) {
    const terminal = event('agent.turn_end', { turnIndex, refused: {} });
    const events = [start, assessed, { ...terminal, meta: { ...terminal.meta, turnIndex: 0 } }];
    const at = (throughEventIndex: number) =>
      projectHonestyTurn({ events }, { startEventIndex: 0, throughEventIndex });
    expect(at(1).investigation).toEqual(found);
    expect(at(2).investigation).toBeUndefined();
    expect(at(2).trust.state).toBe('not-sure');
  }
});

it('distinguishes an unrelated terminal from a new turn that closes the selected bracket', () => {
  const other = event('agent.turn_end', { turnIndex: 1, refused: {} });
  const selected = (suffix: readonly unknown[]) =>
    projectHonestyTurn({ events: [start, assessed, ...suffix] }, { startEventIndex: 0 });
  expect(selected([other]).investigation).toEqual(found);
  expect(selected([other, end(found)]).investigation).toEqual(found);
  expect(selected([event('agent.turn_start', { turnIndex: 1 })]).investigation).toBeUndefined();
});

it('does not join a finding to a contradictory or unreadable source position', () => {
  const position = { engineRunId: 'a', logRunId: 'log', drillPath: [], committedThroughIdx: 1 };
  const input = [start, assessed, end(found)];
  const project = (sourcePosition: unknown, index: number) => projectHonestyTurn({
    events: input.map((row, i) => i === index ? { ...row, meta: { ...row.meta, sourcePosition } } : row),
  }, { startEventIndex: 0 });
  for (const index of [0, 1, 2]) {
    expect(project(position, index).investigation).toEqual(found);
    for (const bad of ['[REDACTED]', { ...position, engineRunId: 'other' }]) {
      const turn = project(bad, index);
      expect(turn.investigation).toBeUndefined();
      expect(turn.trust.state).toBe('not-sure');
    }
  }
});

it('retires the prefix on fatal errors and unplaceable terminal or assessment events', () => {
  const visible = (row: unknown) => projectHonestyTurn({ events: [start, assessed, row] }, { startEventIndex: 0 });
  expect(visible(event('error.fatal', {})).investigation).toBeUndefined();
  expect(visible(event('error.fatal', {}, 'other')).investigation).toEqual(found);
  expect(visible(event('agent.turn_end', { turnIndex: 0, refused: {} }, 'other')).investigation).toEqual(found);
  for (const meta of [
    { runId: undefined }, { runId: '[REDACTED]' }, { compositionPath: ['REDACTED'] },
    { subflowPath: ['[REDACTED]'] }, { mountedTurn: '[REDACTED]' }, { rootTurn: 'REDACTED' },
  ]) {
    for (const row of [end(found, { refused: {} }), end(found), assessed, start]) {
      const result = visible({ ...row, meta: { ...row.meta, ...meta } });
      expect(result.investigation).toBeUndefined();
      const routed = !('runId' in meta || 'compositionPath' in meta);
      expect(result.trust.state).toBe(routed && 'refused' in row.payload ? 'withheld' : 'not-sure');
    }
  }
});

it('requires matching final invocation positions when both copies carry them', () => {
  const source = { engineRunId: 'a', logRunId: 'main', drillPath: ['final#1'], committedThroughIdx: 3 };
  const first = { ...assessed, meta: { runId: 'a', sourcePosition: source } };
  const selected = (position: object) => projectHonestyTurn({
    events: [start, first, { ...end(found), meta: { runId: 'a', sourcePosition: { ...source, ...position } } }],
  }, { startEventIndex: 0 });
  expect(selected({ committedThroughIdx: 4 }).investigation).toEqual(found);
  for (const change of [{ logRunId: 'different' }, { drillPath: ['final#2'] }, { committedThroughIdx: 2 }]) {
    expect(selected(change).investigation).toBeUndefined();
    expect(selected(change).trust.state).toBe('not-sure');
  }
});

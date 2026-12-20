/** @vitest-environment node */
import { expect, it, vi } from 'vitest';
import { userAnswer } from './userAnswer.js';

const row = (type: string, payload: unknown, meta = {}) => ({
  type: 'agentfootprint.' + type, payload, meta: { runId: 'owner', ...meta },
});
const start = row('agent.turn_start', { turnIndex: 0 });
const draft = row('stream.llm_end', { content: 'private draft' });
const end = (finalContent: unknown, extra = {}, meta = {}) =>
  row('agent.turn_end', { turnIndex: 0, finalContent, ...extra }, meta);
const log = (...events: unknown[]) => events.map((event, i) => ({ seq: i + 5, event }));

it('uses the recorded terminal text only after its sequence is visible', () => {
  const events = log(start, draft, end('settled'));
  expect(userAnswer(events, NaN)).toBeUndefined();
  expect(userAnswer(events, 6)).toBeUndefined();
  expect(userAnswer(events, 7)).toBe('settled');
  expect(userAnswer(log(start, end('settled'), start, draft), 8)).toBeUndefined();
  expect(userAnswer(log(start, end('settled'), row('error.fatal', {})), 7)).toBeUndefined();
});

it('never uses a model draft or an unbound, refused or masked terminal', () => {
  for (const terminal of [end('suppressed', { refused: {} }), end('[REDACTED]'), end('REDACTED'),
    end(undefined), end(12), end('foreign', {}, { runId: 'child' }), end('wrong', { turnIndex: 1 }),
    end('nested', {}, { mountedTurn: true }), row('agent.turn_end', '[REDACTED]')]) {
    expect(userAnswer(log(start, draft, terminal), 7)).toBeUndefined();
  }
  expect(userAnswer(log(end('missing start')), 5)).toBeUndefined();
});

it('keeps nested observations out of the root answer', () => {
  const child = { mountedTurn: true, subflowPath: ['child'] };
  const events = log(start, row('agent.turn_start', { turnIndex: 0 }, child),
    end('nested', {}, child), end('root', {}, { rootTurn: true }));
  expect(userAnswer(events, 7)).toBeUndefined();
  expect(userAnswer(events, 8)).toBe('root');
  const childOnly = log(row('agent.turn_start', { turnIndex: 0 }, { subflowPath: ['child'] }),
    end('nested', {}, { subflowPath: ['child', 'final'] }));
  expect(userAnswer(childOnly, 6)).toBeUndefined();
});

it('leaves the response unread on refusal and ignores accessors', () => {
  const get = vi.fn(() => 'suppressed');
  for (const extra of [{}, { refused: {} }]) {
    const terminal = row('agent.turn_end', Object.defineProperty({ turnIndex: 0, ...extra }, 'finalContent', { get }));
    expect(userAnswer(log(start, terminal), 6)).toBeUndefined();
  }
  expect(get).not.toHaveBeenCalled();
});

const source = { engineRunId: 'owner', logRunId: 'main', drillPath: [], committedThroughIdx: 3 };

it('accepts older unstamped turns and a completed root with a nested Final stage', () => {
  const first = row('agent.turn_start', { turnIndex: 0 }, { sourcePosition: source });
  const final = { ...source, drillPath: ['final#2'], committedThroughIdx: 1 };
  const terminal = end('settled', {}, { rootTurn: true, subflowPath: ['final'], sourcePosition: final });
  expect(userAnswer(log(first, draft, terminal), 7)).toBe('settled');
  expect(userAnswer(log(start, end('legacy')), 6)).toBe('legacy');
});

it('refuses unreadable or contradictory start and terminal identities', () => {
  for (const meta of [
    { sourcePosition: { ...source, engineRunId: 'other' } },
    { sourcePosition: { ...source, logRunId: 'REDACTED' } },
    { sourcePosition: { ...source, drillPath: ['[REDACTED]'] } },
    { sourcePosition: '[REDACTED]' }, { mountedTurn: '[REDACTED]' }, { rootTurn: 'true' }, { rootTurn: false },
    { subflowPath: ['[REDACTED]'] }, { compositionPath: ['REDACTED'] },
  ]) {
    const changedStart = row('agent.turn_start', { turnIndex: 0 }, meta);
    expect(userAnswer(log(changedStart, end('hidden')), 6)).toBeUndefined();
    expect(userAnswer(log(start, end('hidden', {}, meta)), 6)).toBeUndefined();
    const logWithRestart = log(start, end('prior'), changedStart, draft, start, end('new'));
    expect(userAnswer(logWithRestart, 6)).toBe('prior');
    expect(userAnswer(logWithRestart, 8)).toBeUndefined();
    expect(userAnswer(logWithRestart, 10)).toBe('new');
  }
});

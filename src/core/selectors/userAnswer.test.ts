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

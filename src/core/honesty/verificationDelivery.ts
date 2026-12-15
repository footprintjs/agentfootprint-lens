import { pathSegments } from 'foottrace/paths';
import { object, own, samePath, type SourcePosition } from '../cursor/sourcePosition.js';
import type { RecordedTurnEvent } from './readTurnEvents.js';

export interface VerificationDelivery {
  readonly turn: number;
  readonly content: string;
  readonly standing: string;
}

/** Both final events must refer to this invocation, even if several turns used turnIndex 0. */
export function verificationDelivery(
  events: readonly RecordedTurnEvent[], position: SourcePosition, content: string, standing: string,
): VerificationDelivery | undefined {
  const assessed = events.filter(event => event.type === 'agentfootprint.answer.assessed');
  if (assessed.length !== 1) return;
  const event = assessed[0];
  const source = event.address.sourcePosition;
  if (!source || source.engineRunId !== position.engineRunId || source.logRunId !== position.logRunId ||
      !samePath(source.drillPath, position.drillPath) ||
      source.committedThroughIdx !== position.committedThroughIdx - 1 ||
      own(event.payload, 'standing') !== standing) return;
  const turn = own(event.payload, 'turn');
  if (typeof turn !== 'number' || !Number.isSafeInteger(turn) || turn < 1) return;
  return { turn, content, standing };
}

const seedFields = ['llmLatestContent', 'turnNumber', 'answerValidation', 'verificationPlanPin'];
const protectedFields = new Set([...seedFields, 'standVerifierDecision', 'answerAssessment']);

/** Accept only the v1 write order. A value without its native set, a masked field or a
 * later rewrite cannot attest the earlier comparison. Unrelated paths may be redacted. */
export function hasDecisionWrites(commits: readonly unknown[], redacted: readonly string[]): boolean {
  if (redacted.some(path => protectedFields.has(pathSegments(path)[0]))) return false;
  return commits.every((row, i) => {
    const expected = i === 0 ? seedFields :
      [i === commits.length - 1 ? 'answerAssessment' : 'standVerifierDecision'];
    const commit = object(row);
    const writes = object(own(commit, 'overwrite'));
    const updates = object(own(commit, 'updates'));
    for (const field of protectedFields) {
      if (own(updates, field) !== undefined || expected.includes(field) !== (own(writes, field) !== undefined)) return false;
    }
    const trace = own(commit, 'trace');
    if (!Array.isArray(trace) || trace.length > 4096) return false;
    const seen = new Set<string>();
    for (const item of trace) {
      const path = own(object(item), 'path');
      if (typeof path !== 'string') return false;
      const [key] = pathSegments(path);
      if (!protectedFields.has(key)) continue;
      if (own(item, 'verb') !== 'set' || !expected.includes(key)) return false;
      seen.add(key);
    }
    return seen.size === expected.length;
  });
}

/** Only the already normalized candidate at the recorded Final seed can attest the delivered answer. */
export function matchesDelivery(commits: readonly unknown[], state: object, delivery: VerificationDelivery) {
  const seed = object(own(object(commits[0]), 'overwrite'));
  const assessment = object(own(object(commits[commits.length - 1]), 'overwrite'));
  const { content, turn, standing } = delivery;
  if (!content.trim() || content === '[REDACTED]' || content === 'REDACTED') return false;
  for (const values of [seed, state]) {
    if (own(values, 'llmLatestContent') !== content || own(values, 'turnNumber') !== turn) return false;
  }
  return [assessment, state].every(values => own(object(own(values, 'answerAssessment')), 'standing') === standing);
}

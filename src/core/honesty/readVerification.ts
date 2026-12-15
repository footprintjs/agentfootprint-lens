import { object, own, type SourcePosition } from '../cursor/sourcePosition.js';
import { hasDecisionWrites, matchesDelivery, type VerificationDelivery } from './verificationDelivery.js';
import type { SourcePrefixState } from '../cursor/sourcePrefix.js';

export interface RecordedStage {
  readonly stageId: string;
  readonly runtimeStageId: string;
  readonly position: SourcePosition;
}

export interface VerifierDecision extends RecordedStage {
  readonly slot: number;
  readonly checkIndex: number | null;
  readonly verifier?: string;
  readonly status: 'Supported' | 'Contradicted' | 'Unverified';
  readonly explanation: string;
  /** Ordinals in the admitted report, never the raw artifact references. */
  readonly evidence: readonly number[];
}

export interface VerificationTrace {
  readonly turn: number;
  readonly stages: readonly VerifierDecision[];
  readonly assessment: RecordedStage;
  readonly report: RecordedStage;
}

type Prefix = Extract<SourcePrefixState, { status: 'available' }>;
const selector = /^[a-zA-Z0-9][a-zA-Z0-9_./-]{0,47}:([a-zA-Z0-9][a-zA-Z0-9_./-]{0,47}@[1-9][0-9]{0,8}|unrouted)$/;

function stage(commit: object, position: SourcePosition, stageId: string): RecordedStage {
  const runtimeStageId = own(commit, 'runtimeStageId');
  const idx = own(commit, 'idx');
  if (own(commit, 'stageId') !== stageId || typeof runtimeStageId !== 'string' ||
      !runtimeStageId.startsWith(stageId + '#') || !/^\d{1,16}$/.test(runtimeStageId.slice(stageId.length + 1)) ||
      typeof idx !== 'number' || !Number.isSafeInteger(idx) || idx < 0) throw Error('Invalid stage');
  return { stageId, runtimeStageId, position: { ...position, committedThroughIdx: idx } };
}

function refs(value: unknown): string[] {
  if (value === undefined) return [];
  if (!Array.isArray(value) || value.length > 128 ||
      Array.from(value).some(x => !visible(x) || x.length > 4096) ||
      new Set(value).size !== value.length) throw Error('Invalid evidence references');
  return value;
}

function visible(value: unknown): value is string {
  return typeof value === 'string' && value.length > 0 && !/REDACTED/i.test(value);
}

function pointer(value: unknown): boolean {
  return visible(value) && value.length <= 256 && value.startsWith('/') && !/~(?![01])/.test(value);
}

/** The router appends one contiguous block. Neither a base nor an agent check can stand in for it. */
function admittedRows(report: object) {
  const checks = own(report, 'checks');
  const accepted = own(report, 'schemaAccepted');
  const status = own(report, 'status');
  if (!Array.isArray(checks) || checks.length > 256 || typeof accepted !== 'boolean' ||
      !visible(own(report, 'validatorId')) || !visible(own(report, 'validatorVersion')) ||
      (status !== 'passed' && status !== 'failed' && status !== 'unverified')) return;
  const seen = new Set<string>();
  const routed: number[] = [];
  let checked = 0, failed = 0, unreachable = 0, skipped = 0;
  for (let i = 0; i < checks.length; i++) {
    const row = object(own(checks, String(i)));
    const id = own(row, 'id');
    if (!visible(id) || id.length > 128 || seen.has(id)) return;
    seen.add(id);
    if (selector.test(id)) routed.push(i);
    switch (own(row, 'disposition')) {
      case 'checked-pass': checked++; break;
      case 'checked-fail': checked++; failed++; break;
      case 'unreachable': unreachable++; break;
      case 'not-applicable': skipped++; break;
      default: return;
    }
  }
  if (checked !== own(report, 'checked') || failed !== own(report, 'failed') ||
      unreachable !== own(report, 'unreachable') || skipped !== own(report, 'notApplicable') ||
      (routed.length > 0 && !accepted)) return;

  // An interrupted validator may have retained rows. Only the following report
  // states admit host verdicts, even when an independent agent row also failed.
  const reason = own(report, 'reason');
  if (!routed.length) return status === 'passed' ? undefined : { checks, routed };
  const required = own(report, 'unverifiedRequiredPaths');
  if (reason === 'required-paths-incomplete') {
    if (!Array.isArray(required) || !required.length || required.length > 256 ||
        Array.from(required).some(path => !pointer(path))) return;
  } else if (required !== undefined || reason !==
      (!checked ? 'no-comparable-checks' : unreachable ? 'unreachable-checks' : undefined)) return;
  if (status !== (failed ? 'failed' : reason !== undefined ? 'unverified' : 'passed')) return;
  return { checks, routed };
}

const reasons = new Map([
  ['missing-route', 'No verifier matched this obligation.'],
  ['missing-claim', 'The required field was missing.'],
  ['missing-evidence', 'The required evidence was unavailable.'],
  ['stale-evidence', 'The evidence belonged to another revision.'],
  ['access-denied', 'Permission to check the evidence was unavailable.'],
  ['timeout', 'The check exceeded its time limit.'],
  ['aborted', 'The check was canceled.'],
  ['verification-error', 'The verifier could not finish.'],
  ['bad-result', 'The comparison returned an unsupported result.'],
  ['unbound-result', 'The host could not confirm the comparison.'],
]);

// Diagnostic codes are host data. Only fixed wording leaves the reader.
function outcome(row: object) {
  const reason = own(row, 'reason');
  switch (own(row, 'disposition')) {
    case 'checked-pass': return {
      status: 'Supported' as const,
      explanation: reason === 'abstained' ? 'The answer correctly withheld this value.' :
        'The comparison agreed with the admitted evidence.',
    };
    case 'checked-fail': return {
      status: 'Contradicted' as const,
      explanation: reason === 'outside-scope' ? 'The subject was outside the verified scope.' :
        'The comparison disagreed with the admitted evidence.',
    };
    case 'unreachable': return {
      status: 'Unverified' as const,
      explanation: (typeof reason === 'string' && reasons.get(reason)) || 'The check could not be completed.',
    };
    default: throw Error('Unknown decision');
  }
}

/** Read native decision commits only from the selected Final invocation's admitted prefix. */
export function readVerification(prefix: Prefix, position: SourcePosition, delivery: VerificationDelivery): VerificationTrace | undefined {
  try {
    const commits = prefix.source.commitLog;
    if (!commits) return;
    const end = commits.length - 1;
    if (end < 2 || end > 33 || position.committedThroughIdx !== end) return;
    const report = stage(object(commits[0]), position, 'final');
    if (position.drillPath[position.drillPath.length - 1] !== report.runtimeStageId) return;
    const assessment = stage(object(commits[end]), position, 'final/assess-answer');
    const state = prefix.folded.state;
    if (!hasDecisionWrites(commits, prefix.folded.redactedPaths) || !matchesDelivery(commits, state, delivery)) return;
    const seed = object(own(object(commits[0]), 'overwrite'));
    const pin = own(seed, 'verificationPlanPin');
    if (typeof pin !== 'string' || !/^[a-f0-9]{64}$/.test(pin)) return;
    const validation = object(own(seed, 'answerValidation'));
    if (own(validation, 'validatorId') === 'stand-verification' && own(validation, 'validatorVersion') !== pin) return;
    const admitted = admittedRows(validation);
    if (!admitted) return;
    const { checks, routed } = admitted;
    if (routed.length && routed.length !== end - 1) return;
    const resolved = refs(own(validation, 'resolvedRefs'));
    const stages: VerifierDecision[] = [];
    for (let slot = 1; slot < end; slot++) {
      const commit = object(commits[slot]);
      const address = stage(commit, position, 'final/stand-verifier-' + slot);
      const link = object(own(object(own(commit, 'overwrite')), 'standVerifierDecision'));
      if (own(link, 'version') !== 1 || own(link, 'slot') !== slot) return;
      const checkIndex = own(link, 'checkIndex');
      if (checkIndex === null) {
        if (routed.length) return;
        stages.push({ ...address, slot, checkIndex, status: 'Unverified',
          explanation: 'No admitted check was available for this stage.', evidence: [] });
        continue;
      }
      if (typeof checkIndex !== 'number' || checkIndex !== routed[slot - 1] ||
          checkIndex !== routed[0] + slot - 1) return;
      const row = object(own(checks, String(checkIndex)));
      const id = own(row, 'id');
      const path = own(row, 'path');
      const reason = own(row, 'reason');
      if (!visible(id) || !pointer(path) || !visible(reason) || !/^[a-zA-Z0-9][a-zA-Z0-9_./-]{0,47}$/.test(reason)) return;
      const verifier = selector.exec(id)?.[1];
      if (!verifier || (verifier === 'unrouted' && own(row, 'disposition') !== 'unreachable')) return;
      const evidence = refs(own(row, 'evidenceRefs')).map(ref => resolved.indexOf(ref));
      if (evidence.includes(-1)) return;
      stages.push({ ...address, slot, checkIndex, verifier, evidence, ...outcome(row) });
    }
    return { turn: delivery.turn, stages, assessment, report };
  } catch {
    return undefined;
  }
}

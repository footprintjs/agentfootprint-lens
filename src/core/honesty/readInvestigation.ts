import { object, own, samePath } from '../cursor/sourcePosition.js';
import type { RecordedTurnEvent, HonestyEventAddress } from './readTurnEvents.js';

const contexts = ['active', 'missing', 'superseded', 'restricted'] as const;
const hypotheses = ['scope-gap', 'identity-gap', 'measurement-gap', 'none'] as const;
const outcomes = {
  active: {
    match: ['preserved', 'updated'],
    'scoped-absence': ['preserved', 'updated'],
    incomplete: ['clarify', 'unresolved', 'withheld'],
    unavailable: ['clarify', 'unresolved', 'withheld'],
  },
  inactive: { unavailable: ['clarify', 'withheld'] },
} as const;
const evidenceKinds = Object.keys(outcomes.active) as (keyof typeof outcomes.active)[];

/** Host-approved categories for one finding. No identifiers, private text or source values. */
export interface InvestigationTrace {
  readonly version: 1;
  readonly context: typeof contexts[number];
  readonly hypothesis: typeof hypotheses[number];
  readonly evidence: keyof typeof outcomes.active;
  readonly correction: typeof outcomes.active[InvestigationTrace['evidence']][number];
}

function includes<T extends string>(allowed: readonly T[], value: unknown): value is T {
  return typeof value === 'string' && (allowed as readonly string[]).includes(value);
}

/** Read only the producer's closed vocabulary. Authorization belongs to the host. */
export function readInvestigation(value: unknown): InvestigationTrace | undefined {
  try {
    const row = object(value);
    if (own(row, 'version') !== 1) return;
    const context = own(row, 'context');
    const hypothesis = own(row, 'hypothesis');
    const evidence = own(row, 'evidence');
    const correction = own(row, 'correction');
    if (!includes(contexts, context) || !includes(hypotheses, hypothesis) || !includes(evidenceKinds, evidence)) return;
    if (context !== 'active' && evidence !== 'unavailable') return;
    const allowed = context === 'active' ? outcomes.active[evidence] : outcomes.inactive.unavailable;
    if (!includes(allowed, correction)) return;
    return Object.freeze({ version: 1, context, hypothesis, evidence, correction });
  } catch {
    return;
  }
}

/** The terminal owns the final projection. A masked or missing copy cannot reuse an earlier result. */
export function investigationAt(
  assessed: RecordedTurnEvent | 'ambiguous' | undefined,
  terminal: RecordedTurnEvent | undefined,
  selected: HonestyEventAddress,
): InvestigationTrace | undefined {
  try {
    if (assessed === 'ambiguous' || (terminal ?? assessed)?.address !== selected) return;
    const earlier = assessed && own(assessed.payload, 'investigation');
    if (!terminal) return readInvestigation(earlier);
    const first = assessed?.address.sourcePosition;
    const last = terminal.address.sourcePosition;
    if (first && last && (first.logRunId !== last.logRunId || !samePath(first.drillPath, last.drillPath) ||
        first.committedThroughIdx > last.committedThroughIdx)) return;
    const final = readInvestigation(own(object(own(terminal.payload, 'answerAssessment')), 'investigation'));
    if (!final || earlier === undefined) return final;
    const prior = readInvestigation(earlier);
    if (prior && prior.context === final.context && prior.hypothesis === final.hypothesis &&
        prior.evidence === final.evidence && prior.correction === final.correction) return final;
  } catch {
    return;
  }
}

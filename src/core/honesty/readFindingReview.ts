import { object, own } from '../cursor/sourcePosition.js';

const claims = ['present', 'absent', 'unknown'] as const;
const evidenceKinds = ['match', 'scoped-absence', 'incomplete', 'unavailable'] as const;
const routes = { accept: 'supported', gap: 'unresolved', repair: 'revise', block: 'withheld' } as const;

/** One recorded chart decision. A request to revise does not establish that a replacement arrived. */
export interface FindingReviewAttempt {
  readonly claim: typeof claims[number];
  readonly evidence: typeof evidenceKinds[number];
  readonly branch: keyof typeof routes;
  readonly route: typeof routes[keyof typeof routes];
}

/** The authorized display projection for a single finding and its optional replacement. */
export interface FindingReviewTrace {
  readonly version: 1;
  readonly attempts: readonly FindingReviewAttempt[];
  readonly stopped?: 'before-review' | 'during-review';
}

function field(row: object, name: string): unknown {
  const prop = Object.getOwnPropertyDescriptor(row, name);
  if (!prop?.enumerable || !('value' in prop)) throw new TypeError('Invalid review field');
  return prop.value;
}

function record(value: unknown): object {
  const row = object(value);
  const proto = Object.getPrototypeOf(row);
  if (proto !== Object.prototype && proto !== null) throw new TypeError('Invalid review record');
  return row;
}

function listed<T extends string>(list: readonly T[], value: unknown): value is T {
  return typeof value === 'string' && list.some(entry => value === entry);
}

// Check the recorded branch. Never infer a missing decision from the evidence.
function attempt(value: unknown, prior?: FindingReviewAttempt): FindingReviewAttempt | undefined {
  const row = record(value);
  if (Reflect.ownKeys(row).length !== 4) return;
  const claim = field(row, 'claim');
  const evidence = field(row, 'evidence');
  const branch = field(row, 'branch');
  const route = field(row, 'route');
  if (!listed(claims, claim) || !listed(evidenceKinds, evidence)) return;
  if (prior && (prior.branch !== 'repair' || prior.evidence !== evidence)) return;
  const agrees = evidence === 'match' ? claim === 'present' :
    evidence === 'scoped-absence' ? claim === 'absent' : claim === 'unknown';
  switch (branch) {
    case 'accept': if (!agrees || claim === 'unknown') return; break;
    case 'gap': if (!agrees || claim !== 'unknown') return; break;
    case 'repair': if (agrees || prior) return; break;
    case 'block': if (agrees || !prior) return; break;
    default: return;
  }
  if (!listed(Object.values(routes), route) || route !== routes[branch]) return;
  return Object.freeze({ claim, evidence, branch, route });
}

/**
 * Read a detached finding review only after the host authenticates the source,
 * checks its binding to the selected finding and authorizes this viewer.
 * Missing or inconsistent data withholds the entire review.
 */
export function readFindingReview(value: unknown, authorized: boolean): FindingReviewTrace | undefined {
  if (authorized !== true) return;
  try {
    const row = record(value);
    const keys = Reflect.ownKeys(row);
    const stopped = keys.includes('stopped');
    if (keys.length !== (stopped ? 3 : 2) || field(row, 'version') !== 1) return;
    const input = field(row, 'attempts');
    if (!Array.isArray(input)) return;
    const count = own(input, 'length');
    if (count !== 0 && count !== 1 && count !== 2) return;
    if (stopped && count !== 0) return;
    if (Reflect.ownKeys(input).length !== count + 1) return;
    const items: FindingReviewAttempt[] = [];
    for (let i = 0; i < count; i++) {
      const next = attempt(field(input, String(i)), items[0]);
      if (!next) return;
      items.push(next);
    }
    const attempts = Object.freeze(items);
    if (stopped) {
      const phase = field(row, 'stopped');
      if (phase !== 'before-review' && phase !== 'during-review') return;
      return Object.freeze({ version: 1, attempts, stopped: phase });
    }
    if (count) return Object.freeze({ version: 1, attempts });
  } catch {
    return;
  }
}

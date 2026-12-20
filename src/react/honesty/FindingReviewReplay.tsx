import { readFindingReview, type FindingReviewAttempt } from '../../core/honesty/readFindingReview.js';
import { lensThemeVars, T, type LensTheme } from '../theme/index.js';

const claims = {
  present: 'A match in scope',
  absent: 'No match in scope',
  unknown: 'The draft left the answer open',
};
const observations = {
  match: 'A match was found in scope',
  'scoped-absence': 'A complete search found no match in scope',
  incomplete: 'Incomplete coverage',
  unavailable: 'No usable evidence',
};
const rules = {
  accept: 'The claim agreed with a settled finding.',
  gap: 'The draft preserved the uncertainty.',
  repair: 'The draft disagreed with the evidence and one revision remained.',
  block: 'Fallback. The replacement still disagreed with the evidence.',
};
const outcomes = {
  supported: 'Supported',
  unresolved: 'Unresolved',
  revise: 'Replacement requested',
  withheld: 'Withheld',
};

function Decision({ attempt }: { attempt: FindingReviewAttempt }) {
  const fields = [
    ['Claim', claims[attempt.claim]],
    ['Observation', observations[attempt.evidence]],
    ['Rule', rules[attempt.branch]],
    ['Outcome', outcomes[attempt.route]],
  ];
  return (
    <dl style={{
      display: 'grid', gap: '0.75rem', margin: '0.5rem 0 0',
      gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 10rem), 1fr))',
    }}>
      {fields.map(([label, text]) => (
        <div key={label}>
          <dt style={{ color: T.textSecondary }}>{label}</dt>
          <dd style={{ margin: 0 }}>{text}</dd>
        </div>
      ))}
    </dl>
  );
}

export interface FindingReviewReplayProps {
  /** Display projection for the currently selected finding, supplied by the host. */
  readonly review: unknown;
  /** Require a fresh host decision when access, selection or recording changes. */
  readonly authorized: boolean;
  readonly theme?: LensTheme;
}

/** Replay recorded branches in order without executing the review or retaining previous data. */
export function FindingReviewReplay({ review, authorized, theme }: FindingReviewReplayProps) {
  const trace = readFindingReview(review, authorized);
  if (!trace) return null;
  const card = { background: T.bgPrimary, padding: '0.75rem', borderRadius: 6 };
  return (
    <section aria-label="Finding review" style={{
      ...lensThemeVars(theme), color: T.textPrimary, background: T.bgElevated, fontFamily: T.fontSans,
      lineHeight: 1.5, overflowWrap: 'anywhere', borderRadius: 8, padding: '0.75rem',
    }}>
      <strong>Finding review</strong>
      <ol style={{ display: 'grid', gap: '0.5rem', margin: '0.5rem 0 0', padding: 0, listStylePosition: 'inside' }}>
        {trace.attempts.map((attempt, index) => (
          <li key={index} style={card}>
            <strong>{index === 0 ? 'Original draft' : 'Replacement draft'}</strong>
            <Decision attempt={attempt} />
          </li>
        ))}
        {trace.stopped && (
          <li style={card}>
            <strong>Stopped check</strong>
            <p style={{ margin: '0.5rem 0 0' }}>
              {trace.stopped === 'before-review'
                ? 'The draft was withheld before review began.'
                : 'The draft was withheld during review.'}
            </p>
          </li>
        )}
      </ol>
    </section>
  );
}

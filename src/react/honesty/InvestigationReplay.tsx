import { readInvestigation, type InvestigationTrace } from '../../core/honesty/readInvestigation.js';
import { lensThemeVars, T, type LensTheme } from '../theme/index.js';

const context = {
  active: 'The request context was active.',
  missing: 'The request context could not be established.',
  superseded: 'A newer context replaced this one.',
  restricted: 'Access to this context was restricted.',
};
const hypothesis = {
  'scope-gap': 'Could an unchecked part of the request change the finding?',
  'identity-gap': 'Could the observation belong to a different subject?',
  'measurement-gap': 'Could the observation measure something different?',
  none: 'No alternative was recorded.',
};
const evidence = {
  match: 'The check found a match in the requested scope.',
  'scoped-absence': 'A complete check found no matches within the requested scope.',
  incomplete: 'The available evidence left a gap.',
  unavailable: 'The check had no usable evidence.',
};
const correction = {
  preserved: 'The recorded finding stood.',
  updated: 'The finding changed after a further check.',
  clarify: 'The request needs clarification.',
  withheld: 'The finding was withheld.',
  unresolved: 'The question remains open.',
};

export interface InvestigationReplayProps {
  readonly investigation: InvestigationTrace;
  readonly theme?: LensTheme;
}

/** Replay a host-approved finding. No calls, raw context, model prose or cursor changes. */
export function InvestigationReplay({ investigation, theme }: InvestigationReplayProps) {
  const row = readInvestigation(investigation);
  if (!row) return null;
  const stages = [
    ['Context', context[row.context]],
    ['Hypothesis', hypothesis[row.hypothesis]],
    ['Evidence', evidence[row.evidence]],
    ['Correction', correction[row.correction]],
  ];
  return (
    <section aria-label="Recorded investigation" style={{
      ...lensThemeVars(theme), color: T.textPrimary, background: T.bgElevated, fontFamily: T.fontSans,
      lineHeight: 1.5, overflowWrap: 'anywhere', borderRadius: 8, padding: '0.75rem',
    }}>
      <ol style={{
        display: 'grid', gap: '0.5rem', margin: 0, padding: 0, listStylePosition: 'inside',
        gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 12rem), 1fr))',
      }}>
        {stages.map(([title, text]) => (
          <li key={title} style={{ background: T.bgPrimary, padding: '0.75rem',
            border: '1px solid ' + T.border, borderRadius: 6 }}>
            <strong>{title}</strong>
            <p style={{ margin: '0.3rem 0 0' }}>{text}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

/**
 * <PlainWords> — the In plain words pane: one answer's account, drawn for a
 * reader who is not an engineer (design "Explain this answer" §5.1).
 *
 * WHY. agentfootprint's `accountForAnswer` (a pure Fold over one answer's
 * recording, computed on the SERVER by the `answer-account` hosting op) turns
 * the record into seven rows of fixed-template sentences, each naming who
 * vouches for it and pointing at the leaf of the record it came from. This
 * pane draws that account. A separate opt-in panel can inspect recorded links.
 *
 * THE LAWS THIS FILE KEEPS:
 *
 *   1. PROPS ONLY. It receives the account and the op's `shown` leaf map; it
 *      receives no recording, fetches no account and computes nothing about the
 *      run. The pairing, grouping and lookups it does are layout over the
 *      account (`plainWordsLayout.ts`).
 *   2. NO SENTENCE OF ITS OWN. Every printed sentence is the library's —
 *      a row heading, a line, a chip, the one-liner (`Sentence.text`,
 *      `Chip.text`). The pane's own strings are `LABELS`: names, never a claim.
 *      `test/served/no-own-claims.test.ts` walks this file.
 *   3. NO HTML FROM DATA. A sentence renders from its typed `parts` as text
 *      nodes: `code` → `<code>`, `quote` → `<span class="lens-plain-quote">`,
 *      `label` → `<strong>` with its own voucher in a `title` and in "show me".
 *      No raw-HTML prop anywhere. NO PUNCTUATION OF ITS OWN either: the
 *      account's text carries its quotation marks, so a quote is never a
 *      `<q>` (the browser draws a second pair around one).
 *   4. SHOW ME = LEAVES ONLY. Each pointer resolves through `shown` (by the
 *      library's key, `answerAccountPointerKey`) to a value, a derived row
 *      count, or why it is withheld ("not shown here"). Without `shown` the
 *      pointers are listed as text. The template id@version and the voucher
 *      are always listed. "Open in the Flow Lens" appears only when the host
 *      passes `onOpenInLens` (the app passes it only with debug on).
 *   5. OMIT, NEVER DENY. A `not-recorded` line renders with its chip; the
 *      library never writes an empty row, and the pane never drops a line.
 */
import React, { useEffect, useId, useMemo, useRef, useState } from 'react';
import type { AnswerAccount } from 'agentfootprint/observe';
import { coolDark, coolLight, tokensToCSSVars } from 'footprint-explainable-ui';

import type { SavedCauseReader } from '../../core/savedCause/types.js';
import { AnswerTrace } from '../savedCause/SavedCausePanel.js';
import { ensureLensStyles } from '../lensStyles.js';
import { MODE_PALETTES } from '../theme/index.js';
import {
  LABELS,
  isWithheld,
  leafOf,
  leafText,
  linesOf,
  pointerPlace,
  saidByOf,
  templateName,
  toneLabel,
  viewHintOf,
  type AccountChip,
  type AccountRecordPointer,
  type AccountRow,
  type AccountSentence,
  type AccountSentencePart,
  type AccountShownMap,
} from './plainWordsLayout.js';

export { LABELS };

const STAND_ORDER = ['State', 'Trace', 'Assess', 'Name', 'Decide'] as const;
type StandHeading = (typeof STAND_ORDER)[number];

/** Reader headings only; the account still owns every row and sentence. */
const STAND_HEADINGS: ReadonlyMap<AccountRow['id'], StandHeading> = new Map([
  ['asked', 'State'],
  ['understood', 'State'],
  ['found', 'Trace'],
  ['checked', 'Assess'],
  ['not-checked', 'Assess'],
  ['how-sure', 'Name'],
  ['anything-wrong', 'Decide'],
]);

export interface PlainWordsProps {
  /** The answer's account — the `account` of the `answer-account` op's reply. */
  readonly account: AnswerAccount;
  /**
   * The op's leaf map: pointer key → a shown value or why it is withheld (the
   * `shown` of the same reply). Omitted → "show me" lists the pointers as text.
   */
  readonly shown?: AccountShownMap;
  /** An optional, host-authorized reader bound to this answer. Queried only on demand. */
  readonly causeReader?: SavedCauseReader;
  /**
   * Opens an engineer lens at a record entry. Pass it ONLY when those lenses
   * exist for the reader (the app: debug on); without it no link is drawn.
   */
  readonly onOpenInLens?: (pointer: AccountRecordPointer) => void;
  /** Draw the question and the answer above the one-liner. Default `true`. */
  readonly showQuestionAndAnswer?: boolean;
  /** Draws a "Save as PDF" button that calls this (`() => printAnswerAccount(account)`). */
  readonly onSaveAsPdf?: () => void;
  /** Draw the "template ids" toggle. Default `true`. */
  readonly templateIdsToggle?: boolean;
  /** Standalone use: stamps the lens palette for this mode. Inside `<Lens>` the lens stamps it. */
  readonly theme?: { readonly mode: 'light' | 'dark' };
  /**
   * The id of the TAB that shows this pane, when the host draws a tablist —
   * the pane then carries `role="tabpanel"` labelled by it. Without it the
   * pane is a labelled region.
   */
  readonly labelledBy?: string;
  /** Move focus to the pane's heading when it mounts (the app: when Explain opened it). */
  readonly focusOnMount?: boolean;
}

/** One sentence's typed parts, as text nodes. Never HTML. */
const Parts: React.FC<{ parts: readonly AccountSentencePart[] }> = ({ parts }) => (
  <>
    {parts.map((part, i) => {
      if ('code' in part) return <code key={i}>{part.code}</code>;
      // The account's text carries the quotation marks (`asked@1` is `“{{question:quote}}”`), so
      // a quote is a span: a `<q>` would add the browser's own pair on top (take 3: “"…"”).
      if ('quote' in part)
        return (
          <span key={i} className="lens-plain-quote">
            {part.quote}
          </span>
        );
      if ('label' in part)
        return (
          <strong key={i} className="lens-plain-label" title={`${LABELS.voucher}: ${part.source}`}>
            {part.label}
          </strong>
        );
      return <React.Fragment key={i}>{part.text}</React.Fragment>;
    })}
  </>
);

/** A chip, its tone as ink and as the library's own word. */
const ChipView: React.FC<{ chip: AccountChip }> = ({ chip }) => (
  <span
    className={`lens-plain-chip${chip.tone === 'plain' ? '' : ` lens-plain-chip--${chip.tone}`}`}
    data-mark={chip.mark}
    data-tone={chip.tone}
    data-testid="plain-chip"
  >
    {chip.text}
  </span>
);

/** "show me" for one sentence: where it lives, the leaf, the template and the voucher. */
const Evidence: React.FC<{
  id: string;
  open: boolean;
  sentence: AccountSentence;
  shown: AccountShownMap | undefined;
  hint: string | undefined;
  onOpenInLens: ((pointer: AccountRecordPointer) => void) | undefined;
}> = ({ id, open, sentence, shown, hint, onOpenInLens }) => (
  <dl id={id} className="lens-plain-evidence" hidden={!open} data-testid="plain-evidence">
    {sentence.pointers.map((pointer, i) => {
      const leaf = leafOf(shown, pointer);
      return (
        <React.Fragment key={i}>
          <dt>{LABELS.where}</dt>
          <dd>
            {pointerPlace(pointer)}
            {onOpenInLens !== undefined && pointer.kind !== 'declaration' && (
              <>
                {' '}
                <button type="button" className="lens-plain-show" onClick={() => onOpenInLens(pointer)}>
                  {LABELS.openInLens}
                </button>
              </>
            )}
          </dd>
          {leaf !== undefined && (
            <>
              <dt>{LABELS.value}</dt>
              <dd className={isWithheld(leaf) ? 'lens-plain-withheld' : undefined} data-testid="plain-leaf">
                {leafText(leaf)}
              </dd>
            </>
          )}
        </React.Fragment>
      );
    })}
    {hint !== undefined && (
      <>
        <dt>{LABELS.value}</dt>
        <dd data-testid="plain-view-hint">{hint}</dd>
      </>
    )}
    <dt>{LABELS.template}</dt>
    <dd>{templateName(sentence)}</dd>
    <dt>{LABELS.voucher}</dt>
    <dd>{sentence.source}</dd>
    {sentence.missing !== undefined && (
      <>
        <dt>{LABELS.missing}</dt>
        <dd>{sentence.missing}</dd>
      </>
    )}
  </dl>
);

/** One line (or item): its parts, its chips, its said-by chip, and "show me". */
const Line: React.FC<{
  account: AnswerAccount;
  sentence: AccountSentence;
  saidBy: AccountChip | undefined;
  shown: AccountShownMap | undefined;
  showIds: boolean;
  onOpenInLens: ((pointer: AccountRecordPointer) => void) | undefined;
}> = ({ account, sentence, saidBy, shown, showIds, onOpenInLens }) => {
  const [open, setOpen] = useState(false);
  const evidenceId = useId();
  const chips = [...(sentence.chips ?? []), ...(saidBy !== undefined ? [saidBy] : [])];
  return (
    <>
      <span className="lens-plain-text" data-testid="plain-line-text">
        <Parts parts={sentence.parts} />
      </span>
      {chips.length > 0 && (
        <span className="lens-plain-chips">
          {chips.map((chip, i) => (
            <ChipView key={i} chip={chip} />
          ))}
        </span>
      )}{' '}
      <button
        type="button"
        className="lens-plain-show"
        aria-expanded={open}
        aria-controls={evidenceId}
        onClick={() => setOpen((v) => !v)}
        data-testid="plain-show-me"
      >
        {open ? LABELS.hide : LABELS.showMe}
      </button>
      {showIds && (
        <span className="lens-plain-tid" data-testid="plain-template-id">
          {templateName(sentence)}
        </span>
      )}
      <Evidence
        id={evidenceId}
        open={open}
        sentence={sentence}
        shown={shown}
        hint={viewHintOf(account, sentence)}
        onOpenInLens={onOpenInLens}
      />
    </>
  );
};

/** One of the seven rows: its heading, its lines with their items, "…and n more", its row chips. */
const RowView: React.FC<{
  account: AnswerAccount;
  row: AccountRow;
  shown: AccountShownMap | undefined;
  showIds: boolean;
  onOpenInLens: ((pointer: AccountRecordPointer) => void) | undefined;
}> = ({ account, row, shown, showIds, onOpenInLens }) => {
  const headingId = useId();
  const groups = useMemo(() => linesOf(row), [row]);
  const saidBy = useMemo(() => saidByOf(row), [row]);
  const lineProps = { account, shown, showIds, onOpenInLens };
  return (
    <section
      className="lens-plain-row"
      aria-labelledby={headingId}
      data-testid="plain-row"
      data-row={row.id}
      data-status={row.status}
    >
      <h3 id={headingId} className="lens-plain-heading">
        {row.heading.text}
      </h3>
      <div>
        <ul className="lens-plain-lines">
          {groups.map((group) => (
            <li key={group.index} className="lens-plain-line" data-testid="plain-line" data-status={group.line.status}>
              <Line sentence={group.line} saidBy={saidBy.byLine.get(group.index)} {...lineProps} />
              {group.items.length > 0 && (
                <ul className="lens-plain-items">
                  {group.items.map(({ item, index }) => {
                    // An item names its voucher only where its line does not already name the same one.
                    const chip = saidBy.byLine.get(index);
                    const own = chip !== saidBy.byLine.get(group.index) ? chip : undefined;
                    return (
                      <li key={index} className="lens-plain-line" data-testid="plain-item" data-status={item.status}>
                        <Line sentence={item} saidBy={own} {...lineProps} />
                      </li>
                    );
                  })}
                </ul>
              )}
            </li>
          ))}
          {row.more !== undefined && (
            <li className="lens-plain-line" data-testid="plain-more">
              <Line sentence={row.more} saidBy={undefined} {...lineProps} />
            </li>
          )}
        </ul>
        {saidBy.rowChips.length > 0 && (
          <div className="lens-plain-chips lens-plain-chips--row" data-testid="plain-row-chips">
            {saidBy.rowChips.map((chip, i) => (
              <ChipView key={i} chip={chip} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
};

/**
 * The In plain words pane: the question and the answer, **In one line** (its
 * tone as a border AND a word), then STAND (State · Trace · Assess · Name ·
 * Decide) over the seven rows — each line with its chips, who says so, and
 * "show me". These headings preserve the answer's standing and its recorded reason.
 */
export const PlainWords: React.FC<PlainWordsProps> = ({
  account,
  shown,
  causeReader,
  onOpenInLens,
  showQuestionAndAnswer = true,
  onSaveAsPdf,
  templateIdsToggle = true,
  theme,
  labelledBy,
  focusOnMount = false,
}) => {
  ensureLensStyles();
  const [showIds, setShowIds] = useState(false);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const oneLinerId = useId();
  const stagesId = useId();
  useEffect(() => {
    if (focusOnMount) headingRef.current?.focus();
  }, [focusOnMount]);

  const themeVars = useMemo<React.CSSProperties | undefined>(
    () =>
      theme === undefined
        ? undefined
        : ({
            ...(tokensToCSSVars(theme.mode === 'light' ? coolLight : coolDark) as React.CSSProperties),
            ...MODE_PALETTES[theme.mode],
          } as React.CSSProperties),
    [theme],
  );

  const { summary } = account;
  const lineProps = { account, shown, showIds, onOpenInLens };
  const stages = new Map<StandHeading, AccountRow[]>(STAND_ORDER.map((heading) => [heading, []]));
  const otherRows: AccountRow[] = [];
  for (const row of account.rows) {
    const heading = STAND_HEADINGS.get(row.id);
    const rows = heading === undefined ? otherRows : stages.get(heading)!;
    rows.push(row);
  }
  const region = labelledBy !== undefined ? { role: 'tabpanel', 'aria-labelledby': labelledBy } : { role: 'region', 'aria-label': LABELS.pane };
  return (
    <div className="lens-plain" style={themeVars} data-testid="plain-words" {...region}>
      {(templateIdsToggle || onSaveAsPdf !== undefined) && (
        <div className="lens-plain-head">
          {templateIdsToggle && (
            <label className="lens-plain-toggle">
              <input type="checkbox" checked={showIds} onChange={(e) => setShowIds(e.target.checked)} />
              {LABELS.templateIds}
            </label>
          )}
          {onSaveAsPdf !== undefined && (
            <button type="button" className="lens-plain-button" onClick={onSaveAsPdf}>
              {LABELS.saveAsPdf}
            </button>
          )}
        </div>
      )}
      {showQuestionAndAnswer && (
        <dl className="lens-plain-qa" data-testid="plain-qa">
          <dt>{LABELS.question}</dt>
          <dd>{account.question.value ?? LABELS.notRecorded}</dd>
          <dt>{LABELS.answer}</dt>
          <dd>
            {account.answer.value ?? LABELS.notRecorded}
            {account.answer.clipped === true && ` ${LABELS.cut}`}
          </dd>
        </dl>
      )}
      <section
        className={`lens-plain-one lens-plain-one--${summary.tone}`}
        aria-labelledby={oneLinerId}
        data-testid="plain-one-liner"
        data-tone={summary.tone}
      >
        <h2 id={oneLinerId} ref={headingRef} tabIndex={-1} className="lens-plain-one-heading">
          <span>{LABELS.inOneLine}</span>
          <span className={`lens-plain-tone lens-plain-tone--${summary.tone}`} data-testid="plain-tone">
            {toneLabel(summary.tone)}
          </span>
        </h2>
        <div className="lens-plain-one-text">
          <Line sentence={summary.sentence} saidBy={undefined} {...lineProps} />
        </div>
      </section>
      {causeReader && <AnswerTrace answer={account} reader={causeReader} />}
      <div className="lens-plain-rows">
        {Array.from(stages, ([heading, rows]) => rows.length > 0 && (
          <section key={heading} aria-labelledby={stagesId + heading}>
            <h2 id={stagesId + heading} className="lens-plain-stage-heading" data-testid="plain-stand-heading">
              {heading}
            </h2>
            {rows.map((row) => <RowView key={row.id} row={row} {...lineProps} />)}
          </section>
        ))}
        {otherRows.map((row) => <RowView key={row.id} row={row} {...lineProps} />)}
      </div>
    </div>
  );
};

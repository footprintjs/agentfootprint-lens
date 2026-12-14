/**
 * THE LENS'S OWN PROSE RULE, as a test.
 *
 * Eight review rounds of the library's receipt work found a new false sentence
 * in every round of hand-written prose about a run. So the Served tab writes
 * NONE: every explanatory sentence it prints is `SERVED_GAPS[k].why`,
 * `UNGAPPED_FIELDS[k]` or `RECEIPT_BOUNDARY` verbatim, or is computed data.
 * (`UNGAPPED_FIELDS.omittedForAttention` left the library in 9.93.0, when the
 * field started being written; the tab prints the field's rows or a badge in
 * its place, and no sentence — 0.52.0.)
 * This test walks every string literal in `src/core/served/` and
 * `src/react/components/Served*.tsx` — the tab, the GRAPH (0.49.0) and the
 * badge they share — and requires each to be one of:
 *
 *   · a LABEL — a value of the tab's exported `LABELS` (each of which is itself
 *     checked here: short, and carrying no claim verb);
 *   · a LIBRARY sentence — byte-equal to one of the constants above;
 *   · the ONE mandated note — `LABELS.betweenCalls`, "this stop is between
 *     calls", decided verbatim by the design page and rendered only when the
 *     computed `ServedRow.betweenCalls` flag is true (the render test pins
 *     that it appears at a decision stop and not on the call);
 *   · a ONE-word token (an identifier, a data-testid, a key, a separator) —
 *     unless that single word is itself a claim verb — or a CSS value
 *     (`"8px 10px"`, `"1px solid"`), which is printed to no one.
 *
 * The rule is an ALLOWLIST, not a verb blacklist: EVERY literal of two or more
 * words must be one of the first three, and fails NAMING the literal and the
 * file otherwise. (An earlier form of this test only failed literals carrying
 * a claim verb; a walker replicated over planted sentences found 7 of 9 —
 * "Hashes agree — this request went out unchanged.", "Every tool the model saw
 * matches the receipt." — passed it. A sentence with any other verb is still a
 * sentence.) The verb check remains as the guard on the LABELS themselves.
 *
 * WHAT THIS CANNOT CATCH — stated so nobody reads a green run as proof:
 *   · a sentence ASSEMBLED at runtime from fragments that each pass (template
 *     literals are walked piece by piece, so a claim split across `${}` seams
 *     is invisible here — every seam fragment is at most one word);
 *   · a misleading one-word LABEL ("Complete", "Exact") — the allowlist is the
 *     guard, and a reviewer reads it;
 *   · prose in comments and JSDoc — they are not printed, and are not walked;
 *   · a claim carried by LAYOUT (a badge next to the wrong field) or by a
 *     `title` attribute built from data;
 *   · a library sentence that is itself false — that is the library's
 *     `gap-sentences.test.ts` job, not this file's.
 */

import { readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import ts from "typescript";
import { describe, expect, it } from "vitest";
import { RECEIPT_BOUNDARY, SERVED_GAPS, UNGAPPED_FIELDS } from "agentfootprint";

import { LABELS as SERVED_LABELS } from "../../src/react/components/ServedTab.js";
// 0.48.0: the Bookmarks tab and the tag picker keep the same rule — every
// printed string is a LABEL in the component's own set — so their files and
// their cores are walked here too, against the union of the three sets.
import { LABELS as BOOKMARK_LABELS } from "../../src/react/components/BookmarksTab.js";
import { LABELS as TAG_LABELS } from "../../src/react/components/TagPicker.js";
// 0.49.0: the Served GRAPH is a second view of the same row, under the same
// rule — its own labels, and every reason it prints is the library's string.
import { GRAPH_LABELS } from "../../src/react/components/ServedGraph.js";
import { BADGE_LABELS } from "../../src/react/components/ServedBadge.js";
// 0.52.2: the bug-report button's two click-time words (the pending state,
// the failed load). Its FILE is not walked — the dialog prints the library's
// own failure messages and its own consent copy under a different rule — but
// its labels are held to the same shape here.
import { LABELS as BUG_REPORT_LABELS } from "../../src/react/components/BugReportButton.js";
import { LABELS as CONTEXT_LABELS } from "../../src/react/components/ContextView.js";
// 0.61.0: the Findings band under the Context view's record layer — the
// model's own ledger folded for reading. Its labels name groups and fields
// (`facts`, `ruled out`, `settles`); every other string it prints is a value
// off the record.
import { LABELS as FINDINGS_LABELS } from "../../src/react/components/FindingsBand.js";
// 0.62.0: the Reasoning lens — the same ledger read BY CALL. Its labels name
// fields and chips (`tested`, `predicts`, `declared on`, `undeclared`); the
// model's own words (a proposition, a `line`) are printed as quoted data.
import { LABELS as REASONING_LABELS } from "../../src/react/components/ReasoningLens.js";
// 0.64.0: the Ontology view — the declared map drawn from the record. Its
// labels name headings and fields (`held by`, `via`, `unit`, `configured`)
// and quote the declaration's own heading for a term with no source (`known,
// not held here` — the served piece's line); every other string it prints is
// the author's own (an id, a meaning, a coverage sentence, a relation word).
import { LABELS as ONTOLOGY_LABELS } from "../../src/react/components/OntologyView.js";
// 0.65.0: the Coverage band — what the tools declared they checked, did not
// check and can never cover. Its labels name the band, its two parts and its
// fields (`by call`, `looked for`, `more`); the three section headings are
// the record's own field names (`checked` · `notChecked` · `cannotCover`);
// every other string it prints is the tool author's own (a `what`, a `why`,
// a `lookedFor`) or the record's word for `kind`.
import { LABELS as COVERAGE_LABELS } from "../../src/react/components/CoverageBand.js";
// 0.66.0: the Proof map — what the answer rests on, as one graph off the
// record. Its labels name columns, edges, chips and fields (`stands on`,
// `contingent`, `undeclared`, `judged`); every other string it prints is a
// value off the record (an id, a tool name, a standing word, a value, a key).
import { LABELS as PROOF_MAP_LABELS } from "../../src/react/components/ProofMap.js";
// 0.67.0: the story's marks — a pure fold (no React) that emits the chips
// a host hands the AgentThinkingUI player. Its labels name chips
// (`hypothesis`, `expect`, `undeclared`, `stood on`); every other string it
// emits is a value off the record (a basis word, a standing word, the
// model's proposition and `predicts` verbatim, a count).
import { LABELS as STORY_MARK_LABELS } from "../../src/core/context/storyMarks.js";
// 0.68.0: the In plain words pane and its print report — agentfootprint's
// answer ACCOUNT drawn for a reader who is not an engineer. Every sentence
// they print is the library's (a row heading, a line, a chip, the one-liner,
// `Sentence.text` / `Chip.text` at run time); their labels name the pane's
// parts, buttons and the fields of "show me" (`show me`, `voucher`, `not
// shown here`, `tone: warning`). The print's CSS and frame skeleton live in
// `answerReportFrame.ts`, which prints no words and is not walked.
import { LABELS as CAUSE_LABELS } from "../../src/react/savedCause/labels.js";
import { LABELS as PLAIN_WORDS_LABELS } from "../../src/react/components/plainWordsLayout.js";
// 0.69.0: the time views — the Time band, the time ask and the dataset's time
// axis (agentfootprint 9.129.0). Their labels name rows and fields (`clock`,
// `dispatched at`, `wider than asked`, `clock unknown`); every other string
// they print is a value off the record (an instant, a zone, the record's own
// word for `how` / `outcome` / `verdict`, a refusal code) or a library
// sentence handed through as data (an ask's `refused.reason`, an axis issue,
// `describeTimeAxis`' summary).
import { LABELS as TIME_LABELS } from "../../src/core/time/labels.js";

// Kept as a LIST of sets, not a spread: `tab` and `commit` are keys in more
// than one set, and a spread would silently drop the values behind them.
const LABEL_SETS: readonly Readonly<Record<string, string>>[] = [
  SERVED_LABELS,
  BOOKMARK_LABELS,
  TAG_LABELS,
  GRAPH_LABELS,
  BADGE_LABELS,
  BUG_REPORT_LABELS,
  CONTEXT_LABELS,
  FINDINGS_LABELS,
  REASONING_LABELS,
  ONTOLOGY_LABELS,
  COVERAGE_LABELS,
  PROOF_MAP_LABELS,
  STORY_MARK_LABELS,
  PLAIN_WORDS_LABELS,
  CAUSE_LABELS,
  TIME_LABELS,
];
const LABEL_ENTRIES: readonly (readonly [string, string])[] =
  LABEL_SETS.flatMap((set) => Object.entries(set));
const LABELS = SERVED_LABELS;

const here = dirname(fileURLToPath(import.meta.url));
const SRC = join(here, "..", "..", "src");

const sources = (dir: string, keep: (f: string) => boolean): string[] =>
  readdirSync(join(SRC, dir))
    .filter((f) => keep(f) && !f.includes(".test."))
    .map((f) => join(SRC, dir, f));

const FILES: string[] = [
  ...sources("react/savedCause", (f) => /\.tsx?$/.test(f)),
  ...sources("core/served", (f) => f.endsWith(".ts")),
  ...sources("core/bookmarks", (f) => f.endsWith(".ts")),
  ...sources("core/tags", (f) => f.endsWith(".ts")),
  // 0.51.0: the ONE cursor every view is handed. It carries no words at all —
  // a refusal's `message` is `resolveNavigation`'s, handed through untouched —
  // and this walk is what keeps it that way as views start reading it.
  ...sources("core/cursor", (f) => f.endsWith(".ts")),
  // 0.53.0: the Context view — the join over the three records, and its screen.
  ...sources("core/context", (f) => f.endsWith(".ts")),
  ...sources("react/components", (f) =>
    /^(Served|BookmarksTab|TagPicker|ContextView|FindingsBand|ReasoningLens|OntologyView|CoverageBand|ProofMap).*\.tsx$/.test(f),
  ),
  // 0.68.0: the In plain words pane, its layout half and its print report.
  ...sources("react/components", (f) => /^(PlainWords\.tsx|plainWordsLayout\.ts|AnswerReportPrint\.tsx)$/.test(f)),
  ...sources("react/hooks", (f) => /^useBookmarkSidecar\.ts$/.test(f)),
  // 0.69.0: the time views and their cores.
  ...sources("core/time", (f) => f.endsWith(".ts")),
  ...sources("react/components", (f) => /^Time(Band|Ask|AxisLine|View)\.tsx$/.test(f)),
];

const LIBRARY_SENTENCES = new Set<string>([
  RECEIPT_BOUNDARY,
  ...Object.values(SERVED_GAPS).map((g) => g.why),
  ...Object.values(UNGAPPED_FIELDS),
]);

const LABEL_VALUES = new Set<string>(LABEL_ENTRIES.map(([, value]) => value));

/** The single sentence-shaped label, with its provenance. */
const MANDATED_NOTES = new Set<string>([LABELS.betweenCalls]);

const CLAIM_VERB =
  /\b(is|are|was|were|means|never|always|has|have|will|must|cannot|does|did|matches|match|agree|agrees|saw|received|reached|went|exactly|complete)\b/i;

/** A class list: every word a `lens-` class name (0.68.0 — the pane styles
 *  itself through the shipped sheet). Printed to no one. */
const CLASS_LIST = /^lens-[\w-]+( lens-[\w-]+)+$/;

/** A CSS value: every word a length, a number, or a border style. Style
 *  literals are printed to no one. */
const CSS_VALUE =
  /^(\d+(\.\d+)?(px|em|rem|%)?|solid|dashed)( (\d+(\.\d+)?(px|em|rem|%)?|solid|dashed))+$/;

interface Literal {
  readonly file: string;
  readonly line: number;
  readonly text: string;
}

/** Every string a file could print: string literals, template pieces, JSX text. */
function literalsOf(file: string): Literal[] {
  const source = ts.createSourceFile(
    file,
    readFileSync(file, "utf8"),
    ts.ScriptTarget.Latest,
    true,
    file.endsWith(".tsx") ? ts.ScriptKind.TSX : ts.ScriptKind.TS,
  );
  const out: Literal[] = [];
  const push = (node: ts.Node, text: string): void => {
    const trimmed = text.replace(/\s+/g, " ").trim();
    if (trimmed === "") return;
    const { line } = source.getLineAndCharacterOfPosition(
      node.getStart(source),
    );
    out.push({ file, line: line + 1, text: trimmed });
  };
  const walk = (node: ts.Node): void => {
    // Import/export specifiers are module paths, not prose.
    if (ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) return;
    if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node))
      push(node, node.text);
    else if (
      ts.isTemplateHead(node) ||
      ts.isTemplateMiddle(node) ||
      ts.isTemplateTail(node)
    ) {
      push(node, node.text);
    } else if (ts.isJsxText(node)) push(node, node.text);
    ts.forEachChild(node, walk);
  };
  walk(source);
  return out;
}

const wordCount = (s: string): number =>
  s.split(/\s+/).filter((w) => w.length > 0).length;

describe("the Served tab writes no claim sentences of its own", () => {
  it("walks the core files, the tab, the graph and the badge they share", () => {
    expect(FILES.length).toBeGreaterThanOrEqual(5);
    const walked = FILES.map((f) => f.split("/").pop());
    expect(walked).toContain("servedGraphAt.ts");
    expect(walked).toContain("ServedGraph.tsx");
    expect(walked).toContain("ServedBadge.tsx");
    // 0.51.0's new file is walked too — a cursor that grew a sentence of its
    // own would reach every view at once.
    expect(walked).toContain("lensCursor.ts");
    // 0.52.0: the pairing rule for evicted turns. It prints nothing itself,
    // and the walk is what keeps a "last served on…" sentence out of it.
    expect(walked).toContain("evictedTurns.ts");
    // 0.61.0: the Findings band prints the model's own words (a `line`, a
    // `settles`) beside ids and values — the walk is what keeps a lens
    // sentence from joining them.
    expect(walked).toContain("FindingsBand.tsx");
    expect(walked).toContain("findings.ts");
    // 0.62.0: the Reasoning lens quotes the model's words per call — the
    // walk is what keeps a lens sentence from standing beside them.
    expect(walked).toContain("ReasoningLens.tsx");
    expect(walked).toContain("reasoning.ts");
    expect(walked).toContain("reasoningExchange.ts");
    // 0.64.0: the Ontology view prints the author's map — meanings, coverage
    // sentences, relation words — and the walk is what keeps a sentence of
    // the lens's own from standing beside them.
    expect(walked).toContain("OntologyView.tsx");
    expect(walked).toContain("ontology.ts");
    expect(walked).toContain("ontologyLayout.ts");
    // 0.65.0: the Coverage band prints the tool authors' own words — a
    // `what`, a `why`, a `lookedFor` — and the walk is what keeps a sentence
    // of the lens's own from standing beside them.
    expect(walked).toContain("CoverageBand.tsx");
    // 0.66.0: the Proof map prints ids, tool names, standing words, values
    // and keys off the record — and the walk is what keeps a sentence of the
    // lens's own ("the answer rests on…") from standing beside them.
    expect(walked).toContain("ProofMap.tsx");
    expect(walked).toContain("proofMap.ts");
    expect(walked).toContain("proofMapLayout.ts");
    // 0.67.0: the story-marks fold emits the chips the player prints — the
    // model's own words and the record's words — and the walk is what keeps
    // a sentence of the lens's own off the story.
    expect(FILES).toContain(join(SRC, "core/context/storyMarks.ts"));
    // 0.68.0: the In plain words pane prints the library's account — every
    // sentence, chip and heading is the library's — and the walk is what
    // keeps a sentence of the lens's own from standing beside them.
    expect(walked).toContain("PlainWords.tsx");
    expect(walked).toContain("SavedCausePanel.tsx");
    expect(walked).toContain("plainWordsLayout.ts");
    expect(walked).toContain("AnswerReportPrint.tsx");
  });

  it("every LABEL is a label: short, and no claim verb (one mandated note excepted)", () => {
    const offenders = LABEL_ENTRIES.filter(
      ([, value]) =>
        !MANDATED_NOTES.has(value) &&
        (wordCount(value) > 7 || CLAIM_VERB.test(value)),
    );
    expect(offenders).toEqual([]);
  });

  it("every printable literal of two or more words is a label, a library sentence, or the mandated note", () => {
    const offenders: Literal[] = [];
    for (const file of FILES) {
      for (const lit of literalsOf(file)) {
        if (LIBRARY_SENTENCES.has(lit.text)) continue;
        if (LABEL_VALUES.has(lit.text)) continue;
        if (MANDATED_NOTES.has(lit.text)) continue;
        // A one-word token (an identifier, a CSS value, a key, a separator)
        // carries no claim — unless the single word is itself a claim verb.
        if (wordCount(lit.text) < 2 && !CLAIM_VERB.test(lit.text)) continue;
        if (CSS_VALUE.test(lit.text)) continue;
        if (CLASS_LIST.test(lit.text)) continue;
        offenders.push(lit);
      }
    }
    const report = offenders
      .map((o) => `${o.file}:${o.line}  "${o.text}"`)
      .join("\n");
    expect(
      offenders,
      `literals the tab prints that are not labels or library sentences:\n${report}`,
    ).toEqual([]);
  });

  it("the rule is an allowlist: a planted sentence with no blacklisted verb is still caught", () => {
    // The walker's own decision, applied to the sentences that slipped the
    // earlier verb-blacklist form of this test.
    const planted = [
      "Every tool the model saw matches the receipt.",
      "The model received exactly this system prompt.",
      "Nothing hidden from the model",
      "Hashes agree — this request went out unchanged.",
      "verified against the receipt",
    ];
    for (const text of planted) {
      const allowed =
        LIBRARY_SENTENCES.has(text) ||
        LABEL_VALUES.has(text) ||
        MANDATED_NOTES.has(text) ||
        wordCount(text) < 2;
      expect(allowed, `"${text}" would pass`).toBe(false);
    }
  });

  it("the library sentences the tab prints are byte-equal to the constants", () => {
    // A copy of a sentence drifts; the tab must reference the constant. Every
    // gap `why` and UNGAPPED sentence is 6+ words, so a literal in these files
    // that EQUALS one would be a pasted copy.
    for (const file of FILES) {
      for (const lit of literalsOf(file)) {
        expect(
          LIBRARY_SENTENCES.has(lit.text),
          `${file}:${lit.line} pastes a library sentence`,
        ).toBe(false);
      }
    }
  });
});

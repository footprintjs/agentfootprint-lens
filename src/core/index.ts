/**
 * Lens core — the framework-agnostic surface.
 *
 * Consumers using React get this automatically re-exported from
 * `agentfootprint-lens`. Vue / Angular / Recoil / CLI / DOM consumers
 * import here directly and write their own views against the same
 * types — no React dependency leaks into core.
 *
 * The CONSUMER ADAPTER PATTERN:
 *
 *   1. Construct a `LensRecorder` and call `recorder.observe(runner)`.
 *   2. Subscribe to change notifications via `recorder.subscribe(fn)`.
 *      `fn` is called synchronously after every observed event, so your
 *      view re-renders progressively (no polling).
 *   3. Read from selectors (`selectRunTree`, `selectEventLog`,
 *      `selectSummary`) and the headless selectors in `./selectors/`.
 *
 * Examples — see `ChangeNotifier` JSDoc for Vue / Angular / DOM
 * adapter snippets. The React adapter lives in `../react/hooks/`.
 */

export * from "./types.js";
export { createLensRenderStore, type LensRenderStoreOptions } from "./stores/lensRenderStore.js";
export { readTrustBoundaries } from './trustBoundaries/index.js';
export type { TrustBoundariesRead, TrustBoundaryCapture, TrustBoundaryCounters, TrustBoundaryFact, TrustSourcePosition } from './trustBoundaries/index.js';
export {
  projectHonestyTurn,
  type HonestyTurnSelection,
  type HonestyTurn,
  type HonestyTrustLine,
  type HonestyStep,
  type HonestyStepRow,
  type HonestySentence,
} from './honesty/projectHonestyTurn.js';
export { readInvestigation, type InvestigationTrace } from './honesty/readInvestigation.js';
export { readFindingReview, type FindingReviewAttempt, type FindingReviewTrace } from './honesty/readFindingReview.js';
export type { HonestyReasonEvidence, HonestyReasonRow } from './honesty/readReasonRows.js';
export type { HonestyEventAddress } from './honesty/readTurnEvents.js';
export type { HonestyToolActivity } from './honesty/readToolActivity.js';
export { readSourcePosition, resolveSourcePrefix } from './cursor/sourcePrefix.js';
export type { SourcePosition, SourcePrefixState, SourcePrefixResolution } from './cursor/sourcePrefix.js';
export { cursorForTarget } from './cursor/sharedCursor.js';
export type { SourcePrefixTarget, SharedCursorTarget } from './cursor/sharedCursor.js';
export {
  LensRecorder,
  lensRecorder,
  DEFAULT_MAX_EVENTS,
  type LensRecorderOptions,
  type LensDiagnostics,
} from "./LensRecorder.js";
export { ChangeNotifier } from "./ChangeNotifier.js";
// observeRecording — the offline twin of `recorder.observe(runner)`: a frozen
// recording in the runner's place, returning the recorder + chart-runner
// `<Lens>` wants. See ./observeRecording.ts for what a recording is and what a
// replay cannot give back.
export {
  observeRecording,
  type Recording,
  type RecordedSnapshot,
  type ObservedRecording,
} from "./observeRecording.js";
export { buildStepGraphFromSnapshot } from "./buildStepGraphFromSnapshot.js";
export {
  buildSpecTreeFromBoundary,
  type SpecNode,
} from "./buildSpecTreeFromBoundary.js";
export {
  LensSnapshotRecorder,
  lensSnapshotRecorder,
  type LensSnapshotRecorderOptions,
  type LensSnapshotRunnerLike,
} from "./LensSnapshotRecorder.js";
export {
  defaultHumanizer,
  humanizeWith,
  teachingHumanizer,
  type Humanizer,
} from "./humanizer.js";
export * from "./selectors/index.js";
export { buildLLMText, type BuildLLMTextArgs } from "./copyForLLM.js";
// Where a step's sub-flow boundary payloads are: in the base row, or stored
// with their invocation (a saved recording's base part). Build a reader from
// the row's marks and any loaded child payloads, for `buildLLMText` and views.
export {
  isWithheld, payloadNotice, readPayloadMarks, ROW_ONLY_PAYLOADS, stepPayloadReader,
  type InvocationPayloadLoad, type NotLoadedWhy, type PayloadHolder, type PayloadMarks, type PayloadSide,
  type PayloadWant, type RecordedInvocationPayloads, type RecordedPayloadSlot, type StepPayload,
  type StepPayloadReader, type StepPayloadReaderInput,
} from "./subflowPayloads/index.js";
export type { DecodedContextInput, RecordedContextView } from './recordedContext.js';

// Groups — a subflow execution, the unit the GROUPED ruler moves by.
// `groupDisplayName` is THE spelling of a group's name: the WHAT HAPPENED
// boundary rail, the ruler's stop label and the chart's group boundary all read
// it, so one place cannot end up with two names.
// `activeChartGroup` answers the chart's question — which CHART NODE IDS belong
// to the group at this commit — from the recording alone (boundary ranges +
// commit log, both already fetched). Pure; no React.
export {
  groupDisplayName,
  groupDisplayNameForLabel,
  type GroupNameSource,
} from "./group/groupDisplayName.js";
export {
  activeChartGroup,
  chartNodeIdOf,
  type ActiveChartGroupArgs,
  type ChartGroupHighlight,
  type CommitWithStage,
} from "./group/activeChartGroup.js";
// The grouped ruler's BANDS: contiguous ranges over the ONE step axis —
// derived from the positions, never stored, so a band can never be a second
// cursor. `bandChartGroup` resolves the active band to the same
// `ChartGroupHighlight` shape the chart's boundary already draws.
export {
  stepBands,
  bandIndexOf,
  bandChartGroup,
  type StepBand,
} from "./group/stepBands.js";
// SNAP STOPS: which positions on that same one axis a transport's ◀ ▶ may
// land on. Bands GROUP the axis; snaps narrow the unit of MOVEMENT along it —
// the cure for a hosted view whose picture changes at 8 of the host's 73
// stops. Pure queries: no axis of their own, no stored index, and a position
// between two stops resolves to the one at-or-before with `exact: false`, so a
// readout can disclose it instead of rounding down silently.
export {
  snapPositionOf,
  nextSnapStep,
  prevSnapStep,
  type SnapPosition,
} from "./group/snapSteps.js";
// The reserved-segment law (`sf-*` = agentfootprint's own plumbing), as a
// chart-node predicate for eui's neutral `collapseTraceGraph` — the Why
// Lens's default collapse. The lens is the layer allowed to know this.
export {
  isFrameworkChartNode,
  type ChartNodeLike,
} from "./collapser/frameworkNode.js";
export { buildGroups } from "./group/buildGroups.js";
export { groupContainsCommit, type Group } from "./group/Group.js";
// The inverse of the cursor's `describe`: an ADDRESS back to the step that
// holds it. A view that wants to MOVE the one cursor knows a runtimeStageId,
// and the axis at the current drill level may stop somewhere coarser (a whole
// iteration rather than the stage inside it). One rule, one place.
//
// DEPRECATED since 0.51.0 in favour of `resolveNavigation` (below) — it is the
// same ladder with its rungs NAMED, and it refuses honestly instead of
// flattening the refusal to `-1`, which every consumer then re-invented a
// meaning for. Still exported, still behaves byte for byte.
export { stepForRuntimeStageId } from "./group/stepForRuntimeStageId.js";
// The same question keyed by COMMIT INDEX — the unit the lens's two axes
// share. A host holding one cursor across `granularity="step"` (commit axis)
// and `granularity="group"` (milestone axis) carries a position between them
// with this + the target axis from `scrubAxisFor`.
export { stepForCommitIdx } from "./group/stepForCommitIdx.js";
// The same ladder as `stepForRuntimeStageId`, with every rung NAMED and the
// nearest-previous rung handed back as an OFFER rather than taken — the answer
// a host that POINTS at evidence needs ("did I land on it, or just before
// it?"). `<Lens navigatorRef>` is this function plus the cursor channel; this
// is it alone, for a host with nothing mounted.
export {
  resolveNavigation,
  type NavigationResult,
  type NavigationHit,
  type NavigationRefusal,
  type NavigationMatch,
  type NavigationMiss,
} from "./group/resolveNavigation.js";
// ONE ADDRESS, ONE CURSOR (0.51.0) — the shape EVERY view is handed: a
// READING (`at`), the honest address query (`resolve`, the named ladder) and
// the one funnel (`moveTo`). It holds no position of its own, so no view can
// gain one. `<Lens>` hands it to the detail slot, the Served tab and
// `<SkillGraphDebugger>`; `lensCursorFrom` builds it headlessly over any axis.
// See src/core/cursor/README.md for the law and the three cases it names.
export {
  lensCursorFrom,
  type LensCursor,
  type LensCursorReading,
} from "./cursor/lensCursor.js";
// THE COMMIT A STOP FOLDS THROUGH (0.71.0) — one owner. A stop's `commitIdx`
// is where it anchors; the record it HELD is folded through `foldCommitIdx`:
// `-1` at "Run · start" (it shares the first stage's commit but stands before
// it — on a resumed leg, before the paused call's stand-in ran), the stop's
// own commit everywhere else. Every fold at a stop — `contextAt`, the Served
// tab, a host's Time view — passes `foldCursorOf(cursor.at)`.
export { foldCommitIdxOf, foldCursorOf } from "./cursor/foldAt.js";
// ONE ADDRESS, EVERY AXIS (0.55.0) — a host that mounts several lenses holds
// a `CursorAddress` on the record, and each lens derives its own step from it
// (`stepForAddress`: the exact stage, else the stop that contains the commit,
// else none). `cursorForAddress` is the `LensCursor` a lens reads for its
// axis; its `moveTo` hands the landed address back — the one funnel. The
// React owner is `useSharedCursor` (root barrel).
export {
  addressOf,
  cursorForAddress,
  stepForAddress,
  type CursorAddress,
} from "./cursor/sharedCursor.js";
// The scrub axis itself, as a pure function — the same positions `<Lens>`
// scrubs at that granularity, computable with no React and nothing mounted.
// Pair it with `resolveNavigation` / `stepForCommitIdx` to turn an address or
// a commit index into a step from a server, a CLI, or a chat answer.
export { scrubAxisFor, type ScrubAxis } from "./group/scrubAxisFor.js";
// The scrub axes themselves, as pure functions over the recording's data:
// `commitAxisPositions` = one stop per executed stage (the Flow reading);
// `cursorPositionsAtDrill` = the milestone/structural stops (the Why reading).
export {
  commitAxisPositions,
  cursorPositionsAtDrill,
  type CursorPosition,
  type MilestoneClassifier,
} from "./group/cursorPositionsAtDrill.js";
export {
  buildCommitSyncMap,
  type CommitSyncEntry,
} from "./group/buildCommitSyncMap.js";

// TIME TRAVEL THROUGH ONE PORT (0.46.0) — cursor MOVEMENT is Foottrace
// 9.17's `timeTravel()` now, over the Lens's own stops. `lensStopsStrategy`
// is the seam (the Lens's `CursorPosition[]`, wearing the port's `Stop`);
// `openLensCursor` is the interface the UI moves through, so prev / next /
// first / last / jumpTo / clamp / miss are stated once, in the library that
// owns the substrate, instead of re-derived per view. Which stops exist, what
// they are called and how any panel renders are untouched — the positions ARE
// the stops, and `positionAt(step)` hands back the Lens position with
// everything `Stop` has no slot for.
export {
  openLensCursor,
  type LensCursorPort,
  type LensStopMove,
  type LensAddressMove,
  type OpenLensCursorOptions,
} from "./timeTravel/lensCursorPort.js";
// Only the SEAM is public. `lensStop` / `lensStopKind` are how the seam
// projects one position onto a `Stop`; keeping them module-private leaves that
// projection free to change without a major.
export { lensStopsStrategy } from "./timeTravel/lensStops.js";

// Lens v0.1 translator pipeline — Runner → LensGroupOutput (UI-agnostic
// graph of nodes + edges). The L3 React renderer consumes this; Vue / D3
// consumers can swap in their own renderer.
export * from "./translate/index.js";

// structureGraphFromRunner — the build-time chart for the lens. Walks a runner's
// footprintjs build-time spec into an explainable-ui TraceGraph whose node ids ARE
// the real runtime stage ids (so the runtime overlay lights the executed path) and
// whose roles map to hero/plumbing emphasis. This is the SOLE runner→graph path;
// consumers pass the result to `<Lens chart={{ graph, layout, nodeTypes }} />`.
// `structureGraphFromSpec` is the same builder from a serialized
// `buildTimeStructure` directly (no runner) — used by `<Replay>` to rebuild the
// flowchart from an offline `Trace.structure`.
export {
  structureGraphFromRunner,
  structureGraphFromSpec,
} from "./collapser/structureGraphFromRunner.js";
export type { StructureGraphOptions } from "./collapser/structureGraphFromRunner.js";
// explainableShellPropsFromRunner — the ONE typed call a consumer makes to drive
// eui's <ExplainableShell> from an Agent + LensRecorder. Returns the full prop
// bundle (no casts, no `spec`), so the consumer just spreads it and cannot
// mis-wire the data→UI seam. See ./explainableShellProps.ts.
// cursorProvenance — "where did this come from?" for the ONE cursor: the
// canonical Foottrace variable slice (sliceForKey), cursor-anchored, with
// honest missing/reads-warning states. Feeds <WhereFrom>.
export {
  cursorProvenance,
  type CursorProvenance,
  type KeyProvenance,
  type ProvenanceFrame,
} from "./cursorProvenance.js";
export {
  explainableShellPropsFromRunner,
  type ExplainableShellInputs,
} from "./explainableShellProps.js";
// Render adapters — pure mappers from LensGroupOutput to xyflow shape +
// dagre layout orchestrator. The React component layer composes these.
export {
  toReactFlow,
  defaultSize,
  type LensReactFlowNodeData,
  type LensReactFlowEdgeData,
  type ToReactFlowResult,
} from "./render/toReactFlow.js";
export {
  layoutLensGraph,
  type LayoutLensGraphOptions,
  type LayoutLensGraphResult,
} from "./render/layoutLensGraph.js";
// Bug report — the headless half of "Report a bug with this run": what is
// ticked by default, how big that selection is, and the issue body + GitHub
// URL that carry it. The evidence itself is agentfootprint's
// (`describeBugReport` / `exportBugReport`); these render the offer and the
// consent. `<BugReportButton>` composes them; a CLI or Vue shell can too.
export * from "./bugReport/index.js";
// Artifacts (render-by-ref) — the headless half of redeeming claim tickets:
// the ArtifactResolver abstraction (`httpArtifactResolver` over a served
// agent's wire ops, `storeArtifactResolver` over a same-process store), the
// walkers that lift `present` calls out of recordings/transcripts, and the
// placeholder copy an expired ref renders from its speak-time snapshot alone.
// `<ArtifactPane>` composes them; a Vue or CLI shell can too.
export * from "./artifacts/index.js";
// Typed HITL — the headless half of answering a paused run's typed question:
// the era-robust reader for `awaiting.component`, the consent decision
// vocabulary (approve/decline, mirrored by value), the wire-shaped decision
// request body, and the display-only decision sentence ("Interact-to-NL" —
// the words are display; the structured decision is the record).
// `<AwaitingPane>` composes them; a Vue or CLI shell can too.
export * from "./hitl/index.js";

// The Context view's data (0.53.0): the context object at a stop, key by key
// — the fold's keys with the stage that wrote each (from the trace rows),
// what moved since the previous stop, the Served row handed through at the
// stop's epoch, and the event names beside the delta. THE JOIN over the
// three records, writing none of its own. Pure; frozen returns; no React.
// See src/core/context/README.md.
export {
  contextAt,
  projectContext,
  type ContextProjection,
  type ContextAt,
  type ContextAtOptions,
  type ContextKey,
  type ContextServed,
} from "./context/contextAt.js";
export type { ContextValueShape } from "./context/contextValueShapes.js";
export { foldFindings, type FindingsFold } from "./context/findings.js";
export { reasoningAt, type ReasoningAt } from "./context/reasoningAt.js";
export {
  foldReasoning,
  type ReasoningInput,
  type ReasoningFold,
  type ReasoningCard,
  type AnswerCard as ReasoningAnswerCard,
  type CollapsedShape as ReasoningCollapsedShape,
} from "./context/reasoning.js";
export {
  foldExchange,
  type ExchangeFold,
  type ExchangeBeat,
  type CallBeat as ReasoningCallBeat,
  type ResultBeat as ReasoningResultBeat,
  type ServedBeat as ReasoningServedBeat,
  type AnswerBeat as ReasoningAnswerBeat,
  type EmittedCallShape as ReasoningEmittedCallShape,
} from "./context/reasoningExchange.js";

export {
  proofMapAt,
  foldProofMap,
  type ProofMapInput,
  type ProofFold,
  type ProofCall,
  type ProofAnswer,
  type ProofSource,
  type ContingentShape as ProofContingentShape,
  type CarrierShape as ProofCarrierShape,
} from "./context/proofMap.js";
export {
  layoutProofMap,
  GEOMETRY as PROOF_MAP_GEOMETRY,
  type ProofLayout,
  type ProofNodeKind,
  type ProofEdgeKind,
  type PlacedNode as ProofPlacedNode,
  type PlacedEdge as ProofPlacedEdge,
} from "./context/proofMapLayout.js";

export {
  ontologyAt,
  ontologyRecordOf,
  foldOntology,
  type OntologyFold,
  type OntologyRecordShape,
  type TermShape as OntologyTermShape,
  type SourceShape as OntologySourceShape,
  type HeldShape as OntologyHeldShape,
  type RelationShape as OntologyRelationShape,
} from "./context/ontology.js";
export {
  layoutOntology,
  GEOMETRY as ONTOLOGY_GEOMETRY,
  type OntologyLayout,
  type PlacedNode as OntologyPlacedNode,
  type PlacedEdge as OntologyPlacedEdge,
} from "./context/ontologyLayout.js";
export {
  storyMarks,
  LABELS as STORY_MARK_LABELS,
  CLIP as STORY_MARK_CLIP,
  type StoryMark,
  type StoryMarks,
  type StoryTone,
  type StoryRecord,
  type StoryTraceShape,
  type StoryBeatShape,
  type StoryKeyShape,
} from "./context/storyMarks.js";

// The Served tab's data (0.47.0): the ONE cursor resolved to its epoch, the
// rebuilt request checked against the receipt with the library's own hashes,
// what changed since the previous epoch, and the agent's own keys at the stop
// read from the FOLD. Pure; frozen returns; no React. See src/core/served/README.md.
// 0.49.0: `servedGraphAt` projects the SAME row into three bands — held,
// served, withheld — with one edge per piece carrying its badge and its
// entered / left / unchanged state. Pure; frozen; no React.
// 0.52.0: `pairEvictedTurns` / `attentionOmissionStatus` — the receipt's
// attention drops (agentfootprint 9.93.0) paired with the epoch that last
// served each, and what an absent field means; `carriesCacheStrategy` — the
// receipt's own vintage discriminator.
export {
  servedRowAt,
  servedRowForEpoch,
  verify,
  EXCUSING_GAPS,
  sincePrevious,
  foldFactsAt,
  servedGraphAt,
  pairEvictedTurns,
  attentionOmissionStatus,
  carriesCacheStrategy,
  type AttentionOmissionStatus,
  type EvictedTurn,
  FOLD_FACT_KEYS,
  HELD_HONESTY_KEYS,
  HELD_KEYS,
  SERVED_SLOTS,
  type CallNode,
  type FieldCheck,
  type HeldKey,
  type HeldNode,
  type ServedEdge,
  type ServedEdgeKind,
  type ServedEdgeState,
  type ServedGraph,
  type ServedGraphInput,
  type ServedRoleName,
  type ServedSlotName,
  type ServedSourceName,
  type SlotNode,
  type WithheldFrom,
  type WithheldKind,
  type WithheldNode,
  type FoldFactKey,
  type FoldFacts,
  type ReceiptPresence,
  type RowCounts,
  type ServedCursor,
  type ServedFieldStatus,
  type ServedRow,
  type ServedVerification,
  type SincePrevious,
} from "./served/index.js";

// BOOKMARKS (0.48.0) — the READER'S mark, kept beside a recording and never in
// it. Foottrace holds marks on the cursor (`mark` / `marks` / `jumpToMark`)
// and nowhere else; this is the sidecar that seeds them when a recording is
// opened and is written back when the reader changes one. A store never
// throws — an unavailable one is a label on screen. See src/core/bookmarks/README.md.
export {
  bookmarkKey,
  toSidecar,
  fromSidecar,
  bookmarksToMarks,
  localStorageBookmarkStore,
  memoryBookmarkStore,
  noBookmarkStore,
  BOOKMARK_STORAGE_PREFIX,
  type Bookmark,
  type BookmarkSidecar,
  type BookmarkStore,
  type SidecarReading,
} from "./bookmarks/index.js";

// DECLARED TAGS, read side (0.48.0) — the legend (what the chart CAN produce
// from its structure, what the run DID hit from `bundle.tags`) and the tag
// axis: the Lens's own positions over Foottrace's `tagStops`, so a
// picked tag set rides the same port and the same funnel as the default axis.
export {
  tagLegend,
  tagAxisPositions,
  tagStopsFor,
  type TagLegend,
  type TagLegendEntry,
} from "./tags/index.js";
export { snapshotOfRunner, snapshotLogKey } from "./utils/snapshotOfRunner.js";

// The time layer's rows, headless (0.69.0; agentfootprint 9.129.0, time design
// § 10.6): `foldTimeRows` groups the ledger's time and period rows by turn and
// call; `timeAskOf` reads a paused ask's time fields and refusal;
// `datasetTimeAxisOf` asks the library to judge a ticket's time axis (read at
// call time — an older peer still links). Pure; no React. `TIME_LABELS` is
// every string the time views print of their own.
export { LABELS as TIME_LABELS } from './time/labels.js';
// 0.71.0: `sentOf` / `readOf` — each call's window asked → sent → read in the
// record's own words (the row's `asked` IS the sent range on every dispatched
// call but a widened fill; the read is the declared period or `undeclared`).
export {
  foldTimeRows,
  answerOfReading,
  spellMs,
  sentOf,
  readOf,
  type CallSent,
  type CallRead,
  type TimeFold,
  type TimeTurn,
  type TimeCall,
  type PeriodRowShape,
  type DeclaredPeriodShape,
} from './time/timeRows.js';
// 0.70.0 (agentfootprint 9.132.0): the answer's time standing — only the
// time reasons the library's assessment names, each with the calls its
// witnesses resolve to on the ledger. Never a reason of the lens's own.
export {
  timeStandingOf,
  TIME_REASONS,
  type TimeStanding,
  type TimeReason,
  type TimeReasonItem,
  type TimeReasonCall,
} from './time/timeStanding.js';
export { timeAskOf, type TimeAsk, type TimeAskField } from './time/timeAsk.js';
export {
  datasetTimeAxisOf,
  type DatasetTimeAxisView,
  type DatasetTimeAxisShape,
  type AxisValues,
  type AxisCountsShape,
} from './time/timeAxis.js';
export type {
  TimeRangeShape,
  ClockRowShape,
  ClockOnResumeRowShape,
  CallRowShape,
  CallDriftShape,
  CallWindowRowShape,
  PersonWindowShape,
  TimeReadingRowShape,
  TimeCandidateShape,
  ReadingChoiceShape,
  TimeAnswerRowShape,
  TimeDerivedRowShape,
  SourceClockRowShape,
  PeriodDiffersShape,
} from './time/shapes.js';

export { readTimeReplyInput, submitTimeReplyInput } from './timeReply.js';
export type { TimeReplyReader, TimeReplyRequestView, TimeReplyPairView, TimeReplyInput, TimeReplyForm, TimeReplyField, TimeReplyValues, TimeReplySubmission } from './timeReply.js';

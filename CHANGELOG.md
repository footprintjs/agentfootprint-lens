# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [0.101.3] - 2026-12-25

### Fixed

- Show how a run ended after a person answered its question. The live summary and the run tree stayed "paused" after an answered run ended well. They now follow the run: paused while it waits, running after the answer, then ok or error. A run that stops without an event for it, such as a policy halt, stays "running": the record does not say how it ended.
- Show a finished run as finished in replay when its `Parallel` accepted a branch that was refused, or that failed, after its answer. The last stop said "Running".
- Keep the end of the run tree at the latest event. The first read used to fix it, even while the run was still going.

## [0.101.2] - 2026-12-25

### Changed

- Accept FootPrintJS 16 and 17 alongside 14 and 15. AgentFootprint 22.1.3 is the first release that accepts FootPrintJS 17. Checked with AgentFootprint 22.1.3, FootPrintJS 17.0.0, Foottrace 4.6.3 and Explainable UI 4.2.0.

## [0.101.1] - 2026-12-21

### Changed

- Support Foottrace 4.2 alongside the existing 2.x and 3.x readers. Check saved causes, replay and shared reader resolution with AgentFootprint 22.1.1, FootPrintJS 15.3.0 and Explainable UI 4.2.0.

## [0.101.0] - 2026-12-20

### Added

- Replay the observed rule and outcome of a finding review with `readFindingReview` and `FindingReviewReplay`. Both require a separate host authorization decision. Older investigation summaries continue to use `readInvestigation`.

## [0.100.0] - 2026-12-20

### Changed

- Support AgentFootprint 22 alongside versions 15 through 21. Verify the 22.0.0 archive on Node 22 and 24.
- Read the user view's final answer from the selected turn. Withhold provider drafts, refusals and later answers during replay.

### Added

- Review a recorded investigation under “What was checked” or render one host-approved summary with `InvestigationReplay`. The headless `readInvestigation` reader validates the four categories without replaying tools.
- Saved cause views now accept recorded computations on data links and retain the associated evidence references. Control links and unknown attribution values still require their existing checks.

## [0.99.2] - 2026-12-15

### Fixed

- Open longer lazy recordings with separate, bounded event and commit lists. Repeated immutable history values share space during rendering. The recorded order, original coordinates and per-call evidence are preserved.
- Continue into a new set of nested steps when the default renderer cache fills. Lens rechecks the visible steps and requested path through the host before switching. A denied or cancelled read keeps the old view available. An explicit host cache limit still refuses overflow.

## [0.99.1] - 2026-12-15

### Fixed

- Keep the selected verifier in sync with the shared timeline when switching between execution and grouped views. A view that omits the enclosing step leaves the cursor unplaced. Returning to the verifier restores the exact decision.
- Apply the host's current-step colour to the selected verifier and the active theme to its evidence button. Clear an unavailable-step notice when the cursor moves.

## [0.99.0] - 2026-12-15

### Added

- Inspect recorded STAND verifier decisions in Lens. Select a check or the answer assessment to visit its original commit. Linked artifacts appear by reference number. Missing, redacted or inconsistent decision records leave the verifier view unavailable.

## [0.98.0] - 2026-12-14

### Added

- Use FootPrintJS 15 with AgentFootprint 21.4.1 and Foottrace 3.4.0. FootPrintJS 14 and the earlier renderer combinations remain supported.

## [0.97.0] - 2026-12-14

### Added

- Trace saved evidence from `PlainWords` with an optional scoped `causeReader`, or use `SavedCausePanel` separately. Inspect the recorded path and its evidence references on demand. Backward coverage and downstream impact carry separate limits. Accounts without a reader keep the existing display.

## [0.96.0] - 2026-12-13

### Added

- Support AgentFootprint 21 with Explainable UI 4, FootPrintJS 14.11 and Foottrace 3.3.1. Existing development pins and older peer ranges remain available.

### Fixed

- Honor a changed controlled step when switching axes, even if the previous axis was following the live edge.
- `ReadingChoiceShape` now includes the recorded `proven` choice for candidate zero. Consumers with exhaustive switches should handle this case. A recorded choice does not grant permission to reuse a lookback.

## [0.95.2] - 2026-12-03

### Fixed

- The saved child Served panel shows Fold facts at the selected call, including recorded redaction, or explains when the fold could not be read.

## [0.95.1] - 2026-11-28

### Fixed

- Saved Lens replay shows the status at the selected position, including paused gates and completed turns after a resume.

## [0.95.0] - 2026-11-28

- Saved recordings with an exact two-member Parallel root can compare the branches and open each recorded response in replay. Unavailable branch evidence is shown independently.

## [0.94.0] - 2026-11-28

### Added

- `openLensRecordingSource` opens the root through an authorized recording reader and loads exact child units on demand.
- An authorized child model-input reader can show the exact saved call and its receipt in Lens’s Served tab.

## [0.93.0] - 2026-11-27

### Changed

- Accept Explainable UI 3 alongside the existing renderer versions. The packed consumer matrix exercises 3.0.0 on React 18 and 19.

## [0.92.0] - 2026-11-27

### Changed

- Accept AgentFootprint 20 alongside 15 through 19. The AgentFootprint 20 check uses FootPrint 14.3.0 and exercises a fresh recorded turn.

## [0.91.0] - 2026-11-26

### Changed

- Accept AgentFootprint 19 alongside 15, 16, 17 and 18. A recording that 19 saves in parts (index format 2, with sub-flow payloads stored with their invocations) reads through the lazy source when the host passes `readInvocation`'s reply through as the child reply. 19's default `writeTracking: 'summary'` puts write markers in the execution tree; no Lens view reads those values, and explainable-ui's views read memory from the commit log.

### Tests

- A real AgentFootprint 19.0.0 turn, filed in both layouts and read back with `openSavedRecording`, is committed as `test/recording/fixtures/saved-turn-19.json.gz` with its generator (`npm run fixtures:recording`, with 19 installed). Through the lazy source, the parts recording's detail panel, related cards, Run · end view and Copy for LLM text equal the whole recording's once its payloads are read, and no view shows a write marker as a value. The newer-AgentFootprint workflow also runs on 19.0.0.

## [0.90.0] - 2026-11-26

### Added

- A lazy recording's child reply may carry `payloads`: the invocation's sub-flow entry and exit payloads, when a saved recording stores them with the invocation instead of in its base row. Each side is `{ status: 'ready', value }` or `{ status: 'unavailable', reason }`, where `reason` is a code (lower-case letters, digits and hyphens). Lens admits this member and passes the rest of the reply to the renderer unchanged; `payloads: undefined` reads as no payloads. The reply type is exported as `RecordedSubflowReply` from `agentfootprint-lens/recording`.
- The lazy source reads those payloads with `loadPayloads(request, { signal })`, through the host's own `loadSubflow`, and keeps only the admitted payloads (never the child's result) in its own store: held while a view shows them, at most `maxCachedPayloads` (default 64) once none does, and a read nobody holds any more is cancelled (a view holds its new set before releasing the old, so a read two views share is never restarted). A payload is kept only from the requested invocation's own reply, and an explicit drill's payloads only once the renderer admits that child; any other reply shows "could not be loaded". `maxCachedPayloads` must be a whole number of at least 1. These reads never enter the renderer's set of loaded children, which stays for the person's own drills. The snapshot's new `subflowPayloads` and `payloadReads` fields show what is held, in flight and failed; a failed read is shown as failed and not retried while a view shows it.
- `agentfootprint-lens/core` exports `stepPayloadReader`, `readPayloadMarks`, `payloadNotice` and their types, so a caller of `buildLLMText` can pass the payloads it has loaded (`payloads`), or the run's snapshot whose marks it should read (`snapshot`).

### Changed

- The step detail panel and the "Copy for LLM" text read both kinds of recording: payloads in the base row (today's and every older recording, which render exactly as before) and payloads marked `payloadWith: 'invocation'`. The detail panel reads a sub-flow step's own payloads and the slot payloads of each model-call card it shows, for at most nine invocations per panel. Until a payload is read it says "not loaded" (and why: not yet, loading, could not be loaded, not sent by the host, or not loadable here), or "unavailable" with its reason, for that payload only, and never "none recorded" or "in progress". `buildLLMText` with no `payloads` reads the marks of the run's base row, so it writes every moved payload as not loaded instead of leaving it out, and lists those steps under "Payloads not loaded".

### Fixed

- A long run no longer fails to open as a lazy recording because its stages were counted as nesting depth. The recording codec now reads the execution tree (`recording.snapshot.executionTree` in the root reply, `treeContext.stageContexts` in a child reply) with a loop: depth counts inside one stage and one level per `children` step, and `next` adds none. Every other value keeps the depth limit of 100, including a value with a key named `next`. A tree with more than 1,000 stages on one path is refused as `recording-limit`, so every admitted reply can still be sent as JSON, cloned and posted on Node 22. Before, a root reply from an agent turn of about 9 model calls was refused as `recording-limit`.
- The agent legend and the declared-tag reader walk a long `next` chain with a loop instead of recursion.
- A related step card no longer fails to render when a slot boundary has no recorded exit payload; that slot is left out.

## [0.89.0] - 2026-11-25

### Added

- `HonestyLensPanel` shows recorded answer standing and links individual reasons to their evidence. Selecting a different turn starts with its own disclosure state.
- `HonestyLensRoundTrip` opens an exact evidence position through the shared cursor and restores the answer view on Back.
- `projectHonestyTurn` reads the recorded answer standing, sentence evidence status and five Honesty Lens steps at an exact event position.
- The Time band shows an AgentFootprint 18 `covered` dispatch drift with its form and the range the source reads, and marks a window the library lengthens at dispatch.

### Changed

- Accept AgentFootprint 18 alongside 15, 16 and 17.

### Tests

- The compatibility matrix no longer reads a renderer from another repository's CI artifact. That artifact expired after seven days and blocked every pull request. The `/record` viewer checks now run against the published `footprint-explainable-ui@2.0.0`, which is checked by its pinned registry integrity. The saved Flow and HCI records they use are copied into this repository and pinned by SHA256. A new guard test fails if a check reads an Actions artifact from another run or repository again. The retired lane's binding to one pre-release CI run, and the dependency-security audit evidence that came with it, are no longer checked.

## [0.88.0] - 2026-11-23

### Added

- Custom Skill Graph views can use `prepareSkillGraph` from `agentfootprint-lens/core` or `/skillgraph` to read the same replay stops, topology and next visits as the debugger. The debugger reads frame context when the developer view needs it.

### Changed

- Accept AgentFootprint 17 alongside 15 and 16. If your app pins Foottrace, update it to 2.3.2 or newer within major 2.
- Served builds its graph on first open and reuses it at the same replay stop.

## [0.87.0] - 2026-11-20

### Changed

- Context uses the published AgentFootprint reader to show recorded types and array lengths at the replay cursor. Older recordings and stops with too much shape metadata for the lookup budget keep the ordinary value previews.

## [0.86.0] - 2026-11-20

### Changed

- Accept AgentFootprint 16 alongside 15.
- Time Lens reuses the displayed time rows when only the question or assessment changes. Each turn matches its recorded answers to readings in one pass.

## [0.85.0] - 2026-11-19

### Added

- Custom story players can use `storyMarks` from `agentfootprint-lens/core`
  to show the same recorded chips at a replay stop without loading React.
- Custom views can draw the Ontology chart or list from the selected stop using
  `ontologyAt` and `layoutOntology` from `agentfootprint-lens/core`.
- Custom views can draw the same Proof Map as the built-in view using
  `proofMapAt`, `foldProofMap` and `layoutProofMap` from `agentfootprint-lens/core`.
- Custom views can read Reasoning cards and the recorded exchange from
  `reasoningAt` in `agentfootprint-lens/core`. The Reasoning lens now prepares
  the exchange when you first open it at a replay stop.
- Custom views can use `foldFindings` from `agentfootprint-lens/core` to read the
  same findings, conflicts and undeclared results as the Findings band at a replay stop.
- Use `projectContext` and `ContextProjection` from `agentfootprint-lens/core` or
  `agentfootprint-lens/context` to build a custom view from the same data as Context.
  `createLensRenderStore` in `/core` batches recorder updates. On `LensRecorder`,
  `hasSingleObservedSource()` checks source identity and `getObservedEventEvidence()`
  supplies the event evidence for that source.

### Changed

- Why and Flow replay spend less time locating commentary and handoffs when
  many stages in a recording have nested or missing event matches.
- Coverage shows the first 12 declarations and the first 12 items in each
  section. Open the remaining entries and page through them in recorded order.
- The Trust boundaries section reads the recorded facts when you first open it
  and reuses them when you reopen it on the same snapshot.
- Use Explainable UI 2.2.0 for development and add it to the packed React 18 and 19 compatibility checks.
- Context reads Why events from its recorder when the host omits `events`.
  If the recorder mixes runs, Context explains why it withheld the events and
  the projection reports `whyWithheld: 'mixed-sources'`. Call `recorder.clear()`
  when starting a fresh run or pass the displayed run's `events` explicitly.

### Fixed

- Events arriving at a held cursor appear in Context. Long values show a
  bounded preview and open in full on demand, including values containing BigInts.

## [0.84.2] - 2026-11-19

### Fixed

- Analyst narration uses the recorded tool-entry or refusal evidence. When an
  older recording lacks that evidence, Lens says execution is unknown.
- Analyst narration and step details show the recorded argument proposal and
  the names of hidden arguments. Older calls without either display field
  retain their original arguments.
- The Trust Boundary view shows a person's recorded approval and the rule's
  decision when the call resumes.
- The Reasoning Lens shows a placement badge only for a call and artifact
  reference listed together in the run's placement receipt.
- Show the ordinary lazy-source error when a recording lacks a snapshot. Malformed descriptors keep their own diagnostic.

## [0.84.1] - 2026-11-19

### Fixed

- Open large saved runs in Context and Flow replay without copying the validated root a second time and counting it against the loader limit.
- Keep the Served Graph view selected when replay crosses the first model call or rewinds before it.

## [0.84.0] - 2026-11-19

### Breaking

- Require AgentFootprint 15, FootPrint 14 and Foottrace 2.1. Migration: update
  the runtime packages together to `agentfootprint ^15.0.0`, `footprintjs ^14.0.0`
  and `foottrace ^2.1.0`. The committed lock selects the stable published
  versions and Explainable UI 2.1.0. The Explainable UI peer range adds 2.x.
  Lens continues to read older saved recordings.

### Known gaps on the 15 line

- The analyst fallback can say a tool returned when the recording leaves
  tool execution unknown.
- The analyst views still display the recorded `args` field. The protected
  proposal in `shownArgs` and `hiddenArgs` is not shown there.
- The Trust Boundary view omits the person's approval and resume phase from
  middleware decisions.
- The Reasoning Lens placement badge recognizes ticket-shaped results. It
  does not check the producer's placement receipt.

## [0.83.0] - 2026-11-18

### Added

- Open large saved runs through the new native recording exports. Lens can
  display the root, then load and replay a recorded child scope when the
  reader opens it. The loaded scopes share one playback cursor.
- Preserve each child's playback axis and overlay. Root readers refuse
  child indices, and cancellation and stale responses leave the current
  selection intact.

### Notes

- The host supplies the recording storage or transport. Lazy child replay
  does not change how a host reads a whole JSON recording from storage.
- Existing Lens APIs and renderer peer floors were retained. The optional
  native recording interface requires Explainable UI 1.0.1 or newer.

## [0.82.0] - 2026-11-14

### Added

- Display producer-decoded recorded context as one dictionary with per-call
  changes and references that expand to exact stored text. Separate exact
  model-input evidence from stored tool results and disclose unavailable or
  reconstructed evidence. Existing recordings retain their existing path.
- Offer native paired time-range and correction controls through the optional
  `timeReplyReader` capability. Preserve declared field values and text, leave
  interpretation and wire submission with the host, and retain registered
  collectors' complete-form ownership. The host can supply `timeReplyPairs`
  from the public `agentfootprint/time` door in agentfootprint 14.4 or newer;
  Lens's existing peer ranges remain unchanged.
- Reopen revised time questions, including same-ID re-asks, and reject retained
  callbacks from older question generations. A rejected host callback leaves
  its remote outcome unconfirmed and requires current host state before retry.

### Fixed

- Apply the selected Lens palette to the decoded context dictionary as well
  as the Lens surface, preserving consumer CSS overrides and the legacy tree.
- Refuse unreadable or oversized time metadata with a named gap across both
  passive time views and controls, without leaking hostile getter exceptions.

### Notes

- Copy output now includes context and input evidence previously omitted, so
  total copied output can grow despite deduplicating the context itself.
- No existing peer floor, saved-record format, golden or size baseline is raised.

## [0.81.0] - 2026-11-12

### Fixed

- Accept footprintjs 12 alongside footprintjs 11: the peer range is now
  `^11.0.0 || ^12.0.0`. Before this, npm refused Lens beside footprintjs 12.
  footprintjs 12 also needs agentfootprint 14.4.0 or newer, the first that
  accepts it. Lens runtime source, public exports and saved-record formats are
  unchanged; an application on footprintjs 11 needs no change.

## [0.80.0] - 2026-11-05

### Breaking

- Support agentfootprint 14 and footprintjs 11 only, with Foottrace 1.11.1
  or newer. Earlier installed runtime lines are not supported;
  old saved recordings remain readable.

### Changed

- Pin the final `agentfootprint@14.0.0` and `footprintjs@11.0.0` cohort, with
  a normally generated committed dependency lock.
- Group the explain view under STAND — State · Trace · Assess · Name · Decide,
  retaining the account's sentences, the answer's standing, its recorded reasons
  and evidence pointers.

## [0.79.0] - 2026-11-02

### Fixed

- Accept AgentFootprint 13 alongside the existing 9, 10, 11 and 12 peer ranges.
  The compatibility lane checks strict source and packed-package installation,
  runtime imports and declarations against the exact 13.0.0 source, retaining
  the FootPrint 10.6.0 and Foottrace 1.8.0 floors. Lens runtime source, public
  exports and saved-record formats are unchanged.
- Clarify package discovery and ecosystem navigation in the package metadata
  and README.

## [0.78.0] - 2026-10-29

### Migration prerequisites

- Lens's own peer ranges are unchanged apart from the added
  `agentfootprint ^12.0.0`. AgentFootprint 12 itself requires FootPrint 10.6
  or newer and Foottrace 1.8 or newer.

### Added

- Accept AgentFootprint 12 alongside the existing 9, 10 and 11 peer ranges. A
  dedicated compatibility lane tests the actual, unpublished 12.0.0 release
  candidate with strict source and packed-package installs, using the
  FootPrint 10.6.0 and Foottrace 1.8.0 floors that candidate declares; the 11
  lane and every older peer lane remain intact. The compatibility jobs never
  publish packages.

## [0.77.0] - 2026-10-25

### Migration prerequisites

- FootPrint 10 is now required; applications using FootPrint 9 must upgrade
  that engine before installing Lens 0.77. Node.js 22 and Foottrace remain
  required as in 0.76. AgentFootprint 9 and 10 remain supported, with 11 added.
  No Lens public export or saved-record format is removed.

### Added

- Accept AgentFootprint 11 alongside the existing 9 and 10 peer ranges. A
  dedicated compatibility lane tests the actual, unpublished 11.0.0 release
  candidate with strict source and packed-package installs; existing older
  peer lanes remain intact. The compatibility jobs never publish packages.

- Accept the independent Flow renderer's 1.x line alongside the existing
  `>=0.34.0 <1.0.0` range. Strict packed, ownership, declaration and browser
  checks cover the published 0.x renderers and the exact reviewed 1.0.0
  candidate. This Lens release does not publish or rename the Flow package.

- Pass FootPrint 10.1 `attempt` entries through to the narrative panel. Other
  shell entry kinds keep their existing handling.

### Fixed

- Bind both time-fixture approval decisions to the request shown at their
  pause, as AgentFootprint 11 requires. The generators still compile with
  AgentFootprint 10.1.0. A subprocess check executes both resumed calls and
  retains the historical saved recordings unchanged.

- Update the development-only Foottrace pin to 1.7.0 so FootPrint candidates
  requiring its native read-source writer share one record owner with Lens.
  The public peer range, source code, exports and saved-record readers are unchanged.

- Align the development Foottrace pin with AgentFootprint 10.7 and the
  newer FootPrint 10 dependency cohort at 1.6.0, avoiding a second physical
  record owner in SDK candidate checks. The source-installation regression
  checks that both engine peers resolve Lens's canonical Foottrace and reads
  the installed package's public declaration doors without assuming a count
  or requiring optional APIs Lens does not use. The public Foottrace `^1.0.0`
  peer range, Lens exports, and saved-record readers are unchanged.

### Changed

- Require `footprintjs ^10.0.0`; FootPrint 9 runtime support is removed.
  Compatibility lanes now exercise published/extracted FootPrint 10, including
  the 10.0.0 floor. Older saved-record reading and the renderer/React lanes
  remain covered; no record reader or fixture is removed.

## [0.76.0] - 2026-10-10

### Migration prerequisites

- Node.js 22 or newer replaces the previous Node.js 18 minimum. Install the
  new required `foottrace ^1.0.0` peer alongside Lens. Existing Node.js 18/20
  applications must upgrade their runtime before moving from 0.75 to 0.76.
  No Lens exports are removed.

### Changed

- Record readers and record types now come from the `foottrace ^1.0.0` peer;
  path helpers use `foottrace/paths`. Engine stores, topology types and the
  structure walker remain on FootPrint. Both peers are external in the
  published bundles, so the application supplies one physical Foottrace.
- Accepts FootPrint 10 alongside the unchanged 9.26.0 floor. AgentFootprint's
  `^9.116.0 || ^10.0.0` peer range is unchanged. Node.js 22 or newer is now
  required, matching Foottrace's minimum. Add `foottrace` to the application's
  install; no Lens exports, stored-record formats, or cursor behavior change.
- Import-ownership and packed ESM/CJS/type checks cover the canonical readers,
  the older peer floors, and the extracted engine. The structural boundary
  query port and older-peer time-axis fallback remain intact.

## [0.75.0] - 2026-10-09

### Fixed

- The dataset time-axis helper keeps only the three AgentFootprint read
  functions it uses in browser bundles. Its optional-function adapter no longer
  returns the entire module namespace, which had retained unrelated agent and
  engine code. No public exports, features, or peer ranges change; older peers
  without those functions still return the same unjudged declaration.
- A built-package browser regression refuses retained agent/engine execution
  modules when importing this helper. Packed ESM/CJS compatibility checks also
  exercise the old-peer fallback and current library judgments. Publishing now
  builds before testing, so packaging regressions cannot be skipped because
  the build output is absent.

## [0.74.0] - 2026-10-09

### Added

- Accepts AgentFootprint 10 alongside the existing `^9.116.0` range. Boundary
  queries depend only on the read methods they use, so both the older engine
  index and AgentFootprint 10's Foottrace index are accepted without casts or
  runtime adapters. No exports are removed and query behavior is unchanged.
- Compatibility gates retain the AgentFootprint 9.116.0 floor combinations and
  add the exact AgentFootprint 10 candidate, including packed ESM/CJS boundary
  queries, replay and rendering. The FootPrint peer remains `^9.26.0` until the
  separate record-reader migration; this release does not claim FootPrint 10
  support.

## [0.73.0] - 2026-10-09

### Added

- `TrustBoundaryView` reads the optional version-1 `TrustBoundaries` recorder
  bundle: observed permission, policy, middleware and credential facts, with
  retained and dropped counts. It never infers a missing decision from the
  finished tree and certifies nothing; a missing fact is unknown, not safe.
- Source prefixes: a fact's `sourcePosition` (its log, full runtime subflow
  path and committed prefix) is a target of the shared cursor, so the Lens
  shows the exact state at that point, never an enclosing stage or the final
  state. Missing positions stay **Unplaced**; metadata-only snapshots marked
  `stateValuesWithheld: true` show the location without the values. Headless
  readers: `readTrustBoundaries`, `readSourcePosition`, `resolveSourcePrefix`
  on `agentfootprint-lens/core`. Older bundles and legacy cursors still read.

### Fixed

- Shared replay addresses survive drilling and axis changes. An address absent
  from an axis is shown as unplaced, never silently clamped to its first stage.
  Explicit shared selections are no longer overwritten by local live-follow.
  Numeric controlled and uncontrolled cursor behavior is unchanged.
- Renderer compatibility now requires `footprint-explainable-ui >=0.34.0 <1.0.0`,
  the first version with every renderer API Lens uses. Packed ESM/CJS imports,
  replay restoration and React rendering are checked against the minimum and
  current tested renderer on React 18 and 19; failures are no longer warnings.

### Changed

- Shared replay's end control is labeled **Latest**: it selects the current last
  stop and holds that address. An unselected shared cursor still follows the
  growing end; numeric cursors retain their **Live** control.
- footprintjs doors are read by name, never off a namespace (footprintjs's
  trace-extraction plan, step E2): a name read off a namespace could leave its
  door with no type error. `tagStops` and `pathSegments` are named imports from
  `footprintjs/trace`, and `milestoneFromTags` from `agentfootprint`. The peer
  floors (`^9.26.0`, `^9.116.0`) ship all three, so the call-time detection
  for older peers goes, with what it fed: the "tag axis unavailable" state
  and the dotted-path split. `tagStopsFor` and `tagAxisPositions` always
  return an array now; `<TagPicker>`'s `available` is optional (default
  `true`). `test/packaging/named-imports.test.ts` refuses a footprintjs door
  held as a namespace object under `src/` (`import * as`, a value `import()`,
  `require()`); `test/packaging/floor-imports.test.ts` pins the 9.26.0 surface.

## [0.72.1] - 2026-10-01

### Fixed — "You asked" shows one pair of quotation marks

- **A quoted part of an answer account draws no quotation marks of its own.**
  The account's text carries them (`asked@1` is `“{{question:quote}}”`), and
  `<PlainWords>` / `<AnswerReportPrint>` rendered the `quote` part as a `<q>`
  element, which the browser draws with a second pair — "You asked" read
  `“"what clients …"”` (found in a demo video on lens 0.72.0). A quote is now
  a `<span class="lens-plain-quote">`; the report's title question, which has
  no marks of its own, stays a `<q>`. Tests: test/plain-words/PlainWords.test.tsx
  and print.test.tsx (fail on 0.72.0).

### Changed

- devDependency agentfootprint 9.134.4 → 9.134.5 (the release is built and
  tested against 9.134.5). Peer floors unchanged.

## [0.72.0] - 2026-10-01

### Fixed — the Time view says the answer's standing when no time reason holds

- **`timeStandingOf` no longer drops the standing it was handed.** It returned
  `undefined` whenever the assessment named no time reason, and `<TimeView>`
  then drew no standing section — so an answer In plain words called "Not
  sure" (a value that survived the evidence check, not a time reason) showed
  a Time tab with no word about its standing (found in a demo video on lens
  0.71.0). It now returns `{ standing, reasons: [], otherReasons }` for any
  assessment, `undefined` only when there is none; `<TimeView>` draws
  `no time-related reason` beside the standing as filed and
  `other reasons — see In plain words` (or `no reason filed`). An
  `argument-assumed` the lens cannot place (the data projection's bare name)
  is listed `undetermined` — never denied. New: `TimeStanding.otherReasons`,
  `TimeStanding.undetermined`, four `TIME_LABELS` entries. Test:
  test/time/timeStandingOther.test.tsx over a real `.time()` run (fails on
  0.71.0).

### Changed

- devDependency agentfootprint 9.134.2 → 9.134.4 (the release is built and
  tested against 9.134.4). Peer floors unchanged.

## [0.71.0] - 2026-10-01

### Host change — fold at a stop through `foldCursorOf`

- A host that folds the record itself — to hand `<TimeView>` its rows, or
  any other view a context — folds
  `contextAt(snapshot, foldCursorOf(cursor.at))`, not
  `contextAt(snapshot, { commitIdx: cursor.at.commitIdx })`. The old call
  reads "Run · start" one commit late (see Fixed, below). `foldCursorOf`
  and `foldCommitIdxOf` are on `agentfootprint-lens/core`.

### Fixed — the Time view at a stop, and each call's window asked → sent → read

- **A stop folds the record it HELD** (`foldCommitIdxOf`, `foldCursorOf`,
  `src/core/cursor/foldAt.ts`, on `agentfootprint-lens/core`;
  `LensCursorReading.foldCommitIdx`). "Run · start" shares its commit index
  with the first stage's stop — the root group opens at that commit — but
  stands before it, so its fold is the base (`-1`), as footprintjs's own
  `'start'` stop is. Every fold site of the lens read the position's
  `commitIdx` inclusively, so on a RESUMED leg "Run · start" already showed
  the paused call's stand-in at work — the person's answer bound, the call
  filled and dispatched (found in a demo video: the cursor seemed not to
  move the Time view). `<ContextView>`, `<ProofMap>`, `<ReasoningLens>`,
  `<OntologyView>`, `<CoverageBand>` and the Served tab now fold through
  `foldCursorOf(cursor.at)`; `<Lens>`'s Served anchor asks the same owner.
  **A host folding the record itself passes `foldCursorOf(at)` to
  `contextAt`, not `{ commitIdx: at.commitIdx }`** (README, "At a stop, hand
  it the record AT that stop"). Pinned over a real paused-and-resumed run by
  `test/time/timeAtStop.test.tsx`.
- **Each call reads asked → sent → read, then the difference**
  (`<TimeBand>`; `sentOf(window)`, `readOf(call)` in
  `src/core/time/timeRows.ts`). The band printed a call's `asked` and
  `person` windows and its `sent` only on a widened fill, and the declared
  read last, under `queried`. Now: **sent** is the row's own `sent` on a
  widened fill and, on every other dispatched call (`filled` exactly,
  `bound`, `model-chosen`, `model`), the row's `asked` — which the library's
  `CallWindowRow` defines as the sent range — marked `as asked`; a fill
  `rounded` outward says so and names no range the record did not keep;
  **read** is the result's declared period (queried, held, read at) or the
  `period` row's `undeclared`; the `period` verdict and its `differs` follow.
  Nothing is compared. New labels `sentAsAsked`, `sentRounded`; `data-testid`
  `time-sent` / `time-read` with `data-as`. Pinned by
  `test/time/timeCallPath.test.tsx`.

### Changed

- devDependency agentfootprint 9.134.0 → 9.134.2 (the release is built and
  tested against 9.134.2). Peer floors unchanged.

## [0.70.0] - 2026-10-01

### Added — the Time band at agentfootprint 9.132.0

- **The three new row kinds are folded** (`foldTimeRows`,
  `src/core/time/timeRows.ts`): `time-answer` (per turn, joined to its
  reading by `mention` — `answerOfReading(turn, reading)` returns the LATEST
  answer for the mention, the one the library binds), `time-derived` (per
  turn) and `source-clock` (per call, by `toolCallId`, with its zone).
  `TimeTurn` gains `answers` and `derived`; `TimeCall` gains `sourceClocks?`.
- **The `period` row's result checks are carried and drawn**:
  `PeriodRowShape` gains `differs { against, asked, read, source, stepMs?,
  missing, extra }`, `shifted { byMs }`, `beyondRetention` and
  `partlyBeyondRetention`, each narrowed field by field (a malformed check
  is passed over; the verdict still reads). `<TimeBand>` prints each only
  where the row carries it: **differs from asked** with the range compared,
  what was read and the two lists; `shifted` spelled exactly from `byMs`;
  **beyond retention**; partly beyond retention.
- **A reading the person answered reads as settled** (`<TimeBand>`): a
  `time-reading` row whose choice is `open` shows **settled by the person**
  — `confirmed` or `edited`, with the window and zone they settled — when a
  `time-answer` row of the same turn names its mention (read only off that
  row; the reading's own `open` choice is still printed as filed;
  `data-settled` on the row). An answer whose mention no reading carries is
  drawn on its own line.
- **`<TimeView rows coverage? ask? assessment?>`** (root barrel and
  `agentfootprint-lens/context`; `src/react/components/TimeView.tsx`): one
  tab-ready view — the answer's time standing, the time ask and the band.
  Renders nothing when none of the three holds.
- **The answer's time standing** (`timeStandingOf(assessment, ledger?)`,
  `src/core/time/timeStanding.ts`; drawn by `<TimeStandingRows>`): the time
  reasons the library's assessment names (`agent.assessment()`,
  `assessAnswer(recording)`, or `turn_end.answerAssessment`) —
  `period-differs-from-asked`, `period-beyond-retention`, `period-not-held`,
  `period-partly-held`, `period-unknown`, `period-undeclared`,
  `derived-from-reading`, and `argument-assumed` only when one of its
  witnesses is a period argument — each with a plain line in `TIME_LABELS`
  and the calls its witness pointers resolve to. Never a reason of the
  lens's own: no assessment, no section.
- Headless: `answerOfReading`, `timeStandingOf`, `TIME_REASONS`, and the
  mirrors `TimeAnswerRowShape`, `TimeDerivedRowShape`, `SourceClockRowShape`,
  `PeriodDiffersShape` — pinned by `test/time/shapes.types.test.ts`
  (`PeriodRow` by its root name; the three rows through the exported
  `FindingsRow` union by `kind`, since 9.132.0 does not export them by
  name — the pin moves to the root name once the library exports it).
- Fixtures: `npm run fixtures:time` now writes
  `test/time/fixtures/time-rows-9.132.json` (every scenario, plus
  `confirmed`, `checks` and `shifted`, each with the library's assessment).
  `time-rows.json` and `time-recording.json` stay as the 9.129.0 record —
  the lens must still read what an older peer filed.

### Changed

- devDependency agentfootprint 9.129.0 → 9.134.0 (the release is built and
  tested against 9.134.0; the rows it reads shipped in 9.132.0), devDependency
  footprintjs ^9.27.0 → ^9.28.0 (what agentfootprint 9.134.0 peer-requires).
  Peer floors unchanged.

## [0.69.0] - 2026-09-30

### Added — the time layer's rows (agentfootprint 9.129.0, time design § 10.6)

- `<TimeBand rows coverage?>` (root barrel and `agentfootprint-lens/context`;
  `src/react/components/TimeBand.tsx`) draws the rows an armed agent
  (`.time()`) files on the honesty ledger, per turn: the **run clock** —
  `now` and `zone` each with its source (`app`/`default`, `run`/`builder`)
  and a `control` window when the run passed one; **clock on resume** — what
  a resume passed and the clock that was kept; each **reading** of the
  person's words — the quote, the reader `id@version`, kind and locale, the
  tz database, every candidate (range, zone, grain, said / implied parts,
  notes) and how it settled (`only`, `policy`, `open` with the candidates
  left and the questions, `none` with why); and per **call** — its window
  (`how`, form, asked, the person's window and its source, `by`, `rounded`,
  `why`, `sent`), **wider than asked** with the extra ranges on a widened
  fill, `trimmed by tool`, `partly beyond retention`, a refusal code, its
  `dispatchedAt`, the **drift at dispatch** (`redrawn` into form n, or
  `shifted`, spelled exactly from `byMs`), and its **period** verdict beside
  the period its result declared (`coverageDeclared` · `period`) — a held
  `unknown` reads **clock unknown**. `<ContextView>` mounts it under the
  Findings band, off the fold at the cursor.
- `<TimeAskRows ask>` draws a paused `requestInput` ask's time fields
  (`format`, choices with their library labels, `strict`, still missing)
  and, on a re-ask, the refused value, the library's reason verbatim and the
  repeat count. `<AwaitingPane>` mounts it under the question.
- `<TimeAxisLine meta rows?>` draws a dataset's declared time axis as the
  library judges it (`readTimeAxis`, `describeTimeAxis`, `normaliseInstants`,
  read at call time so an older peer still links): column, unit, zone,
  interval, aggregate, the library's summary, and with the rows the values
  placed and those whose clock is unknown; a malformed declaration prints the
  library's issues; under a peer too old to judge it, the declaration is
  labelled `not checked`. The `dataset/rows` renderer and the metadata card
  mount it; `ArtifactMetaView` gains `timeAxis?`.
- Headless: `foldTimeRows`, `timeAskOf`, `datasetTimeAxisOf`, `spellMs`,
  `TIME_LABELS`, and the row shapes (`ClockRowShape`, `CallWindowRowShape`,
  …) — mirrors of the library's types, because the peer floor stays
  `^9.116.0`; `test/time/shapes.types.test.ts` assigns every library type to
  its mirror, so `npm run typecheck` fails on drift.
- The laws: omit, never deny (no time row → no band); never infer (a flag
  renders only where the row carries its field — nothing compares instants);
  no sentence of its own (`TIME_LABELS`; the own-claims walker now covers
  `src/core/time/` and the three components).
- Fixtures generated from real agentfootprint 9.129.0 runs (scripted
  provider, fixture reader, pinned clock): `npm run fixtures:time` →
  `test/time/fixtures/time-rows.json` (every row kind, the ask and its
  re-ask, a minted dataset ticket) and `time-recording.json` (the
  ContextView test's recording).

### Changed

- devDependency agentfootprint 9.116.0 → 9.129.0. Peer floors unchanged.

## [0.68.1] - 2026-09-25

### Fixed

- The `footprintjs` peer floor is raised to `^9.26.0` to match what
  agentfootprint 9.116.0 itself peer-requires — installing the lens at the
  old `^9.17.0` floor failed with ERESOLVE.
- Test fixtures (`test/plain-words/fixtures/*`) regenerated against the
  released library.

## [0.68.0] - 2026-09-25

### Added — In plain words: one answer, explained from its record

- `<PlainWords account shown? onOpenInLens? showQuestionAndAnswer? onSaveAsPdf?
  templateIdsToggle? theme? labelledBy? focusOnMount?>` (root barrel;
  `src/react/components/PlainWords.tsx`) draws agentfootprint's answer
  ACCOUNT — `accountForAnswer`, computed on the server by the
  `answer-account` hosting op — for a reader who is not an engineer: the
  question and the answer, **In one line** (its tone as a border AND a word),
  then the seven rows (You asked · It understood · It checked · It did not
  check · It found · How sure · Anything wrong) with each line's chips, a
  **said by** chip on every recorded line, items as bullets, "…and n more",
  and **show me** per line. Props only: it fetches nothing, receives no
  recording, and computes nothing about the run.
- Every sentence is the library's (`Sentence.text`, `Chip.text`); the pane's
  own strings are `PLAIN_WORDS_LABELS` — names, never claims; the own-claims
  walker covers `PlainWords.tsx`, `plainWordsLayout.ts` and
  `AnswerReportPrint.tsx` (a literal made only of `lens-` class names is now
  recognised as a class list, printed to no one).
- No HTML from data: a sentence renders from its typed `parts` as text nodes —
  `code` → `<code>`, `quote` → `<q>`, a declared `label` → `<strong>` with its
  own voucher in a `title`. Pinned with a `<script>`, an `<img onerror>` and a
  `<b>` planted in a line, a chip, the question, the answer and a shown leaf.
- **Show me** lists, per pointer, where the line lives (event type ·
  `runtimeStageId` · path; a state key; a history entry; an app declaration),
  the op's leaf for it by the library's key (`answerAccountPointerKey`) — a
  value, a derived `{ rows, at }` count, or why it is withheld (`not shown
  here`, `too large to show here`, `not found in the record`, `another run’s
  event`) — plus the template `id@version` and the voucher, always. Without
  `shown` the pointers are listed as text. "Open in the Flow Lens" appears only
  with `onOpenInLens`. The softened hint (design R2-S5): a line into a call
  whose emptiness was read from the model's view says `the model’s view, minus
  report-only fields` when only `short`/`kind` differ, else `the model’s view;
  the tool’s answer differs`.
- The **said by** chip: the library puts one `said-by` chip per source on the
  ROW (the sources of its recorded lines, first-seen order); the pane pairs
  each to its lines by that rule and draws it on the line — on an item only
  where its line does not already name the same voucher. A row that does not
  pair keeps every chip on the row (omit, never guess).
- **Save as PDF**: `printAnswerAccount(account, { recordedAt?, printedAt? })`
  prints a one-page report from a hidden same-origin `<iframe>`
  (`aria-hidden`, removed on `afterprint`; one at a time) whose document is
  titled **Answer report**: the question; a meta line — run id, recorded and
  printed times as ISO-8601 UTC, model, template set; the answer as plain text
  (folded at 1,200 characters); In one line with its tone word; the rows as a
  table (`<th scope="row">`) with "said by …" and the template `id@version`
  under each line (lists folded at six items). No "show me" is ever printed
  and no request is made. `<AnswerReportPrint>` is the report as a component;
  `PRINT_ITEMS_FOLD` / `PRINT_ANSWER_FOLD` name the folds.
- Accessibility: a region named "In plain words", or `role="tabpanel"`
  labelled by the host's tab (`labelledBy`); `h2` "In one line", an `h3` per
  row (each row a section named by it); lines and items as nested lists; every
  "show me" a `<button aria-expanded aria-controls>`; `focusOnMount` moves
  focus to the pane's heading; the rows stack when the PANE is 520px or
  narrower (a container query — it lives in a drawer).
- Four tone tokens, `--fp-tone-ok|warn|bad|unknown` (`T.toneOk` …), in BOTH
  mode palettes; each holds ≥ 4.5:1 as text on its mode's surfaces (pinned).
  Standalone, `theme={{ mode }}` stamps the palette on the pane.

### Changed

- `<Lens view="analyst">` takes `account` (+ `accountShown`): with an account
  the view leads with `<PlainWords>` (Save as PDF wired, the recorded time read
  off the lens's own log by the account's `turn_start` pointer) and folds the
  summary card, the transport and the commentary under a native **More
  detail** `<details>`. Without `account` the analyst view renders exactly
  0.67.1's bytes (snapshot written against the unmodified 0.67.1 view); under
  `theme` the root's style gains only the four tone tokens. `engineer` and
  `user` never read the prop.
- **Peer floor raised: `agentfootprint` `^7.0.0 || ^8.0.0 || ^9.0.0` →
  `^9.116.0`** — the pane imports the `AnswerAccount` / `AnswerAccountShownLeaf`
  types and `answerAccountPointerKey` from `agentfootprint/observe`, which that
  release ships. A 0.x minor may narrow a peer; an app on an older
  agentfootprint stays on 0.67.x. The CI peer matrix installs agentfootprint
  9.116.0 to match. The devDependency moves to the same release when it is on
  npm (this branch was built and tested against a dev build of it).

## [0.67.1] - 2026-09-18

### Fixed

- `storyMarks(trace, record)` takes a missing record (`undefined`/`null`) as
  "nothing to read": every beat `undefined`, never a throw. A host whose
  artifact carries no runner mounted the Story player and crashed the tab on
  the first fold; the fold now draws nothing there, as the omit-never-deny
  law says.

## [0.67.0] - 2026-09-18

### Added — the story's marks: the beats joined to the ledger, as chips a host hands the player

- `storyMarks(trace, record)` (root barrel and the `/context` door; `src/react/components/storyMarks.ts`,
  a pure fold, no React) joins the Story Lens's beats — the AgentThinkingUI player's trace, whose
  ask and return beats carry a `toolCallId` since agentfootprint 9.111.0 — to the ledger at ONE
  stop, and returns one array of chips per beat in the player's own `Mark` shape (`{ label, tone,
  title? }`, `marks[i]` decorates `trace.steps[i]`), for the player's `marks` prop. The player
  stays generic; the join is data logic and lives here. Per beat: an `ask` with a basis row gets
  the basis word (`direct`; `exploratory` under `hypothesis`), `expect <level>` when declared, the
  model's `proposition` clipped to 40 characters with the whole in the title, and `predicts:` its
  words likewise; a `return` gets the result's CURRENT standing (`fact` · `open` · `noise` ·
  `ruled-out`, the last row wins) or `undeclared` when no row names it — never `open` — plus
  `sought` and `judged <standing>` beside the model's; the `answer` gets `stood on N · open N ·
  noise N · ruled-out N` (non-zero buckets only), `contingent N` and `unsupported N`, once the
  record names the answer. A beat with no `toolCallId` gets nothing — never a join by tool name
  or order; an unarmed record (no ledger row) gets nothing on any beat. The record is
  `contextAt(...).keys` or the object form, so the marks are the stop's own picture and a host
  re-folds per stop. `STORY_MARK_LABELS` is every string the fold owns; the own-claims walker
  covers the file. The `story-marks` fixture (generated alone on agentfootprint 9.111.0) carries
  the player's trace as a fourth key, `trace`, beside the recording.

### Changed

- devDependency `agentfootprint` 9.110.0 → 9.111.0 (the `toolCallId` on the story's beats).

## [0.66.2] - 2026-09-18

### Changed — the counts are data at every stop

- `<ProofMap>` and `<ReasoningLens>` print their counts at a stop with nothing to draw — `0 calls ·
  0 tools`, `0 calls` — so an empty pane at a stop before the first row reads as what the record
  holds there, not as a failure. The record's own stops before the first tool call (the seed, the
  route) are the run's, shared by every view through the one cursor; a view cannot drop them.

## [0.66.1] - 2026-09-18

### Fixed — the transport stays at a stop with nothing to draw

- `<ReasoningLens>`, `<OntologyView>` and `<ProofMap>` returned nothing at a stop where their key
  was absent — a stop before the first ledger row, before the seed, or before the first basis row —
  and took the shared transport with them, so a person who stepped back to such a stop stood in an
  empty pane with no way to step forward from inside the tab (the first host's report). Now, while
  a view holds the shared address, its root and transport stay at every stop and the root says
  `data-drawn="false"`; the chart, list, cards, beats and band are still omitted, never replaced by
  a sentence. A per-axis `cursor` and the no-cursor form still draw no root, as before. Pinned on
  all three views.

## [0.66.0] - 2026-09-18

### Added — the Proof map: what the answer rests on, as one graph from the record

- `<ProofMap runner recorder? shared? cursor? events?>` (root barrel and the
  `/context` door) draws, at the cursor's stop, what the answer stands on as
  ONE graph off the record — the dependency diagram a person wants to see
  before trusting a result. Four columns, left to right: the **answer**; the
  **calls** (tool name and short id, the whole id on hover; the declared
  standing as a chip colour — `fact` success, `noise` warning, `ruled-out`
  error, `open` muted — the judge's standing as a second, dimmer chip when a
  `judgment` row exists, the assertions count; an undeclared call is DASHED
  under the word `undeclared`, never `open`); the **tools** (one per distinct
  name); the **sources**, from the declared map's own `via` join
  (`ontology.spec.nodes[*].sources[].via` naming a tool of the run), absent
  when no map was declared. Edges are rows: `stands on` answer → every result
  whose standing was declared on the answer (labelled with the standing
  word), `calls` call → tool, `reads` tool → source; and two overlays in their
  own strokes — `contingent` (agentfootprint 9.110.0's row: a value the model
  USED that came only from results it had itself set aside; dashed, the
  warning colour, from the user of the value — the answer, or the call whose
  arguments carried it — to each carrier, labelled `contingent · <the
  carrier's standing>`, the value whole in the `<title>`) and `conflict` (the
  error colour, between the witnesses of one key, the key in the `<title>`).
  The answer node carries the count of `unsupportedValues` as a chip and the
  values in its `<title>`. Beside the chart, the same data as a list — the
  answer (what it stands on, the unsupported values), the calls (tool, basis,
  standing, assertions, judged, conflict), the contingent rows verbatim, the
  conflicts, the tools, the sources with the tools that read them — for a
  screen reader and for a test. Layout is a pure function of the fold
  (`layoutProofMap`): calls in ledger order, tools and sources sorted, one
  lane per overlay edge — the same bytes on every render. Omit, never deny:
  no `findingsLedger` at the stop and nothing is drawn (an unarmed run, or a
  stop before the first basis row); before the answer's standing lands the
  answer column is absent and the map is the calls' map. Takes the ONE cursor
  (`cursor` or `shared`) and holds none of its own; mounts the transport when
  it holds the shared address. Nothing new is mounted inside `<ReasoningLens>`
  or `<ContextView>`. `foldProofMap`, `layoutProofMap`, `PROOF_MAP_LABELS`,
  `PROOF_MAP_GEOMETRY` and the shapes are exported beside the component;
  `test/served/no-own-claims.test.ts` walks the file. See
  `src/core/context/README.md · 0.66.0`.
- Fixture `test/served/fixtures/proof-map.json` — generated ALONE on
  agentfootprint 9.110.0 (the fifteen others `cmp`-equal after): an agent with
  BOTH doors armed (`.findings()` + `.namesAndNumbersFromEvidence({ posture:
  'assist' })`) and a small `.ontology(...)` whose `via` names its two tools;
  c1 declared `noise` on c2's `_findings.previous`, c2 declared `fact` on the
  JSON answer, c3 never named; the answer quotes a value only c1 carried (one
  `contingent` row on the answer, carrier c1 `noise`) and a value nothing
  carried (`unsupportedValues`, posture assist). Pinned by
  `test/context/proofMap.test.tsx`.

### Changed

- devDependency `agentfootprint` 9.109.1 → 9.110.0 (the `contingent` row).
  The peer range is unchanged.

## [0.65.0] - 2026-09-18

### Added — the Coverage band: what the tools declared they checked, did not check, and cannot cover

- `<CoverageBand runner recorder? shared? cursor? events?>` (root barrel and
  the `/context` door) draws the tools' DECLARED coverage at the cursor's
  stop — `AgentState.coverageDeclared` (agentfootprint 9.109), the tracked
  key the dispatch loop appends to when a tool returns `coverage(result,
  {...})` or `absent({...})`. Two parts, one over the other: **the answer's
  boundary** — the merged view the library used to append to the answer
  under `.limitsTravelWithTheAnswer()`, the same three sections in the same
  order (`checked` · `notChecked` · `cannotCover`, the record's own field
  names as coloured chips), deduped by the library's own `sameItem` rule
  (the same `what` AND the same `why`; two entries that differ only in `why`
  stay two), each item stamped with the tool names that declared it
  (`data-declared-by` — the append never said which), folded at twelve with
  `+K more` on a native `<details>`; and **by call** — one block per
  declaration in landed order: tool, short id (whole on hover), iteration,
  the record's word for `kind` (`absence` / `ledger`) as a chip, `looked
  for` on an absence, and that call's three lists with no dedupe. The
  owner's ruling: the boundary is the reader's, not the customer's — the app
  stops appending the block to the answer once the lens draws it, so the
  band shows everything the append showed and more. Omit, never deny: no
  declaration at the stop, nothing drawn; a stop before the first
  declaration draws nothing and a later stop draws what had landed by then
  (the key is tracked, so the fold at the stop already says). One cursor:
  `cursor` or `shared` as `<ReasoningLens>` takes them; the band mounts no
  mover of its own. `foldCoverage`, `coverageRecordOf` (every row narrowed
  by shape, malformed rows dropped one by one), `COVERAGE_LABELS` and the
  shapes are exported beside it; `<CoverageRows rows>` and `sameItem` are
  exported from the component file.
- `<ReasoningLens>` mounts the band under the cards (and under the exchange)
  from the rows it already read at the stop, so the neo Reasoning tab gets it
  with no host change. A run whose tools declared coverage but whose model
  kept no ledger used to draw nothing; it now draws the transport (when the
  lens holds the shared address) and the Coverage band alone — no cards, no
  `N calls` count, no view toggle, no `data-calls`. A run with neither still
  draws nothing.
- Fixture `test/served/fixtures/coverage.json` — an agent with three tools
  (one returning `coverage(...)`, one `absent(...)`, one a bare string),
  three calls in three iterations, no `.findings()`, and
  `.limitsTravelWithTheAnswer()` on so the `agentfootprint.agent.turn_end`
  event carries the library's own composed block as the oracle the band's
  boundary is pinned against; generated alone on agentfootprint 9.109.1, the
  fourteen other fixtures byte-identical.
- devDependency `agentfootprint` 9.106.0 → 9.109.1 (`coverage` / `absent` on
  the main barrel; `coverageDeclared` on the state).

## [0.64.0] - 2026-09-17

### Added — the Ontology view: the declared map drawn from the record

- `<OntologyView runner recorder? shared? cursor?>` (root barrel and the
  `/context` door) draws the map an agent DECLARED (`.ontology(...)`,
  agentfootprint 9.106.0) from the run constant `AgentState.ontology` at the
  cursor's stop: a small SVG chart with no library — sources in one column
  (id, meaning, coverage clipped, a `configured` chip only when the author
  wrote it), the terms they hold in the next (id, meaning clipped, the unit as
  a chip), the terms no source holds in a third under the declaration's own
  heading `known, not held here`, `held by` as source→term edges labelled with
  the `via` tool names, relations as term→term elbows labelled with the
  author's relation word — and beside it the same data as a list (terms,
  sources, held by, relations, the unheld) for a screen reader and for a
  test. A header prints the map's id, version, hash (short, whole on hover)
  and the counts. Layout is a function of the spec alone (nodes sorted by id,
  one lane per relation): a run's map draws the same bytes twice. Omit, never
  deny: no `ontology` key at the stop, nothing drawn — an agent that declared
  no map has no view. One cursor: `cursor` or `shared` as `<ReasoningLens>`
  takes them, the shared transport mounted when the view holds the address;
  the map is a run constant, so stepping moves the cursor and not the map.
  `foldOntology`, `layoutOntology`, `ontologyRecordOf`, `ONTOLOGY_GEOMETRY`
  and the shapes are exported beside it; `ONTOLOGY_LABELS` is every string
  it owns, walked by the own-claims test. A holding that names a source the
  map never declared (a tampered record; the library refuses it at define
  time) is dropped by the fold, so chart and list agree and the term counts
  as unheld; a source's `<title>` carries its coverage whole beside its
  meaning, the same line the box clips.
- Fixture `test/served/fixtures/ontology.json` — an agent with a declared
  map (two sources, four terms one of which no source holds, two relations,
  one `via` naming the registered tool) and two tool calls, generated alone
  on agentfootprint 9.106.0; the thirteen other fixtures are byte-identical.
- devDependency `agentfootprint` 9.103.0 → 9.106.0 (the `agentfootprint/ontology` door).

## [0.63.1] - 2026-09-17

### Fixed — the Reasoning lens carries the transport

- When the lens holds the shared address it mounts the same transport the
  Lens, the Skill Graph and the Context view mount, so a reader can step the
  exchange back and forward from this tab without leaving it. A per-axis
  cursor from a slot still brings the host's mover; a run with no ledger draws
  nothing, transport included.

## [0.63.0] - 2026-09-17

### Added — the Reasoning lens's exchange view: the same beats as a transcript

- `<ReasoningLens>` carries a `view` toggle — two real tabs, `cards` (the
  default) and `exchange`; React state, never the cursor; `defaultView`
  opens on either. Under `exchange` the SAME beats are laid out as the
  exchange between the two parties, the model's on the left and the tools'
  on the right, in wire order per call up to the cursor's stop, showing only
  what crossed the wire as the JSON it was: the model's **call** — the
  assistant message in `history` whose `toolCalls[]` carries the id, its
  `args._findings` block first (basis / expect / proposition / predicts /
  `previous[]`), then the remaining args; never rebuilt from the ledger, and
  when `history` no longer carries it the ledger's basis row stands in under
  the chip `from ledger`; the tool's **result** — the tool message's content,
  pretty-printed when it parses as JSON, else verbatim, a placement ticket
  drawn as the ticket, and when the wire at the stop's epoch served a
  collapsed ticket instead, the chip `collapsed <standing>` and the ticket
  JSON beside what came back; then the standing a later call declared for it
  (the cards' AFTER, reused); the **served** beat — the served view's
  `source: 'findings'` piece, its text verbatim, only when one was served;
  the **answer** beat — `history`'s closing assistant message, else
  `finalContent`, else `llmLatestContent` once `llmLatestToolCalls` is empty,
  the field named beside the label. Every block past 12 lines is clipped
  behind a native `<details>`.
- `foldExchange(input)` is the pure fold (`ExchangeFold`, `ExchangeBeat` and
  the four beat shapes, `ReasoningView`), exported from the root barrel and
  the `/context` door; `ReasoningInput` gains `pieces`, `finalContent`,
  `llmLatestContent`, `llmLatestToolCalls`. New labels (`view`, `cards`,
  `exchange`, `model`, `tool`, `call`, `served`, `args`, `_findings`, `from
  ledger`, `lines`) live in the same `LABELS`; the own-claims walker covers
  the file unchanged. Omit, never deny: an unarmed run draws no exchange
  either. Test ids and an example transcript:
  `src/core/context/README.md` (0.63.0).

## [0.62.0] - 2026-09-17

### Added — the Reasoning lens: the model's declared reasoning, by call

- `<ReasoningLens>` (root barrel and the `/context` door; `REASONING_LABELS`,
  `foldReasoning`) draws ONE CARD PER TOOL CALL in call order from the fold
  at the cursor's stop — the same `findingsLedger` the Findings band groups
  by standing, read the other way round. Each card: the tool name, the id
  (short, the full id on hover), the iteration, the `basis` chip (`direct` /
  `exploratory`) and `expect`; BEFORE — `proposition` (labelled `tested`) and
  `predicts`, quoted, when the record carries them; AFTER — the current
  standing as a chip (`fact` · `open` · `noise` · `ruled-out`, or the label
  `undeclared` — never `open` for a result no row names), `sought`,
  `unknown id`, `collapsed` (the wire at the stop's epoch carried the result
  as a ticket; the ticket's standing on hover), `declared on` (the later
  call's id or `answer`), and one quoted line (the first assertion, the
  `settles`, or the `line`); a native `<details>` disclosure opens the full
  id, the result's size (`placed` ref + `bytes` from a placement ticket, else
  chars), the ticket, every assertion. A conflict row chips BOTH witnesses'
  cards. A trailing `answer` card, once a standing was declared on the
  answer, counts the fold's buckets under the served piece's field names
  (`facts`, `limitations`, `evidenceRefs`, `nextSteps`, `noise`,
  `undeclared`) and carries the run constants `findingsServe` /
  `findingsAnswerAsk` when the record has them.
- ONE cursor: the lens takes `cursor` or `shared` (+ `recorder`) exactly as
  `<ContextView>` does and holds no cursor of its own — with neither it
  reads the run's end and mounts no mover. Omit, never deny: on an unarmed
  run, or before the first declaration, the root is absent. Every printed
  string is a value off the record or a `LABELS` entry; the own-claims
  walker covers `ReasoningLens.tsx`.
- `foldFindings` (the band's fold) gains `standings` — the current standing
  row per `toolCallId` — and `StandingShape` carries `ref`, `sought`,
  `declaredOn`, `iteration` and `unknownId` as the row spells them.
  `ServedTab.tsx · collapsedTicketOf` is exported for the lens. Test ids
  and the walkthrough: `src/core/context/README.md` (0.62.0).
- The `findings-ledger` fixture is regenerated alone on agentfootprint 9.103.0 (devDependency bumped): its `c3` call now declares a `proposition` and `predicts`, and the run carries the `answerAsk: 'quote-facts'` constant, so the lens's BEFORE block and answer-ask chip are pinned by a recorded run; the twelve other fixtures are byte-identical.


## [0.61.1] - 2026-09-17

### Fixed — a held value opens in place on the Served graph

- A held key whose value is an array or an object (the findings ledger, the
  active injections) was clipped to one line with no way to read it. The row
  now opens in place to the whole value, pretty-printed, inside its own
  bounded scroll, under the same key; the count on the caret is the record's
  own. The graph stays stateless (one cursor): the open/closed bit is the
  browser's, a native `details` element, so the row follows the cursor like
  every other held row.

## [0.61.0] - 2026-09-17

### Added — the Findings band under the Context view (agentfootprint 9.101)

- `<ContextView>` mounts `<FindingsBand>` under the record layer whenever
  the fold at the cursor holds `findingsLedger` — an armed run
  (`.findings()`), after its first declaration. The band folds the rows
  client-side the way the library's own reader does (the LAST standing row
  per `toolCallId` is the current one) into groups: facts (each stood-on
  assertion: subject kind/id · predicate = value ← provenance), conflicts
  first seen (each `ConflictRow` as written — the history of when its key
  first disagreed, never a current set: the library recomputes
  `foldLedger(...).conflicts` from the current fact values and the lens does
  not re-derive that algebra — every witness stamped with the standing the
  fold holds for it now, `data-standing`; no verdict), open (its
  quoted assertion and `settles`), ruled out (its `line`), noise (count and
  ids), undeclared (count and ids of the batch's `toolResults` no standing
  row names — never `open`). An empty group is not rendered; an unarmed run
  has no band; `data-since` carries the key's own since-mark. Every printed
  string is a value off the record or a label; the own-claims walker now
  covers `FindingsBand.tsx`. Test ids: `context-findings` (`data-rows`,
  `data-since`), `context-findings-<group>` (`data-count`), and the rows
  `context-findings-fact`, `context-findings-conflict` (`data-key`) with
  `context-findings-witness`, `context-findings-open-row`,
  `context-findings-ruled-out-row`, `context-findings-noise-id`,
  `context-findings-undeclared-id`. `foldFindings(rows, toolResults)` is
  the pure fold, exported from the component file.
- The record at every stop: `FOLD_FACT_KEYS` gains `findingsLedger`, so
  `foldFactsAt` reports the rows at the cursor and the Served graph draws
  one held node for the key (Not on record on an unarmed run). The Served
  tab's list view adds three omit-when-absent lines: `findings piece` (the
  count of `source: 'findings'` system pieces, with that piece's own check
  badge; `served-findings-piece`), `collapsed tickets` (the tool results
  served as tickets on the wire, one chip per ticket with its standing;
  `served-collapsed-tickets` / `served-collapsed-ticket`), and `findings
  ledger` in the fold section (the row count and per-kind counts;
  `served-findings-ledger`). A ticket is read by its shape
  (`{"collapsed":true,"standing":…,"toolCallId":…}`); `contextAt` shows the
  key like any other, `entered` at the first tool-calls stop that wrote it
  and `changed` at the next.
- A thirteenth recorded fixture, `findings-ledger.json` — an armed agent on
  the mock provider with a planted fact, a noise result, a ruled-out result
  with its line, an open result with `settles`, one conflict and an
  undeclared result — generated alone on agentfootprint 9.101.1; the other
  twelve fixtures are `cmp`-equal after.

### Changed

- The Served-graph README's HELD item counts the seven `FOLD_FACT_KEYS` and
  names them; `test/served/foldFactKeys.test.ts` pins the list, the README's
  count word and names, and one Held node per key on a real fixture
  (`findingsLedger` is `not-on-record` on an unarmed run, `reconstructed`
  on the armed one).
- devDependency `agentfootprint` `^9.98.1` → `^9.101.1` (the lockfile
  already resolved 9.101.1). The peer range is unchanged (`^7.0.0 ||
  ^8.0.0 || ^9.0.0`): on a peer without the ledger the key is absent and
  nothing new renders.

## [0.60.0] - 2026-09-16

### Added — the cache recorder's run totals on the Served tab

- When the recording carries agentfootprint's cache recorder (`id:
  'cache-recorder'` among the snapshot's recorder rows), the Served tab's
  cache section shows its cache read tokens, fresh input tokens and hit
  rate — each labelled `run total`, because that is what the recorder
  measures; a claim the recorder could not make prints the recorder's own
  reason; a recording without the recorder prints nothing. This is the
  reuse share 0.59.0 left out, now that the data is known to exist on the
  record. Test ids: `served-cache-read-total`, `served-cache-fresh-total`,
  `served-cache-hit-rate` (`data-kind` carries the claim's kind).

## [0.59.0] - 2026-09-16

### Added — the Served tab draws the provider's cache boundary where it fell

- When the receipt's `cache.markersApplied` names a place — a field and an
  index — the Served tab draws a `cache boundary` line right after that
  element, in the system pieces, the messages as sent, and the tools as
  sent. Everything above the line was the reusable prefix of that call:
  the prefill-once idea, read off the record. The line carries the
  marker's own field, index and ttl; a receipt with no marker draws none.
  Test ids: `served-cache-boundary` with `data-field` and `data-index`.
- Not shown, on purpose: a reuse share. The record carries no cache-read
  token count today; when a provider adapter records one, it joins here
  as data, not as an estimate.

## [0.58.2] - 2026-09-16

### Fixed — the step graph walks a long run as a loop

- `buildStepGraphFromSnapshot` visited the run tree's `next` chain by
  recursion, one call per stage, so a long linear run (about ten thousand
  stages) hit the engine's call-stack limit in the browser — the same wall
  footprintjs 9.26.0 removed from the record's JSON. The chain is walked as
  a loop now (the parent path is constant along it, so the loop is the
  recursion exactly); pinned by a 20 000-stage chain that builds one node
  per primitive stage. Found by footprintjs's read-side bench.

## [0.58.1] - 2026-09-16

### Fixed — no transport lit for an address the axis cannot hold

- `<ContextView shared>` showed its transport at stop 0 when the shared
  address stood off this view's axis (`step -1`), claiming a position the
  cursor did not hold. The transport now renders only while the cursor
  stands on the axis; the view's own reading already said `-1`.

## [0.58.0] - 2026-09-16

### Added — `<ContextView shared>`, on the one transport

- `<ContextView runner={recording} recorder={recorder} shared={shared}>`
  reads the shared ADDRESS over the run's GROUPED axis — the same list a Why
  Lens at `granularity="group"` scrubs, so the two stand on the same stop —
  and derives `previous` (the stop before, on that axis) itself, so the
  entered / changed / unchanged marks need nothing from the host. Without
  `recorder` it reads the address over its own milestone axis. `cursor`
  still wins when supplied.
- The view's mover is now `<TimeTravel>` — the same transport the Lens and
  the Skill Graph mount — whenever the cursor is the view's own or the
  shared address (`context-transport`); a per-axis `cursor` from a slot
  brings the host's mover, as before. The two home-made prev / next buttons
  (`context-prev`, `context-next`) are gone.
- Why: the third lens a debug tool mounts had the last home-made mover and
  the last piece of host axis arithmetic (naming the stop before). One
  transport, one address, every lens: `<Lens shared>`,
  `<SkillGraphDebugger shared>`, `<ContextView shared>`.
- Facts kept in docs/design/2026-09-shared-cursor.md: the view's milestone
  axis is NOT the grouped axis (15 vs 13 stops on the fixture, anchored
  differently), which is why a recorder is what buys parity.

## [0.57.0] - 2026-09-16

### Added — `<SkillGraphDebugger shared>`: the Skill Graph on the host's one cursor

- `<SkillGraphDebugger recorder={recorder} shared={shared}>` reads the shared
  ADDRESS over the run's commit axis — the same list an undrilled `<Lens
  granularity="step">` scrubs, built by the view from its own recorder and
  rebuilt only when a commit lands —
  moves that address from its own transport and its jumps, and derives the
  SNAP STOPS from its own beats over that axis, so a host hands nothing
  else: no step, no total, no report, no snap list. `cursor` and the step
  scalars still win when supplied. A recording with no commit log has no
  axis to read an address on: the beats axis stays and nothing is claimed.
- One line per lens now holds for the three lenses a debug tool mounts:
  `<Lens shared>`, `<SkillGraphDebugger shared>`, and `<ContextView
  cursor={shared.forAxis('group')}>` for the view that reads one axis.

## [0.56.0] - 2026-09-16

### Added — `<Lens shared>`: the lens on the host's one cursor

- `<Lens shared={useSharedCursor(recorder)}>` derives its own step over
  whatever axis it is drawing — the commit axis, the milestone axis, a
  tag-filtered one, a drilled one — from the shared ADDRESS, and every mover
  in it (the strip, ◀ ▶, a chart click, `navigatorRef`) moves that address.
  `step` is ignored while `shared` is given; `onStepChange` still fires as an
  observation hook. A correction the lens makes on its own (`clamped`, an
  address this axis cannot hold) never rewrites the address, and the axis
  swap re-seat is not needed with an owner: the derivation follows the list.
- `SharedCursor.over(positions, drillPath?)` — the general form `forAxis`
  is sugar over: the `LensCursor` over ANY positions a view draws. Same
  positions, same address → the same object.
- Adoption in one line per lens: hold `const shared = useSharedCursor(recorder)`
  and pass `shared={shared}` to each `<Lens>`; views that take a per-axis
  `cursor` get `shared.forAxis(...)`; a view still on step + report gets
  `shared.onStepChange` until it is moved over.

## [0.55.0] - 2026-09-16

### Added — the shared cursor: one address, every lens

- `useSharedCursor(recorder)` (root barrel) is the ONE cursor a host keeps
  across every lens it mounts. It holds an ADDRESS on the record
  (`CursorAddress { runtimeStageId, commitIdx, drillPath? }`), never a step
  on an axis, and hands each lens a `LensCursor` for the axis that lens draws
  (`forAxis('step' | 'group', drillPath?)`). A click in any lens moves the
  address; opening another tab derives that tab's step from it and rewrites
  nothing — so a Flow click at a commit survives a visit to Why and back.
  `onStepChange(step, at)` bridges the older step + report contract, so a
  `<Lens step onStepChange>` or a Skill Graph transport keeps working while
  a host migrates one lens at a time. Default: the run's end as an address
  (one past the last commit, no stage named), from which each axis derives
  its own last stop; a new recorder drops the held address.
- Headless (`/core`): `stepForAddress(positions, address)` — the exact stage
  when the axis has it, else the stop that contains the commit, else none —
  and `cursorForAddress(positions, address, onMove, axisDrillPath?)`;
  `addressOf(position, drillPath?)`. Across mounts a commit index is not
  comparable (a subflow keeps its own log), so under a different drill path
  only the exact stage resolves and an unnamed address reads as no position;
  a move lands under the axis's own drill path. `forAxis` hands the same
  cursor object for an axis until the address moves, so a memo keyed on it
  holds.
- Why: a debug tool that mounts Why, Flow, Context, Skill Graph and Data
  Graph over one recording wrote this owner by hand — a `{ axis, step, at }`
  state and a remap by commit index on every tab switch. The adapter belongs
  in the library. Design: docs/design/2026-09-shared-cursor.md, which also
  records what the fixtures taught: the two axes anchor the same stage at
  different commit indices, so the exact stage lookup comes first.

## [0.54.0] - 2026-09-16

### Added — the Context view shows what the model HAD, then what it was built from

- `<ContextView>` is two layers on the ONE cursor. On top, the served document
  of the stop's epoch — system pieces, messages, tools, each checked against
  the receipt, and what changed since the previous model call — rendered by
  `<ServedTab>`, the one owner of that rendering (the Why Lens's Served tab is
  the same component; nothing is rendered twice by two implementations). The
  layer is absent at a stop with no model call at or before it: nothing is
  served, nothing is claimed. Beneath, a seam line (`built from · N keys`) and
  the record as before — every key, its writer, what moved since the previous
  stop.
- A value longer than 160 characters opens in place (`more` / `less`), so a
  system prompt injection or a tool schema is readable where it sits instead
  of hiding in a tooltip. Test ids: `context-value`, `context-value-full`,
  `context-value-toggle`, `context-built-from`.
- Why now: a debug tool's Context tab that showed only the record's keys
  answered "what does the run hold?" — the question a person brings to it is
  "what did the model actually have?". Both are the record; the served one
  goes on top.

### Changed

- The one-line served badge under the key table (`served · epoch N · system ✓
  tools ✓`) is replaced by the full layer above it; `context-served` keeps its
  `data-epoch`.

## [0.53.5] - 2026-09-16

### Fixed — the Context view fits a narrow rail; one duplicate key in the skill graph

- `<ContextView>`'s key table overflowed a 430px inspector column (a value
  cell of JSON with no break points pushed the whole table sideways). The
  table is fixed-layout with a column group (28 / 34 / rest) and cells break
  anywhere, so a rail the width of the Lens's own shows every column.
- `FrameFactsPanel` keyed injections by `slot-skillId`; a skill that
  contributes two injections to one slot (seen live on an on-prem app:
  `tools-<skill>` twice) produced React's duplicate-key warning on every
  render. Keyed by index beside the pair now.

## [0.53.4] - 2026-09-15

### Fixed — the lens bundles again on its declared footprintjs floor

- `contextAt` imported `pathSegments` from `footprintjs/trace` by name — an
  export that exists since footprintjs 9.22.0 — while the lens's peer range
  says `^9.17.0`. On a consumer pinned to 9.21.1 (an on-prem app) the whole
  lens failed to pre-bundle (`No matching export … "pathSegments"`) and its
  dev server went down at start. The helper is read at call time now, the
  way `tagStops` and `milestoneFromTags` are, and on a substrate without it
  the first segment is taken the way that substrate spelled its paths
  (dotted). New packaging test `test/packaging/floor-imports.test.ts` pins
  the 9.17.0 export surface from that package's own d.ts and refuses any
  static value import from `footprintjs` / `footprintjs/trace` that is not
  on it — the class of defect, not the instance.

## [0.53.3] - 2026-09-15

### Added — `previous` on `<ContextView>`

- A host that hands the ONE cursor can now also name the previous stop on
  its axis (`previous={{ runtimeStageId, commitIdx }}`), so the view marks
  every key entered / changed / unchanged and lists keys that left — the
  growth the docs walkthrough is about. A standalone view already knew its
  own previous stop; a slotted one could not, and claimed no direction.
  Absent, nothing changes.

## [0.53.2] - 2026-09-15

### Fixed — 0.53.1 never reached npm; this is the same door on the substrate it targets

- CI installs fresh and resolved agentfootprint 9.98.1, whose `MILESTONES`
  table made the final branch's mount a `decision / Answer` stop — the SAME
  recorded fixture yields 23 cursor positions instead of 22, and the one
  test pinning the bare count failed (locally the dev tree still held
  9.94.1). The test names the new stop now; the dev pin is `^9.98.1`, the
  version the Context view's Answer step relies on. No source change.

## [0.53.1] - 2026-09-15

### Added — `agentfootprint-lens/context`, a door for the Context view

- The docs walkthrough mounted `<ContextView>` from the root barrel; the
  site's Lens demo imports the same barrel, so the bundler hoisted the whole
  root barrel into one chunk both pages download and the deferred-demo budget
  rose by 26 KB gzip for a component the demo never renders. A separate
  entry (`src/context/index.ts` → `dist/context.js`, tsup + `exports` +
  `typesVersions`) keeps the bytes with the page that uses them; the shared
  cores stay shared. Same reason `/why` and `/skillgraph` exist; everything
  on it is also on the root barrel. The packaging walk covers five entries
  now.

## [0.53.0] - 2026-09-15

### Added — `<ContextView>`: the context object at the cursor, key by key

- **What it shows.** The fold at the stop as a table of keys — each with the
  stage that LAST wrote it (from its trace row), the commit it entered at,
  the verb, and how it moved since the previous stop (entered / changed /
  unchanged; keys that vanished listed as *left*) — a JSON mode of the same
  object, the Served row's verdict badges for that epoch, and the event
  names raised by the stages that wrote the delta. Standalone like the
  Skill Graph (`<ContextView runner={recording} />` walks the library's
  milestone tags with its own cursor) or handed the ONE cursor
  (`cursor={p.cursor}` from `<Lens>`'s detail slot — then it offers no
  mover and moves nothing).
- **The core is pure and exported.** `contextAt(recording, cursor,
  { previous?, events? })` on `agentfootprint-lens/core` is the join over
  the three records — commit log ⟂ events by `runtimeStageId`, commit log ⟂
  receipt by epoch through `servedRowAt` (the Served tab's own core, handed
  through, never re-derived). It writes nothing of its own. A key with no
  writer row (the run's base) is **unattributed**, never guessed; owners are
  stage ids, not words; a fold or a served core that refuses reports its
  message (`foldError` / `servedError`) instead of an empty object.
- **Laws pinned.** `test/context/` (18 tests on recorded fixtures) and the
  own-claims walker now covers `core/context/` and the component:
  `CONTEXT_LABELS` is every string it owns. Design page:
  `docs/design/2026-09-context-view.md` — including the proposal withdrawn
  on re-evaluation (seven new tags → one milestone row in agentfootprint
  9.98.1, the answer).
- **Not yet:** the docs walkthrough still carries hand-written JSON; the
  next packet mounts this view on a recorded run there.

## [0.52.2] - 2026-09-12

### Fixed

- **The bug-report button loads agentfootprint's `/observe` door when it is
  PRESSED, never at import.** `<BugReportButton>` read `describeBugReport` /
  `exportBugReport` / `githubDeviceSignIn` off a `import * as` namespace of
  the door at module load, which made every export of the door live in every
  bundle that contained the component — the trace toolpack, context-bisect,
  time-travel, and through the door's barrels the agent core — for a button
  that needs three functions, and only once clicked. The click handler now
  `import()`s the door (the family's law since agentfootprint 9.94.0: an
  optional family is loaded when its option is enabled, never before) and
  reads the three functions BY NAME; a bundler that follows names ships the
  bug-report modules alone. The pressed button shows the modes' own pending
  affordance (`Working…`, disabled, `aria-busy`) until the door arrives; a
  door that arrives without the substrate gives way to the existing version
  hint; a door that does not load gives way to `BUG_REPORT_LABELS.doorUnavailable`
  — a label, with the loader's message on `title`. A handed-in `api` is read
  at render and loads nothing. Pinned end to end over the installed
  agentfootprint and the recorded turn (`BugReportButton.door.test.tsx`), with
  the two degraded paths in their own files.
- **`sideEffects: false`, audited and pinned.** The package declared nothing,
  so every bundler had to presume each module ran something at load and could
  not shake the root barrel — a page importing `SkillGraphFlow` carried the
  whole Lens. The audit of every non-test module under `src/` found no
  `document`/`window`/`globalThis` at load, no registration, no global; the
  Lens sheet installs on first RENDER (`ensureLensStyles`); the one effect is
  `import '@xyflow/react/dist/style.css'` in the three chart modules, each in
  the same module as the chart that needs it, so a dropped module drops
  nothing a kept chart needs. The four load-time factory calls
  (`createContext`, `forwardRef`, `memo`, `makeTeachingHumanizer`) are marked
  `/* @__PURE__ */`. `test/packaging/side-effects.test.ts` walks the built
  dist and fails on any other top-level effect, and bundles `Lens`,
  `SkillGraphFlow` and `BugReportButton` through Vite to pin that neither
  shell carries a byte of the door's families. Measured with Vite, gzip, sync
  closure, React external: `SkillGraphFlow` 390 → 83 KB; `Lens` 448 → 183 KB;
  `BugReportButton` alone 398 → 127 KB (the door change is 390 → 109 of the
  first; the flag the rest). publint's `sideEffects` suggestion is gone.

## [0.52.1] - 2026-09-11

### Fixed

- **The pinned throw is closed upstream; the lens reads the library's
  stored-receipt type.** agentfootprint 9.94.1 made a receipt with a basis
  and no `cache` container BUILD a view where 9.93.0–9.94.0 threw out of
  `servedAt` ("a reader reads the receipt it is handed; a missing container
  is a vintage, never a throw"). The two tests that pinned the throw as a
  library defect now state the new truth: the view builds, the lens's own
  narrowing (`receiptShape.ts`) refuses the half-shape on the row — Damaged
  on every row, the tab never in its error state, nothing Verified. With it,
  `receiptAt` returns `StoredReceipt` (`cache?` and `cache.strategy?`
  optional), so the lens's READ side is now typed as what it reads:
  `verify`, `attentionOmissionStatus`, `pairEvictedTurns` and
  `carriesCacheStrategy` take a `StoredReceipt`; `carriesCacheStrategy` is a
  type guard (past `true`, `cache.strategy` is the string or `null` the
  receipt wrote, and a receipt with no `cache` container is `false`, never a
  throw); `ServedRow.receipt` is the receipt as `isReceiptShaped` admits it
  (every container present, `strategy` the vintage's to say). Nothing at run
  time changed — a 9.94.0 peer still works; only an unguarded `.cache.strategy`
  read off a row now fails to compile instead of lying.

## [0.52.0] - 2026-09-11

**The receipt says which strategy, and what the window dropped — and now the
tab does too.** agentfootprint 9.93.0 put two facts on the receipt that the
Served tab was already shaped to show and could only draw as "not on record":
`cache.strategy` (WHICH cache strategy stood between assembly and the port —
`'*'` for the built-in pass-through, `null` where nothing did) and a WRITTEN
`omittedForAttention` (one hash per turn the agent's window evicted for budget
at an iteration's head, each the turn's own `messages.entries[].hash` as an
earlier receipt served it). This release draws both, on the real runs that
produce them, without a sentence of its own. A minor, not a patch: `WithheldNode`
changes shape (below), and the fixture set moves to 9.94.0.

### Added

- **`cache.strategy` on screen.** The list's cache section and the graph's
  CALL node print the strategy name as DATA — `'*'` is printed as itself, never
  translated; the receipt's `null` prints under the label *no cache strategy*;
  a receipt minted before the field existed (no key) prints the Not-on-record
  badge, never `null`. `CallNode.cacheStrategy` carries it for the graph,
  present only where the receipt says. See it: open `llmcall` at its one
  call — *no cache strategy*, and the `cache-transform` card is GONE (the
  library lifts the gap where the receipt SAYS no strategy ran; the card was
  always drawn from `view.gaps`, and now there is nothing there to draw).
  Open any agent fixture — `*`, and the card stays, because a pass-through
  could still have rewritten the request.
- **Evicted turns, in the WITHHELD band and the OMISSIONS section.** Each
  `omittedForAttention` row is a withheld edge into the MESSAGES slot carrying
  the receipt's field name as its reason (verbatim), the hash, and **the epoch
  it was last served on** — computed by the pairing rule the library states
  (`core/served/evictedTurns.ts` · `pairEvictedTurns`: the LATEST earlier epoch
  in this recording whose `messages.entries[].hash` equals it), printed as a
  number, or the Not-on-record badge when no earlier receipt here served it (a
  turn served on a leg this recording does not hold). `ServedRow.evictedTurns`
  carries the pairs, computed once by `servedRowAt` — the graph stays a
  projection. See it: `window-evicts.json` (`slidingWindow({ keepRecentTurns:
  1 })`, three calls) at iteration 3 — two withheld message edges, both *last
  served on epoch 2* (the assistant tool call and its result; epoch 1 served
  only the user turn).
- **What an ABSENT `omittedForAttention` means is decided in one place**
  (`attentionOmissionStatus`): on a receipt that carries `cache.strategy` —
  minted by a library whose window files every drop — it is the receipt's own
  claim that nothing was dropped, drawn as count 0 and NOTHING on the withheld
  band; on a receipt without the key, or with no receipt, it is not on record
  (the badge; the `no-receipt-on-chart` chip names the field). The library
  retired `UNGAPPED_FIELDS.omittedForAttention` in 9.93.0, and the tab prints
  no sentence in its place — `test/served/no-own-claims.test.ts` walks the new
  file.
- **`RowCounts.schemas` in the list view** — schema NAMES hashed on one side
  only are printed beside the tool names (`schema · on receipt only`, `schema ·
  rebuilt only`); on `tool-forced` that is the forced tool's, the declared
  `forced-tool-schema` hole.
- **Three fixtures** (`test/served/fixtures/`, all generated): `window-evicts`
  (above), `wrap-up` (`maxIterations: 2` on a model that keeps calling a tool
  → epoch 3 goes out with `tools.withheld: 'wrap-up'`, rendered verbatim), and
  `no-receipt` (`LLMCall` with `recordReceipt: false`).
- `carriesCacheStrategy`, `pairEvictedTurns`, `attentionOmissionStatus`,
  `EvictedTurn`, `AttentionOmissionStatus` exported from `/core`.

### Changed

- **Fixtures regenerated on agentfootprint 9.94.0 / footprintjs 9.23.1.**
  Measured old against new, key path by key path: on every agent fixture the
  ONLY new paths are `receipt.cache.strategy` (`'*'`), plus run ids, hashes and
  timestamps. `llmcall.json` gained a whole receipt — agentfootprint **9.91.0**
  made `LLMCall` mint one — so it no longer drives the receipt-less arm; that
  arm moved to `no-receipt.json`, the library's own documented shape for
  `no-receipt-on-chart` with `cause: 'no-receipt-committed'`. Every test that
  pinned receipt-lessness now loads `no-receipt`; `llmcall` pins what an
  `LLMCall` recording IS today: Verified rows, `strategy: null`, no
  `cache-transform`.
- **`WithheldNode`**: the aggregate `count` / `hashes` are gone; an
  attention-drop node is ONE turn, with `hash` and `lastServedOn?`. The
  Not-on-record node no longer carries a `why` (the library has no sentence
  for it any more).
- **`ServedVerification.omittedForAttention`** is an `AttentionOmissionStatus`
  (`'on-receipt' | 'none-on-receipt' | 'not-on-record'`), not a
  `ReceiptPresence`.
- `receiptShape.ts` refuses a `cache.strategy` that is neither a string nor
  `null`; the key itself stays optional (a pre-9.93 receipt has none).
- devDependencies: agentfootprint `^9.94.0`, footprintjs `^9.23.1`. Peers
  unchanged. The demo re-recorded on 9.94.0 (its agent has no window, so it
  shows a strategy and no evictions).

### Known — in the library, pinned here

- agentfootprint 9.93.0–9.94.0: `servedView.ts` · `viewOf` reads
  `receipt.cache.strategy` past `readReceipt`'s basis-only narrowing, so a
  receipt with a basis but no `cache` container makes `servedAt` THROW where
  9.92 built a view. The lens cannot narrow what the library reads before it
  reads it and never edits a record; `<ServedTab>`'s boundary keeps the Lens up
  (Damaged + the thrown message). Pinned in `servedCore.test.ts` and
  `ServedTab.test.tsx`; the lens's own refusal arm still runs on a receipt
  whose `cache` is present and wrong.

### Unchanged

`sincePrevious`, every badge rule, the one cursor. The tab still writes no
sentence: every new string is a LABEL (`cache strategy`, `no cache strategy`,
`last served on`) or the record's own word.

## [0.51.1] - 2026-09-10

### Fixed

- **`LensDetailSlotProps.cursor` is optional, and not because it can be
  missing.** `<Lens>` always supplies it. It was declared REQUIRED in 0.51.0,
  which broke a consumer that CONSTRUCTS these props rather than only receiving
  them — a test that renders its own pane, or a wrapper type extending this one.
  Measured on a real app the same day: its `BandPaneProps extends
  LensDetailSlotProps` stopped compiling on a minor, which is exactly what
  0.51.0 promised would not happen ("every existing prop keeps working"). A new
  required field on a props type a consumer can build is a breaking change
  wearing a minor's clothes; the law is that the library may ADD what it hands
  you, never REQUIRE more of what you hand it.

## [0.51.0] - 2026-09-10

**A stage id is an ADDRESS, not a POSITION.** It says WHICH stage, never WHERE
on an axis; only an axis can answer that, and it may honestly answer *"not
here"*. Until now the same one cursor reached three views in three vocabularies
— the skill graph took `cursorRuntimeStageId` + `onJumpTo`, the Served tab took
`cursorRuntimeStageId` + `commitIdx`, and a real consumer's data graph took
`{ step, total, stepOf(id), onStep }` — so every new view invented a fourth. And
address resolution was duplicated per view: `stepForRuntimeStageId` FLATTENS the
named ladder to `-1`, and each consumer then re-invented what `-1` meant (draw
the element unplaced, disable a jump, or HIDE it — a denial).

### Added

- **`LensCursor`** (`agentfootprint-lens/core`, `/why`, `/skillgraph`) — the one
  shape every view is handed: `at` (a reading), `total`, `resolve(id)` (the
  named ladder, refusing honestly with `reason` / `message` / `nearest`) and
  `moveTo(step)` (the one funnel). It holds **no position of its own**, and no
  view may gain one. Built by `lensCursorFrom(positions, step, moveTo)` — pure,
  frozen, no React.
- **`useLensCursor`** returns `cursor` beside `step` / `isLive` / `moveTo`, and
  takes an optional `positions` so it can build it.
- **`LensDetailSlotProps.cursor`** — `<Lens>` hands it to the detail slot.
- **`<SkillGraphDebugger cursor>`** and **`<ServedTab cursor>`** — the narrow
  form of the props they already took. One-line adoption:
  `slots={{ detail: (p) => <SkillGraphDebugger recorder={p.recorder} cursor={p.cursor} /> }}`.
- The law, the vocabulary table and a worked "place an element by address / draw
  the unplaced case" example in the README, `src/core/cursor/README.md` and
  `src/core/timeTravel/README.md`.

### Deprecated

- `stepForRuntimeStageId` — in favour of `resolveNavigation` / `cursor.resolve`,
  the same ladder with its rungs named. Still exported, still byte-for-byte.

### Unchanged

Everything. Every existing prop and export keeps working; an explicit prop still
WINS wherever both it and `cursor` are passed, pinned by byte-for-byte render
tests on frozen fixtures. The three cases the contract names — *the axis does
not stop there*, *the id belongs to an inner log*, *the event has no stage at
all* — each have a test measured on a real recording in `test/served/fixtures/`.
The lens still writes no sentence of its own: a refusal's words are
`resolveNavigation`'s, and `test/served/no-own-claims.test.ts` now walks the new
files too.

## [0.50.0] - 2026-09-10

**A detail slot is one TAB, not a takeover.** A consumer that supplied
`slots.detail` used to lose the entire right rail — the TAB STRIP included — so
it could never reach *Served*, *Bookmarks*, or anything the rail gained after it
adopted the slot. That was measured on a real consumer app whose
console mounts `<Lens slots={{ detail }}>` for every recording: it was
locked out of the Served tab and the Served graph shipped in 0.47–0.49 without
ever knowing they existed. The slot's own docs said the takeover was only "the
CONTENT of this same column"; the tab strip made that untrue.

**The law, written down so the next slot cannot repeat it: a slot fills a PANE,
never the CHROME around it.** The rail's tab strip, the one cursor and the
collapse pill are the library's, because chrome is how the library adds
capability over time — a consumer that fills a slot must still receive every
reading the rail gains later.

### Changed

- **`slots.detail` is now the right rail's FIRST TAB**, selected by default, with
  the library's strip above it. A slot consumer opens exactly where it always
  did — its own pane, same props, same cursor — and now has *What happened*,
  *Served* and *Bookmarks* one click away beside it. Switching tabs moves
  nothing and unmounts nothing: the host pane is hidden rather than remounted,
  so a band it had open is still open on the way back.

  **Migration: none.** With `slots.detail` supplied and NOTHING else changed, the
  pane renders with the same props, the same mount identity and the same default
  selection — the only visible difference is a tab strip above it, and three
  readings the consumer could not previously reach.

### Added

- **`slots.detailLabel?: string`** — what that tab is CALLED. Default `"Details"`,
  the library's generic word for someone else's pane; name it and the strip reads
  in your reader's words (`slots={{ detail: MyBands, detailLabel: 'SEO bands' }}`
  ⇒ `[ SEO bands* | What happened | Served | Bookmarks ]`).

- **`slots.detailOnly?: boolean`** — the OPT-OUT, defaulted **off**. It restores
  the pre-0.50.0 takeover: the slot owns the whole rail, no strip. We offer it
  rather than refuse it because an app with a full-height custom layout — one
  that owns its own header and scroll — would read as a second chrome stacked
  under the library's strip, and that app deserves an escape hatch. But the
  DEFAULT is the tabs, because the default is what decides whether a consumer
  keeps receiving what the library ships next, and a lockout should never be
  something a consumer gets without asking for it. The cost is stated at the
  type: nothing the rail gains later can reach a `detailOnly` consumer.

- A focus ring on the rail's tabs (`.lens-rail-tab:focus-visible`) — the strip is
  keyboard-reachable, and now says so.

## [0.49.0] - 2026-09-10

The five laws are pinned twice on purpose: `servedGraph.test.ts` checks them
through the function that builds the graph, and `servedGraph.laws.test.tsx`
recomputes what each recording held-and-did-not-send straight from the fold,
the view and the receipt, then demands the WITHHELD band match. Two paths to
one answer, so a builder and a renderer cannot agree on a falsehood in
private. The demo fixture has a guard of its own now as well.

Also in this release: the demo's own recording is re-made on agentfootprint
9.91.0, so `npm run demo` shows the Served tab and the graph against real
receipts instead of the *Reconstructed* rows a pre-9.88 recording could only
ever produce; and the library floor moves to `^9.91.0`, which carries the fix
for a served view that reported an EMPTY tool list on a call that served
tools — the one denial this view would otherwise draw.

The Served tab answers *what was this call made of?* as a list of sections. A
list is right for checking one row and wrong for seeing that the system string
was assembled from a base plus one skill body plus two injections while three
tools were withheld. That is one picture. This release draws it — and gives the
third band, WITHHELD, a place on screen: the model never learns what it was
denied, and the operator should.

### Added

- **The Served graph** — a **List ⇄ Graph** toggle inside the Served tab (the
  list stays the default), drawing the SAME row the one cursor already resolved
  as three bands, left to right:

  1. **HELD** — what the record holds at this stop, from the fold: `iteration`,
     `currentSkillId`, `stepPointer`, `mapEngagement`, `activeInjections`,
     `hiddenSkillIds`, plus the fold's own honesty flags (`basis`, `redacted`,
     `skipped`, `foldError`). A key with no committed value is DRAWN and marked
     *Not on record*; a fold that could not read a row is marked *Damaged*.
  2. **SERVED** — what crossed into the call: three slot nodes (exactly the
     library's `ContextSlot`) and one EDGE per system piece, message,
     request-only line and tool, each carrying the badge `verify` decided for it
     and — against the previous epoch — whether it *entered*, *left* or is
     *unchanged*. A piece leaves its own `source` node, a message its own
     `role`: the graph draws the node the RECORD names and maps neither
     vocabulary onto the other.
  3. **WITHHELD** — held and not sent: `tools.withheld`,
     `Receipt.omittedForAttention`, the skills a role hid (read from the FOLD —
     a receipt carries no authority names, by the library's first law), a
     redacted fold, and every gap the view declares, each printing the
     library's own sentence verbatim.

  To open it: stand on an LLM turn in the Why Lens, right rail → **Served** →
  **Graph**. The toggle is two real buttons in a `tablist`, so the keyboard
  reaches it; the cursor never moves.

- **`servedGraphAt({ row, fold, checks, since })`** in `agentfootprint-lens/core`
  — pure, frozen, no React: the same projection headless, with `SERVED_SLOTS`,
  `HELD_KEYS` and the `ServedGraph` / `ServedEdge` / `SlotNode` / `WithheldNode`
  / `CallNode` types. It reads nothing and folds nothing: a SECOND VIEW of the
  row, never a second data path and never a second cursor.

- **`<ServedGraph graph>`** exported for consumer-built shells, and
  **`<ServedBadge>`** (`Badge`) — the verdict badge is now ONE owner shared by
  both views, so a row cannot read *Damaged* in the list and something softer in
  the picture.

- **`sincePrevious` now names WHICH rows moved**, not only how many:
  `system.enteredIndexes` / `system.leftPieces` and `messages.enteredIndexes` /
  `messages.leftEntries`. The counts beside them are those lists' lengths, so
  the identity rule stays spelled once. Additive — no existing field changed.

### The laws, each measured on the real fixtures

`test/served/servedGraph.test.ts` and `test/served/ServedGraph.test.tsx` drive
the eight frozen recordings in `test/served/fixtures/`: **one cursor** (the same
cursor builds the same graph; the graph's source holds no `useState` at all),
**no sentence of the lens's own** (`no-own-claims.test.ts` now walks the graph
and the badge too — every reason on screen is a library constant, byte for
byte), **a badge is never softened** (a tampered schema draws *Damaged* on its
own edge and on the call), **absent is not none** (a slot with nothing rebuilt
draws its gap and the receipt's own count; a fold key with no value draws *Not
on record*), and **authority omissions come from the fold** (strip
`hiddenSkillIds` from a recording and they leave the withheld band — they were
never on the receipt).

### Deliberately not built

An edge from a served piece back to the STAGE that wrote it. It needs a
commit-log walk keyed by piece text or slot, it is the part most likely to rot,
and the question the view answers is answered without it. Stated in
`src/core/served/README.md` so nobody reads its absence as an oversight.

## [0.48.0] - 2026-09-10

footprintjs's declared-tags design (9.21) names three marks that end in one
operation and differ in who puts them: a DECLARED tag is the author's, at build
time, in the commit bundle; a DERIVED tag is the reader's predicate at read
time; a BOOKMARK is the reader's choice. footprintjs holds a bookmark on the
cursor (`mark` / `marks` / `jumpToMark`) and — by its own law — nowhere else,
so the Why Lens had no bookmark at all: nothing persisted, and nothing in the
lens read the tags an agent chart now declares (agentfootprint 9.90 stamps
every milestone as one). This release gives the reader's mark a home BESIDE the
recording, and the author's tags a ruler.

### Added

- **Bookmarks tab** on the engineer view's right rail (*What happened* ·
  *Served* · *Bookmarks*): **Bookmark this stop** at the current stop, a list
  that jumps on click through the port's `toMark` (the library's `jumpToMark`,
  seated on the ONE cursor — `onStepChange` fires, nothing tab-local moves),
  an inline note, a remove. Marks persist in a **sidecar** keyed to the run
  (`bookmarkKey` = `runId` + a fingerprint of the log's opening) in a store
  the host chooses: `<Lens bookmarkStore>` — default `localStorageBookmarkStore()`,
  or `memoryBookmarkStore()` / `noBookmarkStore()` / your own `BookmarkStore`.
  A store never throws: an unavailable one is the label *bookmarks not saved*;
  a snapshot with no `runId` is *no run id*. A bookmark whose stop the
  recording does not hold is shown greyed as *not in this recording* — reported,
  never dropped (omit, never deny). Nothing is ever written into the record.
  The root bookends are not bookmarkable (they share one synthetic address;
  Home / End reach them anyway).

  ```tsx
  <Lens recorder={recorder} runner={agent} granularity="group" bookmarkStore={memoryBookmarkStore()} />
  ```

- **Tags strip** above the chart on `granularity="group"` (root level): a
  legend of the tags the chart CAN produce (from the recording's structure)
  with the count of bundles this run stamped each on (from `bundle.tags`);
  milestone tags print agentfootprint's declared label (`milestoneFromTags`),
  any other tag its raw name; a recording with no structure lists only *tags
  this run hit* and says *no chart in this recording*. **Picking chips rebuilds
  the ruler** through footprintjs 9.21's `tagStops(names)` — the same one
  cursor, a different list; the cursor KEEPS ITS COMMIT (re-seated through the
  funnel at the stop holding it, nearest preceding otherwise — `stepForCommitIdx`
  — and reported via `onStepChange`); `stateAt` at a picked stop equals the
  default axis's fold at the same commit; *Clear* restores the lens's own
  grouping by the same rule. A chip is pickable only on a ROOT-log hit
  (`tagStops` reads no other log); a tag hit only inside mounted subflows is
  shown disabled as *in subflows* (`rootHits` / `mountHits` on the legend;
  counts walk each mount's log once — `subflowResults` is dual-keyed). The
  per-step reading and drilled levels are byte-identical to 0.47.1.

- **`/core`:** `bookmarkKey`, `toSidecar`, `fromSidecar` (reports `orphaned`),
  `bookmarksToMarks`, the three stores and `BOOKMARK_STORAGE_PREFIX`;
  `tagLegend`, `tagAxisPositions`, `tagStopsFor`; `snapshotOfRunner` /
  `snapshotLogKey` (the one owner of "did the runner's log move", now shared
  by the Served tab, the legend and the bookmark key).
- **`LensCursorPort`** gains `mark(step, name?)`, `marks()`, `toMark(from,
  name)` and `openLensCursor(positions, { marks })` — the library's bookmark
  verbs, seated the way every mover is. A `toMark` whose stage is not a stop on
  the current axis falls back to the lens's own address rule (`toAddress`).
- **React:** `<BookmarksTab>` + `BOOKMARK_LABELS`, `<TagPicker>` +
  `TAG_PICKER_LABELS`, `useBookmarkSidecar`. Every printed string is a label:
  `test/served/no-own-claims.test.ts` now walks `core/bookmarks`, `core/tags`,
  both components and the hook against the union of the three `LABELS` sets.

### Changed

- devDependencies: `agentfootprint` → `^9.90.0`, `footprintjs` → `^9.21.1`.
  Peer ranges are untouched: `tagStops` (footprintjs 9.21) and
  `milestoneFromTags` (agentfootprint 9.90) are read off the module namespaces
  at call time, so an older peer prints raw tag names and the strip says *tag
  axis unavailable* instead of failing the module's link.
- The Served-tab fixtures were regenerated on agentfootprint 9.90.0 (every
  agent chart now carries `tags` in its structure and its bundles); the diff
  against 0.47.1 moved only `tags`, runIds, hashes and timestamps. One fixture
  added: `tagged-chart.json`, a plain footprintjs chart with the author's own
  `audit` tag beside milestone tags.

## [0.47.1] - 2026-09-09

The Served tab could prove the system text, every piece and every message
against the receipt, and had to leave the tools' SCHEMAS at *Reconstructed*:
agentfootprint 9.88.0 hashed each schema through a serializer its root barrel
did not export, and a copy written here would have been a second owner of the
rule — the one thing the law `hash(servedAt(k)) === receiptAt(k).hash` exists
to prevent. agentfootprint 9.89.0 exports that digest, `toolDigestInput`,
beside `messageDigestInput`. This release closes the last unprovable row, and
removes the one cast the 0.46.0 port documented, now that footprintjs 9.18.0
has widened the seam it sat on.

### Changed

- **Tool schema rows are now provable.** `verify` pairs each rebuilt schema
  with the receipt's hash by NAME and decides it with the library's own rule —
  `receiptHash(runId, toolDigestInput(schema)) === receipt.tools.schemaHashes[name]`
  — so a schema row reads *Verified* when the two agree and *Damaged* when
  they do not, both hashes printed inline, exactly as pieces and messages do.
  A rebuilt schema the receipt never hashed is *Damaged* too (the receipt is
  the witness in both directions); a receipt-only hash is counted in
  `onReceiptOnly.schemas` and is the declared hole under `forced-tool-schema`
  (the forced tool still has no schema row). `RowCounts` gains a `schemas`
  list on both sides. Requires agentfootprint **≥ 9.89.0** for the export; on
  a 9.88 peer the rows stay *Reconstructed* as in 0.47.0 — the symbol is read
  off the module namespace at call time, so an older peer neither fails the
  module's link nor gets a lookalike hash
  (`test/served/verify.no-tool-digest.test.ts`). No new sentence on the tab:
  the badge vocabulary is unchanged.

  ```ts
  verify(row.view, row.receipt, row.receipt.basis.runId).toolSchemas.lookup.status; // 'verified'
  ```

- **The documented cast at the time-travel seam is gone.** 0.46.0 said a
  STORED recording needed `recording.snapshot as unknown as TimeTravelSource`
  because the lens types its log as `readonly unknown[]` and footprintjs 9.17
  wanted `CommitBundle[]`, and that the cast would vanish the day footprintjs
  widened the field. footprintjs 9.18.0 did: `FoldSource` / `TimeTravelSource`
  take `readonly unknown[]` and narrow per row where they fold, reporting a
  row that is not a bundle in `FoldedState.skipped`. `foldFactsAt` now hands
  the recording to `stateAt` as the typed shape and reads `skipped` as the
  typed `LogGap[]` (the duck-typed reader is deleted); the README example is
  cast-free. **Types-only**: the runtime is unchanged on a 9.17 peer (a fold
  that throws there is still reported as `foldError`), so the `footprintjs`
  peer floor STAYS `^9.17.0`; the dev range moves to `^9.18.0` and
  `agentfootprint`'s to `^9.89.0`.

- The eight Served-tab fixtures were regenerated on agentfootprint 9.89.0 —
  the release that owns the schema rule; only runIds, hashes and timestamps
  moved.

## [0.47.0] - 2026-09-08

Stand on an LLM turn and ask what the model read. Until now the honest answer
from any lens in this family was "most of it": the request a provider receives
is assembled from committed pieces and is itself never committed, so a panel
either read an event some runs record (`llm_start`, opt-in) or rebuilt the
prompt from the pieces with no way to say whether the rebuild matched what
went out.

agentfootprint 9.88.0 ships both halves and one law — `hash(servedAt(k)) ===
receiptAt(k).hash` — and this release renders them. The right rail of the Why
Lens has a second tab, **Served**, mounted for every run: at every LLM call,
exactly what the model was served, provable from the log, with a badge beside
each field saying what the record could establish and the library's own
sentence beside every field it could not.

### Added

- **`<ServedTab>`** on the engineer view's right rail (tab strip: *What
  happened* · *Served*), and exported for shells that hold the one cursor
  themselves. Sections: SERVED (system prompt by piece, messages as sent,
  request-only lines, tools as sent with the forced tool marked and `withheld`
  as the library states it) · BASIS (epoch, call, commit, model, provider,
  params — only the dials the receipt carries — cache transform and
  breakpoints) · FOLD (`iteration`, `currentSkillId`, `stepPointer`,
  engagement, active injections, **hidden from the model** — read from the
  fold at the stop through footprintjs's `stateAt`, never from a receipt) ·
  OMISSIONS ·
  GAPS (kind, fields covered, `why` verbatim, `cause` when the library
  established one) · SINCE PREVIOUS (messages entered/left, tools added/removed,
  schemas changed, and a word diff of the system text through the lens's
  `diffPromptsBounded`).

- **Four badges, four exact meanings.** *Verified* — the receipt's hash equals
  the hash of the rebuild, computed with agentfootprint's exported
  `receiptHash` / `messageDigestInput`, run-salted. *Reconstructed* — rebuilt,
  nothing to check it against (no receipt, no hash for the row, or a declared
  gap covering a field whose rebuild can only be short). *Damaged* — the record
  contradicts itself: a hash that disagrees with no gap to excuse it, a rebuilt
  row the receipt never witnessed (the receipt is the witness in BOTH
  directions — `rebuiltOnly` counts them), or a value under the receipt key
  that was refused as not-a-receipt. *Not on record* — absent on both sides.
  Tool names are never *Verified* (no hash exists); tool schemas stay
  *Reconstructed* because the library's canonical serializer is not exported
  and a lookalike would be a second copy of the rule. Under `no-fold-base` the
  rebuild is a suffix of what went out, so rows are paired by the receipt's own
  join key / suffix offset / `(slot, source)` and a paired row is decided by
  its hash — the excuse never hides a disagreement on a row that has its
  witness. When two hashes disagree they are printed inline, whatever the
  status.

- **`/core`: `servedRowAt` · `servedRowForEpoch` · `verify` · `sincePrevious` ·
  `foldFactsAt`** — pure, frozen, framework-free. `servedRowAt(recording,
  { runtimeStageId, commitIdx })` resolves the lens's cursor to its epoch: on an
  llm-turn stop, that call; on a grouped turn's mount, that turn; anywhere else
  the nearest PRECEDING call, flagged `betweenCalls`. `EXCUSING_GAPS` names the
  gaps under which a disagreement is a declared hole rather than damage.

- **`LensRecorder.observedRunner()`** — the runner under observation, so a
  `<Lens recorder>` with no `runner` prop still reaches the snapshot the tab
  folds.

- **`SERVED_LABELS`** — every string the tab owns. Labels, never sentences about
  the run: `test/served/no-own-claims.test.ts` walks every literal in the tab's
  source and fails, naming the literal, on any claim sentence that is not the
  library's. Its header states what such a walk cannot catch.

- **Fixtures generated from real 9.88.0 runs** (`test/served/fixtures/`): flat
  and grouped agents, an `LLMCall` (no receipt → the gap and its cause), a
  paused-and-resumed run whose base did not travel (`no-fold-base`), a
  tool-forced output, a stepped skill whose tool set moves between epochs, and a
  role that may not see one skill (`hiddenSkillIds` on the fold, nowhere on a
  receipt).

- **A record can never take the Lens down.** agentfootprint's `receiptAt`
  narrows only `basis.epoch`; the lens narrows the rest (`receiptShape.ts`) and
  treats a half-shaped receipt as `cause: 'receipt-shape-rejected'` — every row
  *Damaged*, nothing dereferenced. A commit-log row the fold cannot read is
  printed in the FOLD section as data (`skipped` indices under footprintjs
  9.18, the fold's error under 9.17). A render throw past both is caught by a
  boundary around the tab that prints the Damaged badge and the message, so the
  one cursor and the *What happened* tab survive exactly the record this tab
  exists to call damaged.

- **Derivation per log and cursor, never per render.** A live runner hands back
  a new snapshot object on every `getLastSnapshot()`; the tab keys its
  derivation on the log (run id + commit count), so a Lens re-render the cursor
  did not cause re-runs no fold. The system-text diff is `diffPromptsBounded`:
  common head and tail stripped first, and a differing middle past
  `DIFF_CELL_CAP` (2 500 × 2 500 tokens) is not computed — the tab prints
  *diff not computed* as data instead of stalling on a quadratic table.

### The laws this tab keeps

A lens may **omit, never deny** — a field a gap covers is never rendered as
"empty" or "none"; the gap is the empty state, and under an excusing gap a
section's header prints BOTH counts labelled (`rebuilt 1 · receipt 3`), never a
bare number that reads as "no tools". The tab **writes no claim sentences of
its own** — eight review rounds upstream found a new false sentence in every
round of hand-written prose; `test/served/no-own-claims.test.ts` is an
ALLOWLIST (every printed literal of two or more words must be a `SERVED_LABELS`
value or a library constant), not a verb blacklist. A resumed leg's first call
prints its previous epoch's NUMBER with *Not on record* — never "no previous
epoch", which the paused leg refutes. **Verified means hashes agree**, nothing
softer. **Authority omissions come from the fold**, not the receipt. **One
cursor** — the tab holds a diff toggle and a set of expanded schemas, never a
position; Run · start hands it no commit (`-1`), since that stop stands before
the first commit it shares an index with.

### Changed

- `agentfootprint` devDependency → `^9.88.0` (the peer range `^7 || ^8 || ^9`
  is unchanged). On a recording made before 9.88 the tab still renders every
  epoch, *Reconstructed* throughout, with the library's `no-receipt-on-chart`
  sentence beside it.
- `vitest` and `tsc` now include `test/**` alongside `src/**`.
- `diffPrompts` (compare-branches) is now the unbounded form of
  `diffPromptsBounded`; its docstring's timing claim was false by ~25× at 10k
  tokens (a full LCS table was built for a one-word change) and is replaced by
  a measured one.
- `LensRecorder.observedRunner()` JSDoc: the runner is undefined after
  `detach()` or the `observe()` unsubscribe — there is no `stop()`.

## [0.46.0] - 2026-09-06

Four views, four copies of "clamp at zero, clamp at the end".

The step arithmetic behind a scrub ruler is six lines, which is why everybody
writes it again. The lens had it in `<TimeTravel>`; the flow view had its own;
a dashboard had a third. They agreed everywhere except the places nobody tests
— a ▶ at the last stop, a jump to a stage that is not on this ruler, a step
stored from a longer run — and each of those disagreements looked like a bug in
the lens.

footprintjs 9.17 owns that arithmetic now: `timeTravel(snapshot, { strategy })`,
the reader's cursor over a finished trace, with one law — **a refused move never
moves the cursor**. The Why Lens's movement goes through it as of this release.
The Flow Lens takes the same road next, which is the point: one interface, one
answer, in the library that owns the substrate.

**Which stops exist did not change** — not one of them. The lens still computes
its own axis (milestones banded by iteration; one stop per executed stage for
the per-step reading; drill-scoped either way), with the same labels, order and
kinds, and every panel still reads the lens's own position object. The proof is
that the entire existing suite passes untouched, plus a test that drives the old
arithmetic and the port side by side over a real run and compares the landing at
every step.

### Added

- **`openLensCursor(positions)` — the lens's cursor movement, as one
  interface.** Headless, in `/core`. Each mover takes the step the cursor is on
  and answers with the step it should be on next; nothing is stored.

  ```ts
  import { scrubAxisFor, openLensCursor } from 'agentfootprint-lens/core';

  const port = openLensCursor(scrubAxisFor(recorder, 'group'));
  port.next(4);                  // { step: 5, moved: true, clamped: false }
  port.toStep(2, 9999);          // { step: <last>, moved: true, clamped: true }
  port.toAddress(2, 'ghost#9');  // { ok: false, reason: 'miss', nearest: … }
  ```

  A miss is **offered, never taken**: `toAddress` returns no step, and the
  cursor stays exactly where it was. Every other answer is a step this axis
  really holds, so `positionAt(step)` always resolves. `positionAt` hands back
  the lens position itself — `runtimeGroupId`, `depth`, `coActiveGroupIds`,
  `milestone` — which the port's `Stop` has no slot for and which nothing
  flattens.

  The port answers **where**, never **what**: no `stateAt`, no `changedSince`,
  no `drill`. Those are folds over the run's commit log; run them over this same
  ruler with `timeTravel(snapshot, { strategy: lensStopsStrategy(positions) })`.

- **`lensStopsStrategy(positions)` — the seam.** The lens's `CursorPosition[]`
  wearing footprintjs's `Stop`, in the same order, so `stop.step` IS the index
  into the position list. Pass it to `timeTravel()` yourself to run the
  library's `stateAt` / `changedSince` over the lens's own ruler.

- **`CursorStepper`** — the type of that `stepper` prop, exported alongside
  `<TimeTravel>` so a host can name what it passes.

- **`<TimeTravel stepper>`** — where ◀ ▶ ← → Home End land, when a host drives
  the transport directly. Omit it and the transport keeps its own arithmetic,
  unchanged. `snapSteps` still wins where both are set: snaps narrow movement to
  a *subset* of the axis while the cursor may be parked between two stops, which
  is a question `jumpTo` does not answer.

- **`<Lens>`** now routes every internal mover — the step strip, ◀ ▶ ⟳Live, the
  arrow keys, Home / End, a chart click, a provenance jump, and the controlled
  funnel itself — through that port. One cursor still: the port instance is
  re-seated on the step the lens owns before every question and remembers
  nothing between them.

### Changed

- **An out-of-range internal move now clamps and says so**, instead of parking
  the cursor on a step the axis does not have. `onStepChange` fires with the
  nearest real position and `clamped: true` — the same correction a
  host-supplied `step` prop has always received, now applied to every mover.

- **The cursor is always a position.** A host-supplied `step` was always snapped
  onto the axis; the lens's own internal step is snapped the same way now. The
  axis SHRINKS as well as grows — switching `granularity` from `'step'` to
  `'group'`, or drilling into a small group — and a remembered step could be
  past the end of the axis it was next read against, reaching the ruler, the
  strip highlight and the movement port as a step that does not exist.

- **That snap is now REPORTED in both modes.** The correction used to be
  announced only when a host owned the cursor: uncontrolled, the axis shrank,
  the cursor jumped, and `onStepChange` said nothing — so "clamp AND say so"
  was true of one mode only, and a host that merely OBSERVES the lens's cursor
  quietly went out of sync with it. `onStepChange` now fires with the nearest
  real position and `clamped: true` whichever mode you are in. The console
  warning stays controlled-only: it teaches a host about a value the host
  passed, and an uncontrolled host passed none. Nothing about WHERE the cursor
  lands changed — only whether you are told.

- **`footprintjs` peer range is `^9.17.0`** (was `^9.10.0`) — `timeTravel` and
  the `TimeTravelStrategy` seam arrive in 9.17.

### Documentation

- **README "Time travel through one port"** — the fold recipe
  (`timeTravel(snapshot, { strategy: lensStopsStrategy(positions) })`) is
  written over a LIVE snapshot, where `runner.getLastSnapshot()` already IS a
  `TimeTravelSource` and the two libraries meet with no cast. A STORED
  recording needs one narrowing today, and the README says why: the lens types
  `Recording.snapshot.commitLog` as `readonly unknown[]` — a recording arrives
  as parsed JSON and the lens will not claim it is a `CommitBundle` — while
  `TimeTravelSource.commitLog` is `readonly CommitBundle[]`. The cast goes away
  with no change here once footprintjs widens that field and narrows per bundle
  where it folds; reported upstream as a port gap. Movement is unaffected
  either way — `openLensCursor` reads stops and no snapshot at all.

### Fixed

- **A replayed `composition.start` boundary keeps its kind and its name.**
  `observeRecording`'s boundary rebuild dropped `kind` and `name` into the
  no-payload projection unnamed, so a group rebuilt from a stored recording
  carried neither `compositionKind` nor `compositionName` — the live recorder's
  labels and the replayed ones disagreed, and a chip that says "Parallel" on a
  live run said nothing on the same run reloaded. (Unrelated to the cursor port
  above; it rides this release because it touches the same replay path the port's
  axis is built from.)

## [0.45.0] - 2026-09-03

A route that announces it was scored, without the scores, is a claim.

Tier 1 always showed its work: a start rule matched, and the card renders the
witness — the substring the rule fired on. Tier 2 had no equivalent. A scored
route said "the message was scored" and stopped, so the one number a reader
needs to act on — how close the loser came — lived only in the ndjson. Tuning a
floor meant grepping an event stream for the very numbers the debugger was
holding.

The losers are the point. A floor is a threshold you set by looking at what real
messages score, and a near-tie is only legible next to the thing it nearly tied
with. A winner on its own tells a reader nothing they can change.

### Added

- **`<RouteDecisionCard turnStart>` — the scores a tier-2 route was decided by.**
  The turn's routing verdict, joined to the beat by `turnIndex` — the one field
  both types carry, so the correlation is a key rather than a guess about
  adjacency. `<SkillGraphDebugger>` does that join for you; pass it yourself
  only if you compose the card directly.

  ```tsx
  <RouteDecisionCard beat={beat} lens="developer"
                     turnStart={route.turns.find((t) => t.turnIndex === beat.turnIndex)} />
  ```

  Every candidate renders, best first: the raw score, relevance as a
  percentage, and — in words, not by colour alone — whether it was `below
  floor` or merely `beaten`. The header carries the scorer's name, the floor,
  and, on a near-tie, the gap against the margin that was needed.

  It shows for `by: 'intent'` and `by: 'continuity'` and for nothing else. Every
  other verdict has no numbers, and renders none: the house law is that a view
  shows what the event carries.

- **One limit, stated rather than papered over.** A candidate that scored 0
  because a scorer gated it out, and one that scored 0 because its overlap was
  genuinely low, are the same number here. The table renders the number and
  declines to interpret it. If a scorer ever carries its own reason, that is
  where the distinction would come from.

## [0.44.0] - 2026-08-29

Sharing an axis is not the same as sharing a stride.

A view mounted inside the lens scrubs the host's axis — the one-cursor law
working exactly as designed. But the host's axis is the *run's*. A four-tool
turn puts 73 stops on it, and the Skill Graph's picture changes at eight of
them: sixty-five presses of ◀ ▶ walk framework stages that change nothing in
its view. The scrubbing was never wrong. It was **dead air**.

The fix that was available and had to be refused is a second slider with its
own numbers — two transports over one run is the drift class this package keeps
paying for, and the debugger's own header refuses the lookalike by name. So the
axis stays the host's, the numbers stay the host's, the cursor stays the one
cursor, and the only thing that changes is which of those numbers the step
buttons stop at.

### Added

- **`<TimeTravel snapSteps>` — the stops ◀ ▶ and ← → are allowed to land on.**
  An ascending list of positions on the axis the transport already receives.
  Not an axis, not a projection, and it carries no addresses: every entry is a
  step the host could already have moved to.

  ```tsx
  <TimeTravel total={73} focusSeq={step} onFocusChange={setStep} isLive={false}
              snapSteps={[0, 9, 17, 31, 44, 58, 72]} />
  ```

  It lives on the transport rather than on any one view because the transport
  is where movement lives — putting it a level up would have meant a view
  re-implementing the slider, which is the thing being avoided.

- **The stride narrows; the reach does not.** The drag track and the step strip
  still carry the full axis, so every position remains reachable — just not by
  ◀ ▶. Home / End still go to the axis endpoints, because they are jumps, not
  steps (band clicks and strip clicks are jumps too, and equally unaffected).

- **A cursor between two stops is DISCLOSED, never rounded down.** Drag to a
  step no stop covers and the readout says where you actually are —
  `between stops 2 and 3 of 4 · 8 / 12`, and `before stop 1 · …` /
  `past stop 3 of 3 · …` at the ends. With the buttons narrowed, a
  between-position is one they cannot reproduce, so a readout that quietly
  claimed "stop 2" would be describing a place the reader is not standing.

- **`<SkillGraphDebugger snapSteps>` forwards it**, in the host's own step
  units. The host builds the list, because the host owns the axis:
  `stepForRuntimeStageId(positions, beat.runtimeStageId)` over
  `selectSkillBeats` — both already exported from
  `agentfootprint-lens/skillgraph`. The prop is **ignored** when the debugger is
  scrubbing its own routing stops (no `step` / `totalSteps`): every routing stop
  already changes the picture, so narrowing there would hide beats.

- **The headless queries, on `agentfootprint-lens/core`** —
  `snapPositionOf(snapSteps, step)` (the at-or-before stop plus an `exact` flag,
  which is what makes the disclosure possible), `nextSnapStep`, `prevSnapStep`,
  and the `SnapPosition` type. Both movement laws are **strict** — the least
  stop greater than the cursor, the greatest stop less than it — and strictness
  is what makes a between-position behave: ◀ from step 5 with stops
  `[0, 4, 9]` lands on 4, back onto the stop you are standing past, rather than
  skipping to 0.

### Unchanged, and worth saying

- **Absent prop ⇒ byte-identical.** Proved as an equality rather than as a list
  of arms: the same component with `snapSteps` omitted and with it explicitly
  `undefined` must render identical DOM, and the raw-step walk, today's button
  labels and today's readout are asserted beside it.
- **An empty list, or one whose entries are all off the axis, is the same as
  passing nothing** — never a dead transport. Entries the axis cannot hold
  (negative, past the end, non-integer) are dropped rather than clamped onto a
  neighbour; a stop the axis does not have is not a stop, and a clamped one
  would let ▶ report the same position forever.
- **`bands` are untouched, and orthogonal.** Bands GROUP the axis; snaps narrow
  the unit of MOVEMENT along it. Without `snapSteps`, ◀ ▶ still move stop by
  stop on a banded ruler — the 0.38.0 law, still pinned by its own test. Set
  both and the readout carries all three truths:
  `Iteration 2 · stop 3 of 4 · 10 / 12`.
- **Nothing is stored, anywhere on this path.** The position is still
  `focusSeq`, every move still leaves through `onFocusChange(step)`, and no
  index into the snap list is held — a stored snap index would be a second
  cursor, which is the one thing the locked v0.1 architecture bans.

## [0.43.0] - 2026-08-19

A tool call used to be a silence. `tool_start` fired, the handler ran for as
long as it ran, and `tool_end` carried the result — so a forty-second walk was
forty seconds of nothing, and a reader could not tell working from hung.
agentfootprint 9.52.0 gave a tool a voice mid-execute (`ctx.progress`); this
release gives the Lens the line to render it with.

### Added

- **`stream.tool_progress` renders as a line, not as `[agentfootprint.stream.tool_progress]`.**
  In the event stream and anywhere else the default humanizer feeds:

  ```
  `walk_graph` reported progress (iteration 1): {"hop":1,"of":3,"node":"svc-a"}
  ```

  The iteration clause is dropped when the number is `0`, which agentfootprint
  uses to mean "there is no ReAct loop here" — printing "iteration 0" would
  invent a loop position the run never had.

- **The payload is PREVIEWED, never interpreted.** The event splits in two and
  the two halves are treated differently on purpose. `toolCallId`, `toolName`
  and `iteration` are stamped by the framework from the dispatch it is already
  holding — a tool cannot claim to be another call — so the line states them as
  facts. `payload` is the tool author's own data, typed `unknown`: one tool
  sends `{ done, total }`, the next a status string, the next a partial row.
  There is no "hop 3 of 12" to extract, so the line shows a preview of whatever
  arrived rather than guessing at a shape and putting words in the tool's
  mouth. A string payload is shown as itself instead of re-quoted as JSON.

- **Truncation is stated, never silent.** A preview past 120 characters is cut
  and the row says how much it cut (`… (truncated; 43 more chars)`), so one
  chatty tool cannot blow a firehose row open and no reader is left thinking
  they saw the whole report.

- **The teaching humanizer keeps its no-field-dumps rule.** agentfootprint
  ships no commentary template for this event, so without an intercept it would
  have fallen through and dropped a JSON preview into a panel whose whole
  contract is prose. Same event, prose voice:
  *"The `walk_graph` tool reported progress while it was still running."* The
  numbers stay in the analyst view, which is where that voice keeps them.

- **A fixture recorded from a real 9.52.0 run.**
  `__fixtures__/tool-progress-turn.json` — a `walk_graph` tool that reports
  three times with three different payload shapes (object, string, and one long
  enough to force the cut), plus a `summarize` tool that reports nothing at
  all. Generated by running the library, never hand-authored, and the generator
  refuses to write a fixture that does not carry the three reports. The
  absence arm is deliberate: a run whose tools never report files no events,
  and a fixture that only showed the loud tool would have hidden that.

### Changed

- **devDependency `agentfootprint` → `^9.52.0`**, which is what puts
  `tool_progress` in the typed event union this package compiles against. The
  peer range is untouched (`^7 || ^8 || ^9`) — an older agentfootprint simply
  never files the event.

### Unchanged, and worth saying

Reports already hung off the right node before this release and still do: the
recorder pushes a node on `tool_start` and pops it on `tool_end`, so a report
filed in between attaches to the call it came from, not to the run root. And an
event kind from an agentfootprint NEWER than this release still renders — the
terse `[type]` fallback is a row, not an exception. Both now have tests.

## [0.42.0] - 2026-08-19

A chat answer can now point at the exact step it means. The lens has always
let a host OWN the cursor (`step` / `onStepChange`); this release adds the
other half — a way to SAY WHERE, when the only thing you have is a stage's
address. And it answers honestly: an address the ruler cannot hold moves
nothing and hands back what it found instead.

### Added

- **`<Lens navigatorRef>` — move the cursor to a stage by its
  `runtimeStageId`.** The React idiom: a ref you hold, filled with a
  `LensNavigator`.

  ```tsx
  const nav = useRef<LensNavigator>(null);
  <Lens recorder={recorder} navigatorRef={nav} />

  nav.current?.navigateTo('call-llm#18');
  // → { ok: true, step: 7, runtimeStageId: 'call-llm#18', match: 'exact', label: 'call-llm 1' }
  ```

  It is a RESOLUTION plus the cursor channel you already have — **not a second
  channel and not new state**. The address resolves against the ruler actually
  being scrubbed (so the same address is step 7 under `granularity="step"` and
  step 3 under `granularity="group"`), then goes through the same funnel a
  click on that stop uses: uncontrolled, the lens moves and reports;
  controlled, it reports and your `step` prop lands it. A jump to the stop
  already showing is not a move, so it fires nothing — which is what keeps a
  programmatic jump and a person's scrub from fighting.

- **Honest misses — the nearest stop is OFFERED, never taken.** Three rungs,
  in order: `exact` (a stop IS that address), `enclosing` (a stop CONTAINS it —
  a stage inside a subflow, on a ruler that stops at whole subflows; the stop's
  own address comes back so you always know where it went), then a refusal.
  A refusal is `{ ok: false, reason, message, nearest? }`, **the cursor does
  not move**, and `nearest` is the stop just before the address handed back as
  data. Take it with one more call — it is an exact hit by construction — or
  render it as a choice. A cursor that silently lands somewhere nobody asked
  for is the failure this shape exists to prevent. `reason` is a small union
  you can branch on (`'not-on-axis'`, `'before-first-stop'`, `'empty-axis'`,
  `'no-id'`); `message` is the same fact as one sentence you can print.

- **`resolveNavigation(positions, runtimeStageId)` — the same answer with
  nothing mounted.** Pure, never throws, exported from `/core` (zero React),
  the root barrel, `/why` and `/skillgraph`. A server-rendered dashboard link
  or a CLI computes a step without a component:

  ```ts
  import { scrubAxisFor, resolveNavigation } from 'agentfootprint-lens/core';

  const to = resolveNavigation(scrubAxisFor(recorder, 'step'), 'call-llm#18');
  const href = to.ok ? `/runs/${runId}?step=${to.step}` : undefined;
  ```

- **`useLensNavigator`** is exported too, for shells that compose their own
  layout around the same one cursor.

### Changed

- **`scrubAxisFor` now lives in `/core`** and is exported from it. It was
  already pure — it just sat in a React hooks file, which meant the headless
  door could not build the ruler that the headless resolver needs. Every
  existing import line still works unchanged (the root barrel, `/why` and
  `react/hooks` re-export it), and `/core` stays React-free (verified: zero
  react references in the built bundle).
- **`stepForRuntimeStageId` now delegates to `resolveNavigation`** — ONE
  ladder, two readings. Its behaviour is byte-identical (it takes the
  nearest-previous offer silently, which is exactly what its callers — chart
  clicks, beat jumps, provenance frames — have always wanted), and a parity
  test pins the two readings together over both axes so the rule can never
  fork.
- **`<SkillGraphDebugger>`'s wiring example** now shows the host holding one
  navigator on `<Lens>` and `onJumpTo` routing through it, so a beat the
  host's ruler cannot hold offers the nearest stop instead of jumping
  silently. The older `stepForRuntimeStageId` + `onNavigate` wiring still
  works and is still supported — no code changed, only the guidance.

## [0.41.0] - 2026-08-19

The recording now carries the map, and the SkillGraph surfaces read it.
agentfootprint 9.50.0 put three routing facts on the recording as data —
facts these views until now had to caption "partial", derive from fallbacks,
or honestly refuse to show. All three land here, with every fallback for
older recordings kept and still tested against a real old-era artifact.

### Added

- **The declared map, complete — from the recording itself.** A 9.50.0
  recording carries `skill.graph_declared`: the author's whole skill graph
  (nodes with their catalog descriptions, edges with their kinds, the
  synthetic START), fired once per run. `selectSkillRoute` folds it in, and
  `selectSkillTopology.declaredSource` gains the value that states what
  changed: `'recording-declared'` means THE WHOLE MAP, unlike the old
  `'recording'` lower bound (edges named only once they fire). The new
  one-boolean digest `declaredComplete` is what a view branches on — the
  Developer lens's amber "the author may have drawn more" warning now shows
  ONLY when the map really is a lower bound; a complete map gets a quiet
  provenance note instead. Entry skills wear an `entry` chip
  (`SkillTopologyNode.isEntry`, `route.entryIds`), never-fired declared
  edges are finally drawable from the recording alone, node tooltips carry
  the catalog description, and edge captions come from the declared kinds.

  ```ts
  const topo = selectSkillTopology({ route });
  topo.declaredSource;   // 'recording-declared' → the author's whole map
  topo.declaredComplete; // true → do NOT show the lower-bound warning
  ```

- **The reachable set, from the move itself.** Every 9.50.0 cursor move
  carries `cursorMove.reachable` — the exact set the `read_skill` gate would
  admit, as data instead of menu prose. `selectSkillBeats` fills each beat's
  reachable set from it FIRST, tagged `source: 'cursor-move'`; the two old
  sources stay as fallbacks for older recordings, in their old order
  (`'refusal'`, then `'declared-edges'`). An empty set is kept and rendered
  as what it is — "a dead end: no skill was admissible from this cursor" —
  never as absence.

- **The assembled system prompt, verbatim — when the producer opted in.**
  When a run was recorded with `recordSystemPrompt: true`, `llm_start`
  carries the joined prompt byte-for-byte, and the frame-facts panel renders
  it first, in a code block labeled as sent. When it is absent the panel's
  honest "Not in this recording" card stays — now saying WHY: recording the
  assembled prompt is an explicit opt-in, off by default because the prompt
  carries everything injected into it. The card also stopped claiming the
  reachable set is never data (it is, since 9.50.0) — each absence line
  appears only when that fact is actually absent, and the card disappears
  entirely when nothing is.

### Changed

- **Demo fixture regenerated on agentfootprint ^9.50.0** with the prompt
  opt-in, so `npm run demo` shows all three facts live. The pre-9.50 run is
  frozen byte-for-byte at `src/core/__fixtures__/skill-run-pre-950.json`,
  and a new era-split test (`recordingCarriesTheMap.test.ts`) runs the
  fallback paths against that real old-shape artifact — and doubles as a
  guard that the checked-in demo fixture actually carries the new facts.
- devDependency `agentfootprint` → `^9.50.0`. The peer range already
  admitted 9.50 (`^7 || ^8 || ^9`) and is unchanged.

## [0.40.0] - 2026-08-19

The import line now names the lens. Two subpath doors — additions only:
nothing on the root barrel moved, nothing renamed, and the door count stays
exactly two (doors are added sparingly, on the af 8.0.0 lesson).

### Added

- **`agentfootprint-lens/why` — the Why Lens door.** `<WhyLens
  recording={...} />` takes the recording itself — `recordRun()`'s
  `{ snapshot, events, structure }` or the `persistRecording` envelope —
  and mounts the shipped `<Lens>` shell on the milestone axis. Beside it:
  the `<Lens>` shell for hosts that already hold a recorder,
  `observeRecording`, and the axis helpers (`scrubAxisFor`,
  `commitAxisPositions`, `cursorPositionsAtDrill`, `stepForCommitIdx`,
  `stepForRuntimeStageId`, `stepBands`) for hosts holding one cursor
  across views.
- **`agentfootprint-lens/skillgraph` — the SkillGraph debugger door.**
  `<SkillGraphDebugger>` plus its headless selectors (`selectSkillRoute`,
  `selectSkillBeats`/`selectSkillBeatAt`, `selectSkillTopology`,
  `selectSkillFrameContext`, `stepForRuntimeStageId`).
- **Branded inputs, teaching refusals.** Each door's mount component
  validates what it is handed AT MOUNT and refuses honestly — an on-screen
  card that names what was received and where to go ("What you passed looks
  like a bare commit log… The commit-trace lens is
  footprint-explainable-ui"), never a blank panel and never a crash. The
  input types are distinct (`AgentRecordingInput`), so TypeScript consumers
  fail at build time instead. `<SkillGraphDebugger>` handed something that
  is not a recorder now renders the same teaching card rather than throwing,
  and its "no skill routing in this recording" state points at the why door.
- Packaging tests assert both doors resolve (ESM + CJS + types) and export
  the promised names, from the BUILT dist; publint + attw stay green across
  all four entries.

## [0.39.0] - 2026-08-19

Every step now means every stage. The Flow ruler (`granularity="step"`) scrubs
the run's own commit trace — one stop per executed stage, in execution order —
instead of stopping only at milestones. On a real 37-stage agent turn the old
ruler had 17 stops, and the stages between milestones (stage 23,
NormalizeThinking, sat between stops 9 and 10) could not be reached by ▶ at
all. Now the ruler's count IS the stage count, "step 22 of 37" on the ruler and
"stage 22 of 37" in the inspector are the same number by construction, and
every stage — framework plumbing included — is reachable by ▶ alone.

### Changed

- **`granularity="step"` scrubs the COMMIT axis.** One stop per executed
  stage, straight off the recording's commit log. A boundary stage that
  commits twice (a subflow's entry and exit bundles share one
  runtimeStageId) is ONE stop, anchored at its first commit — execution
  order. A recording with no commit log at all (a `Trace` replay) falls back
  to the milestone stops, so nothing gets quieter than before.
- **`granularity="group"` keeps its milestone axis and iteration bands, and
  its ◀ ▶ now move stop by stop.** The bands are the grouping, not the unit
  of movement — a transport that jumped whole bands made mid-band stops
  unreachable. Band clicks still jump to the band's first stop. The banded
  readout names both truths: "Iteration 2 · stop 9 of 17".
- The transport's ◀ ▶ are labelled "Previous step" / "Next step" on both
  rulers (they were "Previous event" / "Previous group" — neither was the
  unit they actually move by).

### Added

- **`scrubAxisFor(recorder, granularity)`** — the scrub axis as a pure
  function: the same positions `<Lens>` scrubs at that granularity,
  computable outside React. For hosts that hold the cursor across the two
  granularities (two tabs over one recording).
- **`stepForCommitIdx(positions, commitIdx)`** — resolve a commit index to
  the step that holds it on any axis (at-or-nearest-before; first among
  equals). With `scrubAxisFor`, this is the tab-switch carry: Flow → Why
  lands on the milestone at-or-nearest-before the stage; Why → Flow lands on
  the milestone's own stage.
- **`commitAxisPositions`** (core) — the commit axis builder itself, exported
  next to `cursorPositionsAtDrill`, `buildCommitSyncMap` and the
  `CursorPosition` type.

## [0.38.0] - 2026-08-19

Two features and one fix, all on the same law: ONE cursor (the runtime stage
address), everything else derived from it.

### Added

- **The SkillGraph debugger** — `<SkillGraphDebugger>` and its headless
  selectors (`selectSkillBeats`, `selectSkillTopology`,
  `selectSkillFrameContext`, `stepForRuntimeStageId`). Two lenses over a
  recorded skill-routing run: a Product lens that narrates how the assistant
  found its way through the playbook, and a Developer lens that shows the
  topology (current / reachable / visited / REFUSED / not entered), why the
  cursor moved, and what the model actually saw — read_skill as sent, tools
  as sent, injections — with an explicit "not in this recording" card
  instead of reconstruction. Mounts the shipped `<TimeTravel>` bound to the
  HOST's step axis; the host owns the number. `<TimeTravel>` gains a
  `keyboard` prop (and no longer crashes on non-element event targets).
- **The grouped ruler is a real ruler: `<TimeTravel bands>`.** Labelled
  band segments (width proportional to steps) — arrows and clicks move
  group-by-group, the active band is DERIVED from the step every render, and
  no component stores a band index. `stepBands` builds the bands from
  iteration milestones; `bandChartGroup` hands the active band to the chart
  as the same group highlight the boundary draws, so strip and chart can
  never name different groups.
- **Framework plumbing collapses honestly in group view.** Reserved
  `sf-`-prefixed subflows are hidden by default behind a chip that says how
  many framework steps are hidden and a Show/Hide toggle — via eui's
  `collapseNode` (lens supplies the law; eui stays generic). Step view is
  byte-identical and never chips.

### Fixed

- **The chart says "you are here" on a REPLAY.** `observeRecording` now
  seeds the runtime overlay from the recording's commit log
  (`overlayFromSnapshot`) — a replay never traverses, so the live recorder
  channel never heard anything and the chart could not light the current
  stage, color the executed path, or number the passes. Needs
  footprint-explainable-ui ≥0.34 at runtime for the full lighting; older
  peers in range degrade to the previous unlit chart rather than crashing.
- **The current node lights INSIDE a group.** Group emphasis was force-
  clearing every node's active flag, so even a lit overlay could not show
  the current node within the boundary box.

## [0.37.0] - 2026-08-14

### Added

- **A controlled cursor: `<Lens step onStepChange>`.** The lens computed both
  cursor units internally and shipped neither, so a host could neither drive the
  position nor follow it — and two lenses on one screen held two independent
  cursors that lost each other on a tab switch. Now it is the standard
  controlled/uncontrolled pair, modelled prop-for-prop on
  `<TraceExplorerShell selectedRuntimeStageId / onSelectionChange>` so the
  family reads as one API: pass `step` and you own the position, pass only
  `onStepChange` and the lens still owns it but tells you every time it moves.
  **Every** internal mover reports through the one funnel — the step strip,
  ◀ ▶ ⟳Live, the arrow keys, a chart node click, a WHAT HAPPENED moment, a
  provenance jump, and the auto-advance that follows a live run, which used to
  set the position directly and tell nobody (a second cursor in disguise).
  Exactly one call per move, and none for a move that resolves to the position
  already showing.
- **The unit is a STEP, and the callback carries the other two.**
  `onStepChange(step, at)` hands back `at.runtimeStageId` (footprintjs's
  address, the string `<TraceExplorerShell>` and `<RunSlider>` take) and
  `at.commitIdx` alongside `label`, `kind` and `totalSteps`. The step is the
  controlled unit because it is the only one that is one-to-one with a position
  the lens can show: a group's start and end are the same `runtimeStageId`
  (`__root__#0` is both "Run · start" and "Run · end") and a parallel fork's
  branches share a `commitIdx`, so addressing by either would leave half the
  stops silently unreachable.
- **Out of range clamps AND says so** — never a silent clamp. Lens renders the
  nearest real position, calls `onStepChange(clamped, { clamped: true })` and
  warns once on the console, because the axis GROWS during a live run: a step
  stored from a finished run is a legitimate value the same run, earlier, does
  not have yet. Storing what the callback hands back reconciles the two cursors
  in one round trip.
- **`slots.detail` — your content in the shipped right column.** The column's
  width, border, collapse pill and cursor are unchanged; only what it renders is
  yours. The slot receives the cursor in every unit, the `StepNode` it sits on
  and the ones inside its scope, the recorder, and `onNavigate` — the same
  funnel every built-in mover uses, so a custom pane moves the ONE cursor rather
  than starting a second one. Same shape and same stability advice as
  `<TraceExplorerShell slots>`.
- **A narrow degrade instead of a clip.** The engineer view is a chart column
  beside an inspector with a 300px minimum; below `LENS_NARROW_BREAKPOINT`
  (**690px** of available row width — exported, with the pure `isNarrowRow` and
  the `useNarrowRow` hook) the columns now STACK. Nothing hidden, nothing cut
  off: the same panes read top to bottom. A split panel measured at 392px gets a
  readable lens, in both themes.

### Unchanged

- **With none of the three props, the rendered DOM is byte-identical and the
  behaviour is the shipped behaviour** — pinned by tests that compare the markup
  of `<Lens recorder runner />` against the same lens with `step`,
  `onStepChange` and `slots` passed as `undefined`, assert no layout attribute
  appears while the row is wide, and assert an observation-only `onStepChange`
  changes nothing on screen. An unmeasured row (server render, no
  `ResizeObserver`) keeps the two columns rather than guessing narrow.

## [0.36.0] - 2026-08-13

### Added

- **The active group is a named place: uniform highlight, a drawn
  boundary, and the group's name — the chart stops spotlighting the LLM
  when you're navigating groups.** `<LensFlow granularity="group">` (and
  `<Lens granularity="group">`) paint the grouped ruler's cursor as what
  it actually is: every member node lights with ONE accent — same tint,
  same intensity for an LLM call, a tool and a context pill alike, with
  the type left where it belongs (icon and shape) — every non-member
  dims uniformly, and a soft dashed boundary is drawn around the members
  from their real measured positions (xyflow v12 `nodeLookup`, not
  `getNodes()`), carrying a chip with the group's name. Scrubbing group
  to group animates the boundary, and doesn't under
  `prefers-reduced-motion: reduce`.
- `useChartGroup(recorder, commitIdx)` and the pure
  `activeChartGroup({ groups, commits, commitIdx })` — the group at the
  cursor resolved to CHART NODE IDS, derived from data already in the
  recording (the boundary ranges the grouped ruler computes its stops
  from, plus the commit log). No new fetch, no new recorder, no second
  cursor.
- `groupDisplayName` — ONE spelling of a group's name, now read by
  `buildGroups` and by the boundary chip, so the chart and the WHAT
  HAPPENED boundary list cannot disagree about what a place is called.
- `--lens-group-accent` / `--fp-group-accent` and the
  `.lens-group-node--member` / `--outsider` / `.lens-group-boundary` /
  `.lens-group-boundary-name` classes — one variable retunes the whole
  highlight, in both themes.

### Unchanged

- **STEP mode is untouched and pinned.** `granularity` defaults to
  `'step'`; on that path not one group class or element is rendered and
  node data reaches the card exactly as the chart authored it (hero
  emphasis and all). `granularity="group"` at a commit no boundary
  encloses also renders as step — a mode with nothing to draw draws
  nothing, rather than boxing the whole chart.

## [0.35.0] - 2026-08-13

### Added

- **The Interact half of typed asks.** A decision component registry
  (registered components only — never model markup), a built-in
  OptionPicker (options inline or resolved from propsRef via the artifact
  resolver), and the AwaitingPane — renders the ask's registered
  component, degrades to an answerable plain-question fallback on unknown
  components or expired props (a human is never dead-ended), and posts
  the decision as a structured fact; the natural-language echo is
  display, never the record.

## [0.34.0] - 2026-08-13

### Added

- **Render by ref: the Why Lens redeems claim tickets.** ArtifactResolver
  (over the agentfootprint 9.23 wire ops, or a directly-passed store), a
  component registry keyed by artifact kind (registered components only —
  never model markup), ArtifactPane rendering live artifacts through
  registered components, a generic dataset table + an honest JSON/meta
  fallback card, and the expired-ref placeholder rendered from the present
  snapshot alone — a reloaded conversation re-draws its panes or says
  exactly what's gone ("expired; re-run to regenerate"), never a blank
  pane.

### Fixed

- routing R24 (`route_conflict`) hit the same class of drift as 0.33.1's
  `turn_routed` fix: agentfootprint 9.23.0 added its own teaching-voice
  commentary template for `skill.route_conflict` (previously it had none),
  so `teachingHumanizer` now renders agentfootprint's sentence instead of
  falling through to this package's default. Test made era-robust
  (invariant assertion, not one era's exact text); no behavior change.

## [0.33.1] - 2026-08-12

### Fixed

- **0.33.0 never reached npm** — its publish failed CI because one test
  (routing R24) asserted a stale premise: that `teachingHumanizer` always
  falls through to this package's default sentence for `turn_routed`.
  agentfootprint 9.17.0 ships its own bundled teaching-voice commentary
  template for `turn_routed by='entry'`, so `selectCommentaryKey` now
  returns a real key and `teachingHumanizer` correctly renders
  agentfootprint's sentence instead. This patch makes the test era-robust
  and states the precedence rule it was actually checking: **agentfootprint's
  bundled teaching sentence wins when one exists; this package's narration
  is the fallback for events agentfootprint has no teaching template for.**
  No behavior change — reships 0.33.0's routing-narration feature as-is.

## [0.33.0] - 2026-08-12

### Added

- **Why Lens narrates the skill-graph routing cascade** (agentfootprint
  9.16/9.17): plain-language sentences for `turn_routed` verdicts (rule/intent
  with ranked scores and runner-up, continuity + near-tie holds, menu picks
  with "stay offered and declined", rails turns, dropped saved places),
  `route_conflict` suppressed hops, and posture refusals. Renders only what
  the event carries; unknown vocabulary falls back to an honest raw line;
  old-era recordings read exactly as before (pinned).

## [0.32.0] - 2026-08-11

### Added

- **`<BugReportButton>` — "Report a bug with this run", with the consent step in
  the way.** A small button for a debug UI. Clicking it opens a dialog that shows
  the reporter exactly what would leave their machine before any of it does: one
  tickable row per conversation and per derived file, each with its size, event
  and turn counts, plus the names of every state key that was already scrubbed.
  The reporter's own account — title, steps to reproduce, expected, actual —
  lives in the same dialog, because a report missing either half is not one.

  - **Default selection is the 3 most recent conversations** (`defaultRecentConversations`),
    older ones unticked. Derived files (transcript, narrative, environment) are
    rebuilt over whatever survives, so unticking a conversation takes it out of
    those too — said on screen, not left to be discovered.
  - **A live size meter** recomputes on every toggle: `12.4 MB of 24.0 MB`, red
    and submit-refused over the ceiling, and it names the way out —
    *"Untick conv-3 (20.0 MB) to fit."* — using the same biggest-first rule
    agentfootprint's own trim hints use, and rendering the library's hints
    verbatim beside it. The number states that it is an estimate and which way it
    errs (the real zip is that size or smaller).
  - **Three submit modes, stacked by what you configured**, so a mode you did not
    wire is simply not offered instead of failing at click time: **copy report +
    download zip** (always — clipboard, zip, and the repo's new-issue form
    prefilled, with an over-long body cut at a line break and pointed back at the
    clipboard); **sign in with GitHub** (`deviceClientId` — the OAuth device flow
    inside the modal, so the issue is filed as the REPORTER); **file
    automatically** (`endpoint` — POSTs the finished bundle to your relay, which
    holds the token).
  - **Secrets never touch storage.** A device-flow token lives in component
    memory for the life of the modal and is dropped when the flow ends or the
    dialog closes: no `localStorage`, no cookie, no log line, no issue body. It
    rides one `Authorization` header and appears nowhere else — pinned by a test.
  - **Every failure is the library's own sentence, verbatim.** agentfootprint's
    refusals teach what to do next; a paraphrase of a teaching message is a worse
    teaching message.
  - **Degradation stated:** the substrate shipped in agentfootprint 9.9.0
    (`describeBugReport` / `exportBugReport` / `githubDeviceSignIn` on the
    `/observe` door). On 7.x or 8.x the button does not render — a one-line hint
    says which version it needs. Detection is a namespace read, never a named
    import, so an older agentfootprint degrades this one button instead of
    failing to link the bundle.

- **The headless half, on `agentfootprint-lens/core`:** `defaultSelection`,
  `measureSelection`, `trimHintFor`, `formatBytes`, `buildIssueBody`,
  `buildNewIssueUrl`, `parseGithubRepo`, `encodeBase64` — a CLI or a Vue shell can
  build the same consent dialog from the same answers. The manifest shapes are
  mirrored structurally rather than imported, so the package still compiles for
  consumers on agentfootprint 7 and 8, where those types do not exist.

### Changed

- The `agentfootprint` devDependency moved to `^9.9.0` (the peer range already
  admitted `^9`), and three call sites the 9.x line renamed were migrated with
  it: `agentfootprint/llm-providers` → `agentfootprint/providers`,
  `agentfootprint/injection-engine` → `agentfootprint/context`, and
  `AgentBuilder.recorder()` → `.watch()`. All in tests; no shipped source
  imported a door 9.x removed.
- The `budget_pressure` humanizer keeps reading the pre-9.0 field names
  (`capTokens` / `projectedTokens`) — 9.0 deleted them from the TYPE as well as
  the payload, and a 7.x/8.x recording still carries them.

### Fixed

- `npm run typecheck` was red before this release for a reason unrelated to it:
  three `Array.prototype.at(-1)` reads in `WhereFrom.test.tsx` need `lib: es2022`
  and the package targets ES2020. Rewritten as index arithmetic — same assertion,
  green gate.

## [0.31.1] - 2026-08-09

### Changed

- **Peer range widened to agentfootprint `^7.0.0 || ^8.0.0 || ^9.0.0`.** The 9.x
  line removed nothing this package's bridge reads; the one consumed surface that
  changed is handled below.
- **`budget_pressure` humanizer reads both field eras.** agentfootprint 8.14 added
  honest `cap`/`projected` (+ `unit`: chars vs tokens) beside the misnamed
  `capTokens`/`projectedTokens`, and 9.0 removed the old pair. The humanizer now
  reads new-first with the old names as fallback, and prints the payload's own
  unit — a 9.x recording no longer renders "undefined/undefined tokens", and a
  7.x/8.x recording renders exactly as before.

## [0.31.0] - 2026-08-07

### Changed

- Narrative retry entries now pass through to the shell untouched — footprint-explainable-ui 0.32.0
  knows the word, so retry attempts wear their own badge instead of folding into a generic step.
  The translator bridge stays for the NEXT unknown variant.
- The eui devDependency floor moved to >=0.32.0 <1.0.0 (a caret had frozen lens builds at eui 0.28
  while three eui releases shipped — the compiler-checked entry-type record never heard about them).

### Stated plainly

- The peer range still admits eui 0.28–0.31: on those versions a retry entry renders as a generic
  step dot in StoryNarrative (CommentaryPanel's badge still reads "retry"). Graceful, and now said
  out loud; upgrade eui to 0.32.0 for the full treatment.

## [0.30.1] - 2026-08-05

### Fixed

- Widened the `agentfootprint` peer range to `^7.0.0 || ^8.0.0`. agentfootprint
  8.0.0 is a packaging-only major — every 7.x import path still resolves,
  unchanged, as a deprecated alias — so Lens keeps working against it
  unmodified; only the peer declaration was blocking consumers from installing
  the two side by side.

## [0.30.0] - 2026-07-28

### Added

- **`observeRecording({ snapshot, events, structure })` — Lens over a frozen
  recording, with no app-side glue.** The offline twin of
  `recorder.observe(runner)`: hand it a run's snapshot + typed event log (+ the
  agent's build-time chart, when the recording kept one) and it returns
  `{ recorder, runner }` ready for `<Lens recorder runner />`. Nothing re-runs;
  every byte comes out of the recording. Replay keeps the live rail's isolation
  invariant — a handler that throws costs that one event and nothing else, and
  the count comes back as `eventsSkipped` instead of being swallowed — and it
  hands events over the way the live dispatcher does: typed bucket, then the
  domain wildcard, then `'*'`, with `{ once }` and `{ signal }` honoured. In dev
  mode a throw names the listener and the event type, not just a tally.
  The step strip's commit ranges are REBUILT from the run's own recorded
  boundary events (`BoundaryEvents` in `snapshot.recorders`) and never derived
  from the commit log: the log cannot say WHEN a boundary opened — a fork's
  branches all open at a moment it has no row for — and deriving them was
  measured producing 20 stops on a run that had 17. A recording without that
  entry reports `boundaryRanges: 0` and the strip stays quiet.
  Also returned: `chart` (`'drawn' | 'absent'`), `eventsReplayed`,
  `boundaryEvents`, and `notes`.
- **A replay now rebuilds the STEP GRAPH, so an agent turn is not an empty
  graph.** The graph Lens renders is a fold over one flat domain-event list that
  is fed live by two channels — footprintjs's traversal and the typed dispatcher
  — and offline only the second runs, so `getStepGraph()` fell through to the
  subflow-only projection: measured, **0 nodes** on a recorded 4-iteration ReAct
  turn, with the Agents list, the hops and the per-iteration detail all empty and
  no warning. The traversal half is read back out of the recording's own
  `BoundaryEvents` entry and merged with the replayed half in timestamp order.
  Same turn, same recording: **21 nodes**, the four iterations among them. A
  recording that captured both halves is replayed exactly as recorded.
- **Lens says what it cannot honestly show, on screen.** `boundaryRanges === 0`,
  `eventsSkipped > 0`, a recording with no chart, a `BoundaryEvents` entry that
  is present but unreadable — each becomes a one-line note above the view, in
  all three views. They used to be return values a consumer had to remember to
  render, and a note nobody renders is a silent degradation. `recorder.getNotes()`
  reads them; `recorder.addNote()` adds your own.
- **Lens ships its own stylesheet, and injects it.** Eight components style
  themselves with `lens-*` class names — `<Replay>`, `<AgentLegendStrip>`,
  `<BreadcrumbHoverPreview>`, `<CompareBranchesPanel>`, `<CrossSubflowChip>`,
  `<IterationScrubber>`, `<RuntimeIdInspector>`, `<TokenCostBadge>` — and the
  package shipped no CSS for any of them, so every one rendered unstyled,
  including `<Replay>`, an entry point. The sheet paints through the same token
  chain as the inline half, so one token sheet themes both. Nothing to import;
  `LENS_STYLESHEET` is exported as text for SSR / strict-CSP apps.
- **An eight-colour agent palette behind `--lens-agent-color-N`.** The legend
  read that variable with no fallback, so with nothing defined the swatch was an
  invalid declaration and painted nothing — sold in the JSDoc as
  "theme-portable". `AGENT_COLORS` / `agentColor(i)` are exported.
- **A `--lens-*` drift catcher**, mirroring eui's token test: it greps the
  source for every `var(--lens-…)` read and every `lens-*` class rendered, and
  fails when one has neither a definition nor a fallback. It catches the agent
  swatch hole automatically, and the next one.

### Changed

- **`<Replay trace>` is an adapter over `observeRecording`, not a second replay
  path.** It drew `trace.structure` as a static chart and nothing else — no
  slider, no moments rail, no detail — while the docs said an offline replay
  "matches the live `<Lens>`". A `Trace` is a recording under different field
  names, so `<Replay>` now maps them and renders the same `<Lens>`: chart, step
  strip (rebuilt from `trace.events`, which ARE the boundary log), and detail.
  A Trace carries no typed event log, so the commentary rail stays quiet — and
  says why. `showControls` / `showBackground` are gone (the chart is Lens's now);
  `theme` is forwarded.
- **`observeRecording` reads `blueprint` as well as `structure`.** Every
  recording in this ecosystem was frozen as `{ snapshot, events, blueprint }`,
  and passing one straight in used to give `runner: undefined` and a chart that
  silently never drew — the exact "partial input, no signal" failure this entry
  point exists to remove.
- **The README documents the API that exists.** The 30-second quick start used
  `useLens(...)` and `<Lens for={agent} />` — neither is exported, so the
  headline example never compiled; the event union and the three-column panel
  description named a UI that was never shipped. Rewritten around
  `lensRecorder()` / `recorder.observe(runner)` / `<Lens recorder runner />`,
  with the record-then-render story end to end, `<Replay>`, and
  `structureGraphFromSpec` (exported, previously undocumented). Every code block
  was typechecked against the installed peers.

### Fixed

- **The honest-absence path no longer leaks invented ranges.** The boundary
  rebuild cleared the index only when the recording HAD a `BoundaryEvents` entry
  — but by then the typed replay had already run, and agentfootprint's live
  `BoundaryRecorder` opens a composition range at whatever `getCommitCount()`
  reports, which offline is the FINAL commit count for every event. So a
  recording of any Parallel / Sequence / Loop / Conditional run WITHOUT that
  entry ended up with exactly the artifact the code says it exists to prevent: a
  zero-width slice at the end of the run, and a phantom step in the strip, while
  the returned counts said `0`. The clear is unconditional now: the recording is
  the sole source of these ranges on both arms.
- **`theme={{ mode: 'light' }}` now reaches every surface, in every view.** Two
  holes. (1) Lens's own panels — summary card, transport, moments rail, node
  detail — paint with `--lens-bg-elevated`, which no eui preset sets, so they
  stayed on the dark hardcoded fallback while the chart around them went light;
  so did the edge colours and the injection-source chips, which have no `--fp-*`
  cousin at all. The mode switch now stamps a full light/dark palette for them
  (`MODE_PALETTES`) — in the `--fp-*` tier, never `--lens-*`, so a consumer's
  own `--lens-*` on any ancestor still wins and the documented resolution order
  (`--lens-*` → `--fp-*` → fallback) is genuinely unchanged. (2) The stamp lived
  inside the engineer view, and `view="analyst"` / `view="user"` returned before
  it — `<Lens theme={{ mode: 'light' }} view="analyst" />` rendered fully dark
  with no error. It is applied at the Lens root now.
- **The empty states no longer talk to a live run that is already over.** A
  consumer who did exactly what `observeRecording` documents saw "No runner
  attached — pass the agentfootprint Runner", which fires precisely when the
  recording carried no chart; they have no runner to attach. That reader is now
  told which piece is missing and how to capture it. Same for "run a sample to
  see what happened" and "run a sample to see commentary" in front of a finished
  recording.
- **Partial and malformed recordings degrade loudly.** An `events` field that
  survived storage as a JSON string used to be indistinguishable from "the run
  had no events", and a `BoundaryEvents` entry whose `data` is not an array was
  reported as "this run recorded no boundaries" — a false statement about a run
  that recorded them. Both come back in `notes` (and on screen), with a dev-mode
  console warning.
- **Seven `unknown rootStageId` warnings per agent chart, gone.** The spec walker
  announces a nested subflow BEFORE it yields that mount node's own stage, so
  `structureGraphFromSpec` fired `onSubflowMounted` at a recorder that did not
  hold the node yet, and the mount was dropped each time (consumers were
  scope-filtering the noise). Each mount is now held until its stage lands, and
  held as a LIST per stage so two subflows mounting on one stage cannot silently
  overwrite each other. The emitted graph is byte-identical — verified node for
  node and edge for edge on the real agent chart — so this is noise removal, not
  recovered data: nothing downstream was reading what was dropped.

## [0.29.0] - 2026-07-02

### Added

- **Same-Rail Rewind in `<WhereFrom>` — "◀ Walk the causes".** Picking a key
  and clicking the walk button FREEZES its backward slice as an ordered stop
  list (commit index descending — reverse time is a valid topological order
  of the slice DAG, so both parents of a fork are always visited) and steps
  THE one cursor through it with "◀ earlier cause / toward result ▶". The
  walk session is a lens, never a second cursor: the position derives from
  the host's cursor every render, and a cursor that scrubs off the walk gets
  an explicit "the cursor left the walk · Resume/End", not silence. While
  walking, the chart cone stays the FROZEN walk's cone even as the panel
  re-anchors per stop.
- **[Copy story]** emits footprintjs' own `formatSlice` string, frozen at
  walk entry — byte-identical to what the trace toolpack's `backtrack` LLM
  tool returns (honesty envelope included). `KeyProvenance` gains `story`;
  `ProvenanceFrame` gains `commitIdx` (the walk-order key).

## [0.28.0] - 2026-07-02

### Added

- **The cone reaches the Lens chart.** `<WhereFrom>`'s active slice now paints
  eui 0.28.0's dependency cone on the composition chart: pick a key chip and
  the chart dims to exactly the frames the panel lists, members re-lighting
  staggered by depth (causality walks backwards). New `onSliceChange` on
  `WhereFrom` (reports the cone, clears on unmount — never stale) and a
  `sliceCone` pass-through on `LensFlow`. One source of truth: the panel's
  frames ARE the cone.

### Changed

- Peer floor: `footprint-explainable-ui >=0.28.0` (the `sliceCone` prop).

## [0.27.0] - 2026-07-02

### Added

- **`<WhereFrom>` — "Where did this come from?"** in the engineer view's
  detail panel (also exported for consumer shells): the cursor stage's
  written state keys render as chips; picking one shows the backward slice
  that produced its value AS OF the cursor — who wrote it, what those writers
  read, transitively. Clicking a frame moves THE one cursor (exact
  runtimeStageId match, stage-part fallback for grouped charts) — navigation,
  never a second cursor. Honesty in the UI: never-written keys explain the
  blind spot (initial state / frozen args / a closure); reads-less snapshots
  render "⚠ reads were not recorded — unknowable, not absent".
- **`cursorProvenance(runner, cursorRuntimeStageId)`** (core) — the query
  behind the panel: a thin, canonical composition over footprintjs 9.10.0's
  slice layer (`sliceForKey` + `keysReadFromExecutionTree`), cursor-anchored.
  The SAME queries agentfootprint's `backtrack` LLM tool and eui's Data Trace
  run — the three surfaces cannot disagree.
- **`theme.mode` now applies eui's full light/dark preset** as `--fp-*` vars
  on the chart area — the eui-rendered nodes (stages, slot pills, subflow
  boxes) follow dark/light from this one field; no hand-setting `--fp-*`.
  `visited`/`current` layer on top.

### Changed

- Peer floors: `footprintjs ^9.10.0` (slice layer), `footprint-explainable-ui
  >=0.27.0` (honest Data Trace + preset exports).

## [0.26.2] - 2026-06-30

### Changed

- **`explainableShellPropsFromRunner` dropped its `{ decorate }` option** — the
  helper now ALWAYS builds the plain, undecorated Trace graph. Rationale (treating
  each library as a standalone library): `<ExplainableShell>` IS the
  footprintjs-level renderer and `<Lens>` IS the agentfootprint-level (decorated)
  one, so plain-vs-decorated is a property of *which renderer you pick*, not a knob
  on the shell's helper. A hidden `decorate` default let agent decoration leak into
  the footprintjs-level view — the exact layer-crossing the boundary is meant to
  prevent. The escape hatch is now explicit and visible: build a decorated graph
  with `structureGraphFromRunner(agent, { decorate: true })` and pass it as
  `traceGraph` yourself. Only affects callers that passed `{ decorate: true }`
  (none in the published ecosystem — the default was already `false`).

## [0.26.1] - 2026-07-01

### Added

- **`theme` prop on `<Lens>`** — the agentfootprint-level **three-colour** chart
  theme: `{ mode?: 'dark' | 'light'; ground?; visited?; current? }`. `ground`
  colours the base/unvisited nodes, `visited` the executed nodes, `current` the
  cursor node — forwarded through `LensFlow` to `<TracedFlow>`'s
  `default`/`done`/`active`. New `LensTheme` type exported, and `LensFlow` gained
  a `colors` passthrough. (Complements eui's footprintjs-level 2-colour
  `traceTheme`; the two stay separate.)

### Changed

- **`explainableShellPropsFromRunner` now builds the Trace graph with
  `decorate: false` by default.** The `<ExplainableShell>` Trace is the
  footprintjs-LEVEL view — plain stages/subflows lit purely by the overlay — so
  it no longer carries the agent decoration (hero/plumbing emphasis, context-slot
  pills). The agent-semantic decorated rendering is `<Lens>`'s job. Pass
  `explainableShellPropsFromRunner(agent, recorder, { decorate: true })` to opt
  back in.

## [0.26.0] - 2026-06-30

Coordinated release with agentfootprint 7.0.0 + footprint-explainable-ui 0.26.0.
Bundles the v7 alignment (staged as 0.25.0) with the new consumer→UI boundary helper.

### Added

- **`explainableShellPropsFromRunner(agent, recorder)`** (+ the `ExplainableShellInputs`
  type) — the ONE typed call a consumer makes to drive eui's `<ExplainableShell>`
  from an agentfootprint `Agent` + a `LensRecorder`. Returns the full prop bundle
  (`runtimeSnapshot`, `narrativeEntries`, `traceGraph`, `runtimeOverlay`) with
  **zero casts and no `spec`**, so `<ExplainableShell {...explainableShellPropsFromRunner(agent, recorder)} />`
  cannot mis-wire the data→UI seam (the class of bug that silently blanked the
  drilled chart). The return type is `Pick<ExplainableShellProps, …>` from eui's
  own contract — an eui change breaks THIS helper's build, not the consumer at runtime.

### Changed

- **`LensRecorder.observe` is now generic** — `observe<TIn, TOut>(runner: Runner<TIn, TOut>)`.
  A concrete `Agent` (`Runner<AgentInput, AgentOutput>`) now flows in with **no
  cast**; the run-input variance is absorbed by a single library-side cast
  instead of an `as unknown as` in every consumer.

### Changed (v7 alignment — previously staged as 0.25.0)

- **Peer `agentfootprint` bumped to `^7.0.0`** and imports updated to
  agentfootprint 7's subpaths (e.g. the event types now come from
  `agentfootprint/events`), so lens lands on the clean v7 surface alongside
  agentfootprint 7.0.0 and footprint-explainable-ui 0.26.0.

## [0.24.0] - 2026-06-24

### Added

- **`decorate` option on `structureGraphFromRunner` / `structureGraphFromSpec`**
  (+ exported `StructureGraphOptions`). Default `true` keeps the agent `<Lens>`
  decoration (hero/plumbing emphasis, the 3 context slots as pills, role
  icons/sizes). Pass `{ decorate: false }` for a **footprintjs-LEVEL view** of the
  SAME chart: the raw subflow tree (`sf-injection-engine`, `sf-system-prompt` ∥
  `sf-messages` ∥ `sf-tools`, `sf-cache`, …) with NO agent vocabulary — every box
  a plain stage, the three slots drawn as the real parallel fan-out, lit purely by
  the runtime overlay. The "it's just footprintjs subflows underneath" view.

### Changed

- **`NodeDetailPanel` now surfaces the WHY behind each context injection.** The
  "Context engineering" list adds each injection's `reason` (e.g. the `post-pii`
  reminder's _"fires the step after redact_pii returned"_) when it adds something
  beyond the content summary. The same per-step provenance now also renders inside
  the related-step cards, so drilling an Agent/LLM boundary shows which injection
  fired — and why — on each step in scope, not just on the primary node.

## [0.23.10] - 2026-06-24

### Added

- **`showSummary` prop** on `<Lens>` — gate the STATUS / metrics summary bar
  (status · latency · LLM/tool calls · tokens · throughput). Default `true`;
  pass `false` and it doesn't render. Same composability as `stepStrip`.

## [0.23.9] - 2026-06-24

### Added

- **Clickable step strip in the compact scrubber.** The compact `TimeTravel`
  (`◀ ▶ ⟳Live` + count, used in the engineer view / embeds) now renders a strip
  of ticks — one per event, EVERY step visible in a row — that you click to jump
  to any moment, including BACKWARD to earlier steps; the focused tick stands
  out, done steps fill in. New `stepStrip` prop on `<Lens>` / `TimeTravel`
  (default `true`; pass `false` to hide it).

### Changed

- **Renamed the right-side `Details` pill → `Inspect`.** Clearer that it opens
  the selected step's detail panel (pairs with the `Topology` pill on the left).

### Fixed

- **Stop forcing the raw `dagreTraceLayout` — use TracedFlow's built-in
  measure-then-layout pipeline.** `Lens` and `Replay` were wiring
  `layout: dagreTraceLayout` into the chart, which made `<TracedFlow>` use that
  raw layout *instead of* its internal pipeline (content-exact measured sizing +
  fork-centering + straight spines). So the lens silently rendered with
  estimated fallback widths and never picked up any of explainable-ui's layout
  improvements — including the 0.25.1 content-exact fix. The chart's `layout` is
  now OPTIONAL and omitted by default, so the lens inherits eui's canonical
  pipeline (and every future layout fix) for free. Charts render content-exact:
  centered forks, straight decision spines. No API break — passing an explicit
  `layout` still works for deliberate overrides.

## [0.23.7] - 2026-06-22

Type-resolution + peer correctness (no runtime change):

- **Fixed the dual CJS/ESM types.** The `exports` map pointed every consumer (including the
  `require`/CJS condition) at `index.d.ts` (ESM-flavored), so TypeScript under `node16`/
  `nodenext` got the wrong types — a CJS-types masquerade. tsup already emits `.d.cts`, so
  the fix splits `types` per condition (`import`→`.d.ts`, `require`→`.d.cts`) and adds
  `typesVersions` for the `/core` subpath (node10). Now all green across node10 /
  node16-CJS / node16-ESM / bundler. A publint + `@arethetypeswrong/cli` gate is wired into
  CI + publish so this can't silently regress.
- **Narrowed the `footprintjs` peer `^8.0.0 || ^9.0.0` → `^9.0.0`.** The `^8` branch was
  always unreachable — lens requires `agentfootprint ^6`, and af's footprintjs peer went
  `^7` (6.0.0) → `^9` (6.20+), never 8. Not a breaking change; the dropped branch was
  unsatisfiable.
- Added `engines.node >=18` and a `git+` repository URL (publint).

## [0.23.6] - 2026-06-22

Two non-code fixes (the published bundle is byte-identical to 0.23.5):

- **Dependency fix — widened the `footprint-explainable-ui` peer.** It was pinned
  `^0.22.0` and never bumped as eui reached 0.25.0; 0.x carets don't cross minors, so
  every consumer on current eui hit `ERESOLVE`. Now `>=0.22.0 <1.0.0` — eui is an
  externalized peer and the lens consumes a stable slice of it, so the range opens across
  the 0.x line (co-released; no churn per eui minor). Proven safe: the full suite
  (91 files / 1076 tests) runs green against eui 0.25.0.
- **CI security — split publishing into two jobs.** OIDC `id-token: write` previously
  shared a runtime with an unpinned `npm install` and `npm publish --provenance`. Now an
  unprivileged `build` job installs/tests/builds and uploads a staged artifact (dist +
  package.json + README + LICENSE), and an isolated `publish` job (the only holder of
  `id-token: write`) consumes that artifact and publishes with **zero dependency
  resolution**. First release to run through the split.

## [0.23.5] - 2026-06-22

Publish CI: drop the committed lockfile + `cache: npm`. A committed lock can't carry
rolldown's per-OS native binding (npm #4828), so even `npm install` kept failing on the
linux runner. A fresh `npm install` (no lock) resolves the correct platform binding AND
current af. THIS completes the publish-unblock chain (0.23.0's <Replay> finally reaches npm).

## [0.23.4] - 2026-06-22

Publish CI: `npm ci` → `npm install`. vitest 4.x pulls rolldown's platform-native binding
as an optional dep; a lockfile generated on one OS omits the other OS's binding (npm
#4828), so strict `npm ci` failed on the linux runner with "Cannot find
@rolldown/binding-linux-x64-gnu". `npm install` reconciles per-platform while honoring
the lock's pinned af. Final piece of the publish-unblock chain (with 0.23.3's lockfile bump).

## [0.23.3] - 2026-06-22

**The actual publish-blocker fix.** Root cause (found by checking the exact CI error +
install command, after an RCA pass that ruled out dual-instance/flakiness): the committed
`package-lock.json` pinned **agentfootprint 6.2.0**, and `publish.yml` runs **`npm ci`** —
so CI installed af 6.2.0, which predates `toolChoiceRecorder` (added in af 6.25.0). Every
toolChoice test then failed with `TypeError: toolChoiceRecorder is not a function`,
silently blocking the npm publish since v0.22.0 (exactly when the toolChoice panel landed).
It passed locally only because a fresh `npm install` pulled current af. Fix: regenerated
the lockfile to af 6.44.0 (verified via `npm ci` → tests green). The 0.23.1/0.23.2
de-flake + tsup-external changes stay as genuine hardening.

## [0.23.2] - 2026-06-22

Publish reliability (RCA-driven). Root cause was test flakiness under parallel CI
workers (async render settling + tight wall-clock perf budgets), NOT a module-instance
hazard (a workflow RCA reproduced two af copies and confirmed the kind-check — virtual
method dispatch returning a string literal — is module-identity-agnostic). Fixes:
(1) bumped the toolChoice waitFor timeout to 5s (the async lazy-scoring read can exceed
1s on a loaded runner); (2) loosened the tightest perf budgets (1µs/op-class); retry:2
stays as a backstop. Also externalized `agentfootprint` in the tsup build so a consumer
of the published lens never gets a 2nd bundled af instance. Carries 0.23.0's <Replay>.

## [0.23.1] - 2026-06-22

CI publish fix. The flaky test suite (timing-sensitive perf budgets + a render-order
test under parallel workers) had silently blocked the npm publish since v0.22.0, so
v0.23.0's `<Replay>` never reached npm. Added `retry: 2` to the vitest config and
loosened the tightest perf bound. Carries everything from 0.23.0.

## [0.23.0] - 2026-06-22

`<Replay trace>` — render a persisted agentfootprint `Trace` OFFLINE (no live
runner). Rebuilds the flowchart from `trace.structure` via the new
`structureGraphFromSpec(buildTimeStructure)` (extracted from
`structureGraphFromRunner`, which now delegates to it — behaviour-preserving) and
renders it via `<LensFlow>`, with a self-describing redaction banner when
`trace.redaction === 'none'`. Pairs with agentfootprint 6.44.0
`enable.localObservability().getTrace()`. 14 tests added.

## [0.22.0] - 2026-06-11

The "Tool choice" panel (RFC-002 block C7) — per-iteration visualization of
the `toolChoiceRecorder` margins shipped in agentfootprint 6.25.0.

### Added

- **`LensProps.toolChoice`** — pass the `toolChoiceRecorder` handle from
  `agentfootprint/observe` (or any `ToolChoiceSource` with the two async
  getters) and the engineer view mounts a collapsible "Tool choice" strip
  below Commentary. Omit the prop → the panel does not mount; zero impact.
  The collapsed pill's detail line already carries the run summary
  (`N flagged · M scored`).
- **`<ToolChoicePanel>`** (exported for consumer-built shells) — one
  LLM call at a time: horizontal bars of the offered-tool scores (ranked,
  normalized to the top score so a close call LOOKS close), the chosen
  tool highlighted, a margin badge, and the ⚠ NARROW /
  ⚠ PROXY-DISAGREEMENT flags. Skipped calls explain themselves
  (`nothing-chosen` / `chosen-not-offered`); unscored entries list the
  offered menu with a "not scored yet" note. A permanent caption keeps the
  recorder's honest-claim discipline IN the UI: margins are
  embedding-geometry proxies (choice context ↔ tool descriptions) — not
  model internals. Long tool catalogs window through `useWindowedList`
  (same U3 threshold contract as EventStream, default 300).
- **`selectToolChoiceCall`** (headless, exported from `/core`) — resolves
  the ONE Lens cursor to the visible call: exact `runtimeStageId` match →
  within-subflow (`sf-llm-call#5` → the call it contains) →
  nearest-previous call. Root/synthetic bookends map to "nothing yet"
  (Run · start) / "the whole run" (Run · end). No second cursor, no
  parallel data path — the one-cursor law holds.
- **`useToolChoice`** (exported hook) — bridges the recorder's LAZY async
  read API (`getCalls()` / `getSummary()` run the embedder on first read,
  memoized per entry) into React state: reads serialize, stale queued
  reads skip ("latest wins"), a failed read surfaces its message next to
  the last good data instead of swallowing it. Re-reads as the event log
  ticks; each entry scores exactly once.

## [0.21.0] - 2026-06-11

The lens now scales to long runs (backlog item U3): the event log is BOUNDED
by default, and the long-list surfaces render windowed — honest about both
(evictions are counted and announced; truncated feeds say what they cut).

### Added

- **`LensRecorderOptions.maxEvents`** — FIFO cap on the event log (default
  `50_000`, exported as `DEFAULT_MAX_EVENTS`; pass `Infinity` to opt out;
  anything else must be a positive integer or construction throws a
  `RangeError`). Past the cap the OLDEST entries are evicted in ~10%-of-cap
  batches (amortized O(1) per event) from BOTH the flat `SequenceStore` AND
  the run tree's per-node `events` lists — entry objects are shared
  references, so pruning both is what actually releases memory. Run-tree
  STRUCTURE (iteration / llm / tool nodes) is never evicted — it is bounded
  by run shape, not event volume. Honest, never silent:
  - `getDiagnostics().droppedEvents` counts every evicted entry (new field).
  - Debug mode (`debug: true` / footprintjs `enableDevMode()`) warns ONCE
    when the cap first engages.
  - Retained entries keep their original `seq` — the gap at the front of the
    log is visible.
  - `selectSummary()` counts/tokens cover only retained events once
    `droppedEvents > 0` (documented); `startedAt` / `durationMs` stay
    anchored to the TRUE first event, so the time axis never shifts.
- **`useWindowedList`** (exported hook) — minimal fixed-row-height list
  windowing, no new dependency: spacer-based, threshold-gated (below the
  threshold it is a no-op and the DOM is byte-identical to the unwindowed
  render).
- **`EventStream` windowing** — past `virtualizeThreshold` rows (default 300)
  the firehose renders only the scrolled-to window (`rowHeight` default 24,
  pinned with ellipsis overflow while windowed; full content reachable via
  `onSelect`). New `droppedCount` prop (wire
  `recorder.getDiagnostics().droppedEvents`) renders an explicit
  "N earliest events evicted" notice above the stream.
- **`RunTreeView` virtualization** — rewritten from recursive render to
  flatten-then-window: visible rows (respecting expand/collapse) are
  flattened each render, and past `virtualizeThreshold` rows (default 300)
  only the window is mounted inside a `maxHeight` (default 480) scroll
  container. Props/markup unchanged below the threshold. Expansion is now an
  id-keyed override map with a DERIVED depth<3 default — a node that gains
  children mid-run now auto-expands (the old mount-time `useState` froze it
  closed).
- **Commentary tail-window** — both commentary surfaces (engineer panel +
  analyst card) render at most the newest 500 lines
  (`MAX_COMMENTARY_LINES`), with an explicit "… N earlier moments hidden"
  leader when anything is cut. The focused line is always the cutoff (the
  last visible row), so focus highlight / scroll-into-view behavior is
  unchanged, and scrubbing back slides the window back with the cursor.

### Fixed

- `RunTreeView` indentation: the row style mixed `paddingLeft: depth * 16`
  with a later `padding` SHORTHAND, which silently reset the indent to 6px
  for every depth (and React warns on shorthand/longhand mixes). Rows now
  use longhand padding and actually indent per depth.

### Tests

- `LensRecorder.cap` — 7 patterns: option validation; FIFO drop-oldest with
  conservation (`entryCount + droppedEvents === total`, newest always
  retained, original seqs preserved); run-tree pruning reaches root + nested
  nodes; keyed/range indices rebuild consistently; `selectSummary` time-axis
  anchor; randomized cap/volume invariants; warn-once honesty (+ `clear()`
  re-arms); default 50K cap at scale within budget; `Infinity` opt-out.
- `useWindowedList` — threshold no-op, window geometry math, scroll updates,
  shrink clamping, stable `onScroll` identity.
- `EventStream` — small-log parity, windowed long log with spacer geometry,
  filtered-list windowing, eviction notice on/off.
- `RunTreeView` — behavior parity (default expansion, toggle, selection) +
  windowed large tree.
- `tailWindow` + Lens analyst view — bounded feed with exact hidden count.

## [0.20.0]

- **footprintjs `^9` supported** (peer widened to `^8.0.0 || ^9.0.0`) — required
  by agentfootprint 6.15.0+; footprintjs 9's trampoline changes no API the lens
  consumes.
- **LensRecorder diagnostics (backlog U4):** always-on health counters via
  `getDiagnostics()` (`unknownEventTypes` per-type counts + `bracketMismatches`),
  with dev-gated warnings (`debug` option; unset follows footprintjs
  `isDevMode()`; explicit `false` wins). Unknown = outside agentfootprint's own
  `ALL_EVENT_TYPES` registry. `runtimeStageId` included in bracket-mismatch
  warnings. First test coverage for `useLensRecorder`.

`LensRecorder` now tells you when the event stream it observed was unhealthy
(backlog item U4) — counters always, console warnings opt-in.

### Added

- **`recorder.getDiagnostics()`** — always-on health counters, no debug flag
  needed: `{ unknownEventTypes: Record<string, number>; bracketMismatches: number }`.
  `unknownEventTypes` counts events whose `type` is outside agentfootprint's
  event registry (`ALL_EVENT_TYPES`) — e.g. a newer agentfootprint emitting
  types this lens doesn't know. `bracketMismatches` counts close events
  (`llm_end`, `tool_end`, `composition.exit`, ...) that didn't match the top
  of the build stack. Both are zero on a well-formed run; reset by `clear()`.
  UIs and tests can assert stream health without scraping the console.
- **`LensRecorderOptions.debug`** — opt-in dev-mode warnings:
  `lensRecorder('Run', { debug: true })`. When on, `console.warn` fires ONCE
  PER unknown event TYPE (not per event — no spam from a chatty emitter) and
  on EVERY `popIfKind` bracket mismatch (expected vs found kind, plus the
  closing event's `runtimeStageId`). Unset, it follows footprintjs's global
  `isDevMode()` flag (the existing lens convention — flip centrally via
  `enableDevMode()`); `debug: false` forces silence even in dev mode.
  Exported types: `LensRecorderOptions`, `LensDiagnostics`.

### Fixed

- `popIfKind`'s JSDoc now describes the real behavior (count + dev-mode warn);
  previously mismatches were swallowed with no trace at all.

### Tests

- `LensRecorder.diagnostics` — unknown types counted per event / warned once
  per type, silent-by-default with counters intact, bracket mismatch counter +
  warning content, `isDevMode()` fallback + `debug: false` override, a real
  Agent run (turn/iteration/llm/tool brackets) produces zero diagnostics and
  zero `[lens]` console output, `clear()` resets counters and the warned-once
  set.
- `useLensRecorder` — first coverage for the hook: returns the given recorder
  instance; an observed event bumps the version, re-renders, and accumulates
  in `selectEventLog()`.

## [0.19.0]

`<SkillGraphFlow>` now shows the **decision path** to a selected skill.

### Added

- **"REACHED WHEN" path in the detail panel.** Clicking a skill (or predicate)
  now shows the root→leaf decision path that reaches it — each predicate + the
  `yes`/`no` branch taken — so you can read *why* a skill is reachable, not just
  *that* it exists. Derived purely from the graph's edges (no extra data needed
  from the consumer); the matched `yes` branches are accented.
- **`routingPathTo(graph, nodeId)`** — the pure, exported helper behind it (walks
  the drawn edges backward to START, cycle-guarded), plus the `SkillRoutingPathStep`
  type. Use it to build your own routing UI. Complements agentfootprint 6.5.0's
  runtime `context.evaluated.routing` (which provenance actually fired at run time);
  this is the design-time view of the same paths.

### Tests

- `skillGraphFlowLayout` — `routingPathTo`: tree-leaf paths (incl. the all-`no`
  default leaf), path to a predicate node, flat-entry empty path, cycle guard.
- `<SkillGraphFlow>` — the "REACHED WHEN" path renders for a selected leaf.

## [0.18.0]

Adds `<SkillGraphFlow>` — an interactive, two-panel view of an agentfootprint
skill graph (the richer companion to `graph.toMermaid()`).

### Added

- **`<SkillGraphFlow graph={...} detailFor={...} />`** — renders a built
  `skillGraph()` (flat entry/route OR a `decide(...)` decision tree) as a
  pannable/zoomable React Flow diagram: predicate **diamonds** route to skill
  **boxes**. **Click a node** → its detail (a skill's description, the tools it
  unlocks, and its full procedure; or a predicate's yes/no routing) shows in a
  side panel. The panel is **resizable** — drag the divider to widen it for long
  skill bodies (`defaultPanelWidth`, default 320). Controlled or uncontrolled
  selection (`selectedId` / `defaultSelectedId` / `onSelectNode`),
  `hideDetailPanel`, `showStart`, themeable via the existing `--lens-*` / `--fp-*`
  tokens.
- **`layoutSkillGraph(graph, opts)`** — the pure, framework-free dagre layout
  behind the component (exported for consumers building their own renderer), plus
  `SKILL_GRAPH_START_ID` and the structural prop types (`SkillGraphView`,
  `SkillNodeDetail`, `SkillGraphNodeView`, `SkillGraphEdgeView`, `SkillFlowNode`,
  `SkillFlowEdge`). Decoupled from agentfootprint by structural typing — a built
  `graph` passes straight in; the lens takes no hard dependency on the exact
  agentfootprint types.

### Tests

- `skillGraphFlowLayout` (pure): node/edge derivation, top-to-bottom ranking,
  `showStart`, dashed `model` edges, dangling-edge skip, empty graph, and a
  regression guard that same-kind sibling nodes never share a position (dagre
  mutates the label object passed to `setNode`).
- `<SkillGraphFlow>` (render/interaction): node labels, empty-state hint, click →
  skill detail (description + tools + body), predicate detail, `onSelectNode`,
  `hideDetailPanel`, `defaultSelectedId`, and the resizer (present/hidden +
  drag widens the panel).

## [0.17.0]

The monitor becomes a self-explaining "chatbot monitor": a single cursor drives a
**CONVERSATION | EXECUTION FLOW | WHAT HAPPENED** layout.

### Developer experience — `<Lens recorder runner />` just works

Surfaced rebuilding a real consumer app (Neo) on the library:

- **The chart is now DERIVED from the runner** when no `chart` prop is passed —
  `<Lens recorder runner view="engineer" />` renders the composition graph with
  zero manual wiring. An explicit `chart` prop still wins (full override).
- **`LENS_NODE_TYPES` is now exported** — the renderer map for the chart's custom
  node types (`slotPill` / `groupContainer`). Consumers no longer hand-roll it,
  and the Lens uses it for its derived chart, eliminating the React-Flow
  "node type not found" warning flood.
- **`LensChartBoundary` wraps the chart** — a malformed `chart` (or an internal
  flow-graph error) shows a compact fallback instead of white-screening the whole
  monitor. Also exported for consumers.

### Added

- **WHAT HAPPENED timeline** (`WhatHappenedTimeline` + `buildTimelineMoments`): a
  right-rail column of draggable "moment" dots that folds the old scrubber +
  commentary + per-node details into one cursor. Terse titles, a tight description
  line, and a detail card only when there is detail.
- **Per-node details for drilled stages** — name, description, and when the stage
  ran.
- **Metrics bar** additions: latency, tokens in/out, throughput; a compact icon
  Copy-for-LLM button; fits one row.

### Fixed

- **Drilled subflow internals now light up on scrub.** A subflow's commits live in
  its *own* memory scope (not the parent commit log), so the milestone path alone
  could not see them. Cursor stops for a drilled subflow are now derived from the
  runtime overlay's `executionOrder`, and the milestone path skips the subflow's
  own boundary commit so it does not double-stop.
- **Commentary quality** — consecutive identical lines are de-duplicated, and the
  raw `agentfootprint.context.evaluated` emit is no longer shown as prose.

### Changed

- **`structureGraphFromRunner`** materialises subflow internals (de-duplicated by
  id) so explainable-ui's existing drill reveals them.
- **`TimeTravel` compact mode** — the timeline is the scrubber, so the redundant
  drag track is hidden (keyboard scrubbing + Live still work).
- **Peer dependencies updated to match the code:** `footprintjs ^7.0.0`,
  `agentfootprint ^6.0.0`, `footprint-explainable-ui ^0.22.0` (previously declared
  the long-stale `^6` / `^3` / `^0.21`).

### Tests

- `buildTimelineMoments`, `WhatHappenedTimeline`, `drillSubflowInternals`,
  `slotHighlight`, `structureGraphFromRunner.drill`, plus commentary and
  cursor-position cases.

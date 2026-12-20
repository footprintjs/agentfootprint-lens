# Honesty Lens projection

`projectHonestyTurn` is the headless reading for one recorded answer. A host passes the original ordinal of the turn’s `agent.turn_start` event and, for replay, the inclusive ordinal of the selected event.

```ts
import { projectHonestyTurn } from 'agentfootprint-lens/core';

const turn = projectHonestyTurn(recording, {
  startEventIndex: turnStartOrdinal,
  throughEventIndex: selectedEventOrdinal,
});
```

The trust line quotes the standing's meaning from the recorded assessment and distinguishes a recorded “Not assessed” from a rewind before assessment. The five steps show the response outcome, standing, checks, tool activity and supplied context. Tool rows keep request, execution and outcome separate. They join entry and settlement facts by the recorded call occurrence at the selected event's exact log position. An unreadable ledger leaves stream evidence available. A denied result only contributes the fixed refusal sentence.

Each step returns at most five rows and the number of remaining rows. Addressed rows retain their original event ordinal and any recorded source position. Sentence marks describe the absence of a recorded sentence-level link. Paragraph spacing survives splitting. A completed response alone carries no delivery confirmation.

The reader refuses a recording over 50,000 events or an answer over 131,072 UTF-16 units or 4,096 sentences. It reads saved data without calls, browser state or React. The two [producer fixtures](__fixtures__/README.md) exercise a coverage gap and a schema retry.

The tool ledger admits detached plain recording values before folding. The shared
cursor keeps native structured-clone state. The response reader resolves a
redaction marker using the selected run's snapshot and leaves it ambiguous when
that run's recorder evidence is missing.

The panel reasons retain the recorded assessment order. A row links to the reason's position in the assessment event. When the exact terminal prefix can be read, the producer's saved assessment fold supplies the corresponding witness, declared words and failure category. The reader avoids the final snapshot's shared state when replay selects an earlier turn. Missing witnesses leave the recorded reason text.

## Recorded verifier decisions

A completed turn can carry `turn.verification` when the saved Final branch
contains native decision commits. Each stage addresses the original local
commit and one admitted answer check. A stage records the decision after
comparison and permission checks have settled. Its timestamp does not
measure comparison time. “Supported” describes agreement with evidence
made available to that check. It makes no claim about the outside world.

The reader binds the recorded answer, standing and assessed turn to the
same Final invocation. Missing, masked, conflicting or unsupported links
leave the trace unavailable. A genuinely unreachable check remains
unverified alongside any admitted comparisons. Earlier recordings continue
to show the existing turn summary. See the [panel example](../../react/honesty/README.md).

## Recorded investigation

When an authorized assessment includes a version 1 `investigation` summary,
`projectHonestyTurn` can return `turn.investigation` for that finding. It
reads the selected `agentfootprint.answer.assessed` payload. Once the turn
ends, the terminal `answerAssessment` owns the result. A missing terminal
copy, conflicting summaries, refusal or unreadable final answer leaves the
summary unavailable. A masked route, malformed turn index, fatal error
or interruption by the next turn also retires the summary. When both
copies carry source positions they must follow the same Final invocation
in order. The existing standing remains independent.

A host with a separate approved summary can call
`readInvestigation(summary)` from `agentfootprint-lens/core`. It returns a
detached, frozen copy of five fields or `undefined`. The vocabulary covers
the schema version, context status, hypothesis category, evidence outcome
and finding correction. Only an active context can support a match or a
complete absence within the requested scope.

Authorize the summary for each viewer and cursor position before passing it
to Lens. Reading the categories cannot authenticate a recording, identify
which source influenced a model, or establish whether an answer was
delivered. The [React example](../../react/honesty/README.md#replay-one-finding)
renders a summary without adding an event to the recording.

## Finding review

Call `readFindingReview(projection, authorized)` from `agentfootprint-lens/core`.
The host authenticates the saved decision and verifies the selected fact,
revision, proof and viewer before passing the display projection. Keep those
identifiers and the reason for any refusal in the host. A record cannot grant
access to itself. Only a separate `true` admits a read.

The reader returns a frozen copy of one version 1 review. Each attempt
records a claim, evidence category, branch and outcome. Only a request to
revise permits a second attempt, using the same evidence category. The
optional `stopped` field records whether the check stopped before or during
review. A stopped check must have an empty attempts list, even after a
revision request.

Missing or extra fields, inconsistent decisions, older investigation
summaries and withdrawn access yield `undefined`. A structurally consistent
substitution requires the host's integrity check. Lens never reconstructs
a missing decision. A request for a replacement alone leaves its arrival
and the final delivery unknown.

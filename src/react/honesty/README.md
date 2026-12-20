# Honesty Lens panel

`HonestyLensPanel` presents the standing, sentences and steps from the existing
`projectHonestyTurn` reader. The host supplies the selected `turn` and its
`turnKey`. Use a key unique to that turn in the host, such as the recording ID
and the ordinal of the turn-start event. Keep it stable as the event prefix
changes or the live turn receives new events. Selecting a different key starts
the new turn with its own disclosure and step selection. The panel passes an
exact reason or step address back on “Inspect this step”. The host owns navigation and where to show the record. Opening, closing or switching
between the panel’s steps does not change the underlying replay cursor.

Known and consistent turns start folded. “Not sure” and “Ask” open on
“How far to trust it”. Updates to the same turn follow its recorded standing
until the reader opens or closes the panel. After that, the reader's choice
and focus carry through updates to that turn. Sentence buttons open
“What was checked” and keep the recorded evidence note. All output is rendered as text.

## Inspect and return

Use `HonestyLensRoundTrip` from `agentfootprint-lens` when the answer and
the evidence view share a cursor. Pass the controller from `useSharedCursor`
and render the host's Why or Flow view with that same controller. The renderer
also receives the admitted event address. Supply `getAnswerScroller` when a
nested host owns scrolling.

```tsx
import { HonestyLensRoundTrip, useSharedCursor } from 'agentfootprint-lens';

const shared = useSharedCursor(recorder);

<HonestyLensRoundTrip
  turnKey={turnKey}
  turn={turn}
  cursor={shared}
  renderEvidence={(address) => <RecordedEvidence shared={shared} address={address} />}
/>
```

Inspect opens when the saved address resolves to an exact source prefix.
An event without a position leaves the answer open and reports that the
position is unavailable. Back restores the answer's step, sentence, scroll
and focus. If the shared cursor moved during inspection, Back keeps the
new position and offers “Return to original step”. Keep the key stable for
the same recording and turn. A different key discards the prior return point.

## Inspect native verifier decisions

Read the projected turn and chart from the same saved run. Keep the snapshot,
events and build-time structure together. Pass the event index of the selected
turn start. Under a redaction policy, a missing answer or a hidden decision may
leave the verifier view unavailable.

```tsx
import { useMemo } from 'react';
import {
  Lens, observeRecording, projectHonestyTurn, useSharedCursor, type Recording,
} from 'agentfootprint-lens';

export function VerificationReplay({ recording, startEventIndex }: {
  recording: Recording;
  startEventIndex: number;
}) {
  const { recorder, runner } = useMemo(() => observeRecording(recording), [recording]);
  const shared = useSharedCursor(recorder, recording.snapshot);
  const turn = useMemo(() => projectHonestyTurn(recording, { startEventIndex }),
    [recording, startEventIndex]);
  if (!runner || !turn.verification) return <p>No recorded verifier decisions.</p>;
  return <div style={{ height: 480 }}>
    <Lens recorder={recorder} runner={runner} verification={turn} shared={shared} />
  </div>;
}
```

Keep the `useSharedCursor` owner mounted and pass that same controller to
the execution and verifier views. The verifier reader checks that the
controller belongs to this recorder. A manually assembled controller or
a replaced `moveTo` cannot establish that link. Other views still accept
their usual controllers.

Selecting a verifier or the assessment keeps its exact invocation, runtime
stage and local commit. A coarser timeline can show the enclosing Final
step. Visiting that timeline preserves the child decision, even when a
filter hides the enclosing step. Moving the timeline to the parent alone
does not select a particular check. Set `theme.current` to style the
selected stage in both views.

On a prefix-only recording, Lens uses the exact source position.
“Inspect evidence” opens the report commit for
a linked artifact and lists only its reference number. A comparison can
also use in-memory evidence without an artifact link. Narrow panes and
longer branches show the same decisions as a list. Omit `verification`
for the normal Lens view.

## Replay one finding

Open **What was checked** in `HonestyLensPanel` to inspect an available
`turn.investigation`. It follows the selected turn and event prefix.
The four steps show the recorded context status, hypothesis, evidence and
outcome. An updated finding reflects the result of a further check. The
summary leaves correction authorship open.

If the host supplies the summary separately, load Lens when the reader
opens the investigation. In this example `approvedSummary` is the single
authorized `investigation` field from the host's review result.

```tsx
const { InvestigationReplay, readInvestigation } = await import('agentfootprint-lens');
const investigation = readInvestigation(approvedSummary);
root.render(investigation
  ? <InvestigationReplay investigation={investigation} theme={{ mode: 'light' }} />
  : null);
```

Clear the previous view when the viewer, cursor or permissions change.
Pass only the newly approved summary. Keep source records and access checks
in the host. The component uses the same theme tokens as Lens and displays
fixed labels without executing a tool, changing the recording or moving
the cursor.

## Finding review

Use this standalone view when your host retained the actual decisions for
the selected finding. It shows the declaration, observation, rule and
outcome for each reviewed draft. A stopped check shows its phase only.

```tsx
import { FindingReviewReplay } from 'agentfootprint-lens';

export function ReviewPanel({ projection, permitted }: {
  projection: unknown;
  permitted: boolean;
}) {
  return <FindingReviewReplay review={projection} authorized={permitted} />;
}
```

Verify the saved record, the selected fact and revision, and the viewer's
access in the host. Send only the [display projection](../../core/honesty/README.md#finding-review).
Pass `authorized={false}` and clear the previous record while a new selection
or permission check is pending. Keep diagnostics and business data in the
host. A missing or invalid record renders nothing. Older summaries still
use `InvestigationReplay`. Viewing the review performs no lookups.

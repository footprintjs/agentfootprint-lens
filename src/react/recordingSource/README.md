# Lazy recorded sources

The controller composes Explainable UI's public `createRecordingSource` with
one observed Lens recorder and a stable replay runner. Native code owns exact
child admission, deduplication, cancellation, retained evidence and preparation.
The recorder is refreshed from an admitted snapshot; event history is not
replayed when a child arrives. The creator disposes the source. View hooks
unsubscribe and cancel only their own pending request.

`types.ts` is the structural data port accepted by Lens; its ordinary root
entry keeps working with earlier renderer peers. The optional
`agentfootprint-lens/recording/react` door requires Explainable UI 1.0.1 or
newer. Its data-only codec is on `/recording`, with no React or renderer runtime.
The host's existing SharedCursor remains the only address owner. A pending
scope never reads as the previous one, and loading completion does not move
that address. Exact recorded invocation choices disambiguate repeated mounts.

A child reply may carry `payloads` (the invocation's sub-flow entry and exit
payloads, when the recording stores them with it). The controller takes that
member out and admits it separately. Equal, immutable history values can
share storage within a single renderer read. The original order, coordinates,
child graph and narrative remain available. Nothing is shared between reads.

By default, opening a path past the 64-child limit prepares a second window
from the same checked descriptor. The host reauthorizes every required child
on the previous path, visible Lens paths and new path. Lens switches only
after admission succeeds. Other paths are loaded again on demand. Failed or
cancelled navigation keeps the original window. If the retained and requested
paths cannot fit together, loading fails explicitly. A host that specifies
`maxCachedSubflows` keeps the original fixed limit and refusal behavior.

Views read payloads apart from the renderer: `loadPayloads` calls the host's
`loadSubflow` directly and keeps only the admitted payloads in this package's
own store (`payloadCache.ts`), never the result, so the renderer's limited set
of loaded children (`maxCachedSubflows`, at most 64) stays for the person's own
drills. A view holds what it shows with a signal: a held entry is never
evicted, a read nobody holds is cancelled, and at most `maxCachedPayloads`
(default `MAX_CACHED_PAYLOADS`, 64) entries stay once no view holds them. A
failed read stays failed (and is shown so) while it is kept. A payload is kept
only from the requested invocation's own reply (`payloadCache.ts ·
replyBelongsTo`: its result's `subflowId`, and its log address's last mount
when it has one); another invocation's reply is a failed read. Payloads from an
explicit child load's reply go into the same store once the renderer admits
that child, never when it refuses it. A view (`useHeldPayloads`) holds its new
set before it releases the old, and the store waits one task before it cancels
an unheld read, so a read two views share, or a StrictMode double effect, is
never cancelled and restarted. A payload read fetches the host's whole child
reply to keep only its payloads (no payloads-only route exists); a signal that
never aborts holds its payloads for as long as the source lives.
`maxCachedPayloads` must be a whole number of at least 1. `useStepPayloads` turns the
base row's marks and that store into the one payload reader
(`core/subflowPayloads`) and holds the invocations a view shows.

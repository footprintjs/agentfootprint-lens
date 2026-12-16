# Native recording source codec

This is the pure storage/wire boundary for the optional lazy Lens source. It
imports public Foottrace ID helpers and the existing descriptor-based JSON owner;
it imports no React, viewer runtime, provider, storage client or replay executor.
The host must authorize its stored recording before calling these functions.

`projectRecordingSource` accepts a parsed native recording and returns the fixed
`agentfootprint-lens.recording-source/v1` DTO. It detaches every original root
field, event and chart field while omitting only `snapshot.subflowResults`.
The original recording remains untouched. A metadata walk discovers exact mount
runtime IDs through `executionTree` and each selected unit's
`treeContext.stageContexts`, following native `next` and `children` links.

Each manifest address contains an array of exact ancestor mount runtime IDs, its
mount ID, the recorded subflow ID and only an actually present native snapshot
`runId`. Runtime IDs are admitted by public Foottrace parsing/building helpers.
Only the root map's exact runtime key can supply a complete native unit. Static
aliases, labels, latest-definition values and guessed ancestry never resolve a
request. Missing exact units decline the lazy lane as unsupported; duplicate or
ambiguous addresses decline the whole lane, rather than publishing a partial
manifest. Legacy readers remain a separate host choice.

`readRecordingSubflow` checks the requested address against that same original
recording and owns only its selected complete unit. All native fields, state,
history, read/write provenance and source metadata remain unchanged. It does not
copy all sibling value payloads. Deep JSON validation of a child body happens
when that child is read; a manifest is not a claim that every body was readable.
Unsafe or oversized selected data returns a closed unavailable result, never a
truncated replacement. Getters, coercion and `toJSON` are not invoked.

`reply.ts · readRecordingSubflowPayloads` admits a child reply's optional
`payloads` member (the base-part design's child reply): `{ entry?, exit? }`,
at least one side, each `{ status: 'ready', value }` or `{ status:
'unavailable', reason }` (a code: lower-case letters, digits and hyphens, at
most 64, so it cannot forge lines in a copy). Values are copied and frozen under one budget with the
ordinary depth limit of 100; any other shape refuses the whole member. The
server codec's own `readRecordingSubflow` reads a whole recording, whose
payloads stay in the base row, so it never adds `payloads`.

Provided native `logAddress` paths must match the exact ancestor mounts. When
the root provides a native log owner, a child's provided owner must agree.
`logRunId` is not inferred from the engine snapshot's `runId`: a resumed leg can
keep an earlier log owner. Missing legacy log addresses stay missing; no address,
base, receipt or read coverage is synthesized.

`readRecordingSourceRoot` admits an already projected wire DTO, whose omitted
child map is intentional. It checks its fixed schema, root mount membership,
unique manifest addresses and complete ancestor prefixes. It rejects an embedded
full map before copying payloads. Actual nested ancestry is additionally checked
against the stored original on child reads and by the native client when units
arrive. Returned JSON is detached and frozen, with no mutable input aliases.

Bounds are independent: at most 4,096 invocation descriptors, 128 path components,
8,192 total path characters and 4,096 characters per source name. Metadata walks
spend at most 200,000 items. The root allows 200,000 ordinary JSON nodes,
200,000 for the event list and 200,000 for the snapshot commit list, with
a combined maximum of 400,000 nodes. Only arrays at those exact root paths
receive a separate allowance. Each selected child retains its 200,000-node
limit. Every read shares one 64 MiB string and key allowance and the same
depth checks across its sections. Crossing a limit refuses the entire read.
The viewer's separate 64 concurrent child cache does not cap manifest length.

A sequence of stages is not depth. The execution tree nests one JSON level per
executed stage through `next`, so depth 100 used to cap a run's length. At the
tree's two places only, named by their full schema path in `fields.ts`
(`recording.snapshot.executionTree` in a root DTO, `treeContext.stageContexts`
in a child unit; `ROOT_TREE` and `CHILD_TREE`), the owner reads stage nodes with
an explicit stack. Depth counts inside one stage and one level per `children`
step; `next` adds none. Every stage, array and value still spends the one node
budget. A path of more than `MAX_STAGE_CHAIN` (1,000) stages from the tree's root,
along `next` and `children`, is refused as `recording-limit`. A key named `next`
anywhere else, or a tree copied to another place, keeps depth 100. So an owned
reply nests at most about 1,100 JSON levels, which JSON text, `structuredClone`
and `postMessage` carry on Node 22 (they fail near 2,000);
`stageChainSerialization.test.ts` pins that on the deepest admitted root and
child replies.

Known limits of these bounds:
- The carrying margin was measured at an empty stack. On Node 22.16,
  `structuredClone` of a `next` chain works up to about 1,882 levels there, but
  a 1,100-level reply fails once about 3,640 frames are already on the call
  stack (about 5,171 on Node 24.21). `JSON.stringify` carries 2,000 levels even
  with 4,000 frames in use. Clone or post an admitted reply from a shallow
  stack, such as an async handler.
- Keys count against the 64 MiB string budget as UTF-8 bytes, as string values
  do, at a tree place as everywhere else; this was already the rule before the
  tree places, and is now tested.
- A stage node shared by two places of one tree (only possible for an
  in-memory value, never for JSON) is refused; the plain walk used to admit it
  within depth 100.

Tests use the recorded native turn (25 exact root units), actual nested native
FlowChart execution, repeated mounts with stale aliases, resumed log identities,
getter/cycle/class/sparse input, immutable ownership and exact refusal bounds.

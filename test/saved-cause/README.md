# Saved cause fixtures

Run `node test/saved-cause/generate.mjs --check` with the source lock to
compare the recorded tool replies with the installed public
`traceCauseTools` and `callTraceTool`. Omit the flag to regenerate these
synthetic graph cases. Older supported peers consume the checked-in JSON
without needing the newer server API.

`indexed-output.json` records a separate integration with an indexed saved
AgentFootprint run. A deterministic provider returned a single answer.
The host saved a packed recording in parts with reads-prefix provenance and
the trust-boundary recorder. It reopened the index under the same scope,
returned discovery with the latest writer of `llmLatestContent` as a host
target, then asked `root_cause` for that exact node with `includeBackward`.
The query returned seven recorded links and incomplete evidence.
The sample contains record addresses and evidence references only.

The Foottrace 4.2.0 job runs `node test/saved-cause/check-reader.mjs`
with AgentFootprint 22.1.1. It reads the generator's JSON from standard output
and checks all seven replies. Only the three known `candidateEvidence`
arrays may differ. The ordinary source check still compares every byte
of the original fixture. Neither check rewrites the fixture.

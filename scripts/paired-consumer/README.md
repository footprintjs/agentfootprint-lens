# Verify a paired installation

The Node 22 and 24 source jobs use `verify-current.mjs` after checking the
original Node 22 archive. The expected runtime and renderer identities come
from the source lock. A separate strict installation checks the Lens package,
replays a recording in both module formats and then removes the temporary
directory. The earlier renderer matrix retains its own lock.

## Check an exact AgentFootprint version locally

Use a clean source checkout. Keep the committed lock intact and build the release artifact with the ordinary development pins. Test each agent version in a new temporary directory. The public Lens archive goes in that directory unchanged.

1. Run `npm ci --strict-peer-deps`, `npm run build`, the ordinary package checks and `node --test scripts/paired-consumer/*.test.mjs`.
2. Set `LENS` to the source directory and set `AGENT` to one exact stable version, starting with `21.0.0`. Put a matching Lens tarball in the temporary directory with `npm pack --ignore-scripts --pack-destination "$CONSUMER"`. For registry verification use the independently validated published archive instead. Check its manifest and hash before accepting it.
3. In the temporary directory run `node "$LENS/scripts/paired-consumer/profile.mjs" "$AGENT" > package.json`. Run `npm install --strict-peer-deps --ignore-scripts --package-lock-only` and then `npm ci --strict-peer-deps --ignore-scripts`. This selects the archive in the current directory by filename.
4. Supply a JSON object at `RECEIPTS` keyed by the names of the agent, renderer, engine, reader and Lens packages. Each value is the SHA-512 integrity string measured from the trusted archive independently of the consumer lock. Run `node "$LENS/scripts/paired-consumer/check-stage.mjs" "$AGENT" "$RECEIPTS" > expected-cohort.json`. The check compares exact pins, lockfile archive identities, installed versions and the complete unmodified Lens manifest. It cannot authenticate the supplied evidence.
5. Copy `scripts/check-packed-peers.mjs` and `scripts/check-native-recording.mjs` from Lens to this consumer and execute each there with Node. Check the one shared reader, both module formats and replay. Keep the measured lock, package digests and results together for that run.

Repeat for 21.4.0, 21.4.1, 21.12.0 and 22.0.0. The 21.4.0 profile uses
FootPrintJS 14.11.0 with Foottrace 3.4.0. The other three use FootPrintJS
15.0.0 with the same reader. To check Foottrace 4.2.0, select AgentFootprint
22.1.1. This profile uses FootPrintJS 15.3.0 and Explainable UI 4.2.0.
To check FootPrintJS 17.0.0 with Foottrace 4.6.3, select AgentFootprint 22.1.3.
The AgentFootprint 22 jobs test 22.0.0, 22.1.1 and 22.1.3 on Node 22 and 24. Match the workflow commit and package
integrity to the reviewed source and release receipts before using the results.

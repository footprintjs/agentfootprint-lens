# Renderer compatibility lock

This private fixture keeps the same AgentFootprint 15.0.0, FootPrintJS 14.0.0
and Foottrace 2.3.2 archive identities as the earlier source lock. Older
renderers require the 2.x reader. The source build now uses Foottrace 3.

CI installs this lock separately and checks the registry archives against the
installed files. The renderer matrix consumes those verified archives and the
one Lens package built in the source job. Each renderer runs with React 18
and 19 on Node 22 and 24. The two locks have distinct evidence directories.

Run `node --test scripts/compat/renderer-floor/identity.test.mjs` at the repo
root to check that each lock accepts its own versions and rejects the other.

import { defineConfig } from "tsup";

export default defineConfig({
  // Existing React and headless doors retain their peer floor. The pure
  // /recording transport codec and opt-in /recording/react native-source
  // feature have separate entries so server readers never load React/EUI.
  entry: {
    index: "src/index.ts",
    triage: "src/triage/index.ts",
    core: "src/core/index.ts",
    why: "src/why/index.ts",
    skillgraph: "src/skillgraph/index.ts",
    context: "src/context/index.ts",
    recording: "src/recording/index.ts",
    "recording-react": "src/recording/react.ts",
  },
  format: ["esm", "cjs"],
  dts: true,
  sourcemap: true,
  // Peer deps must NOT be bundled — consumers provide them. This also
  // ensures FootprintTheme context (if reintroduced) is the same module
  // instance in both packages so theme tokens propagate transparently.
  // `footprintjs` (+ subpaths /trace, /advanced) is a peerDependency too —
  // it MUST be external, else a stale copy of e.g. `walkSubflowSpec` gets
  // baked into the lens bundle and ignores the consumer's footprintjs version.
  external: [
    "react",
    "react-dom",
    "footprint-explainable-ui",
    "@xyflow/react",
    /^footprintjs(\/|$)/,
    // Record readers and path helpers have one consumer-provided owner too.
    /^foottrace(\/|$)/,
    // agentfootprint (+ subpaths /observe, /trace) is a peerDependency — it MUST be
    // external. Bundling a copy would give a CONSUMER of the published lens two
    // distinct agentfootprint instances at runtime (cross-instance `instanceof` /
    // brand checks then silently fail). Matches the footprintjs rule above.
    /^agentfootprint(\/|$)/,
  ],
  esbuildOptions(options) {
    options.jsx = "automatic";
  },
});

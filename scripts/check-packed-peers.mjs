// Copy this file into the isolated consumer after installing the packed Lens.
// Its imports must resolve there, never against the repository's devDependencies.
import assert from 'node:assert/strict';
import { createRequire, register } from 'node:module';
import { existsSync, readFileSync, realpathSync } from 'node:fs';
import { dirname, join } from 'node:path';

// Node has no CSS loader. Ignore only stylesheets, for both module formats;
// missing exports and every other loading/runtime error must fail this check.
register(`data:text/javascript,${encodeURIComponent(`
  export async function load(url, context, nextLoad) {
    if (url.endsWith('.css')) {
      return { format: 'module', source: '', shortCircuit: true };
    }
    return nextLoad(url, context);
  }
`)}`);
const require = createRequire(import.meta.url);
require.extensions['.css'] = () => {};

const surfaces = {
  'agentfootprint-lens': ['Lens', 'Replay', 'observeRecording'],
  'agentfootprint-lens/core': ['LensRecorder', 'observeRecording', 'buildGroups', 'datasetTimeAxisOf'],
  'agentfootprint-lens/why': ['WhyLens'],
  'agentfootprint-lens/skillgraph': ['SkillGraphDebugger'],
  'agentfootprint-lens/context': ['ContextView'],
  'agentfootprint/observe': ['BoundaryRecorder'],
  'footprintjs/trace': ['SequenceStore', 'KeyedStore', 'walkSubflowSpec'],
  'foottrace': ['CommitRangeIndex', 'stateAt', 'timeTravel', 'tagStops', 'sliceForKey'],
  'foottrace/paths': ['pathSegments'],
  // Every renderer value imported by Lens. ESM also checks named imports in
  // the packed JS, so adding a new unavailable import fails without this list.
  'footprint-explainable-ui': ['coolDark', 'coolLight', 'tokensToCSSVars'],
  'footprint-explainable-ui/flowchart': [
    'GroupContainerNode', 'SlotPillNode', 'StageNode', 'TracedFlow',
    'collapseTraceGraph', 'createDagreTraceLayout', 'createTraceRuntimeOverlay',
    'createTraceStructureRecorder', 'overlayFromSnapshot',
  ],
};

const snapshot = {
  commitLog: [
    { idx: 0, runtimeStageId: 'read#0', stage: 'Read' },
    { idx: 1, runtimeStageId: 'answer#1', stage: 'Answer' },
  ],
};
const structure = {
  id: 'read', name: 'Read', type: 'stage',
  next: { id: 'answer', name: 'Answer', type: 'stage' },
};

// Every participant that depends on Foottrace resolves the same physical owner.
const canonicalRecord = realpathSync(require.resolve('foottrace'));
const lensRequire = createRequire(require.resolve('agentfootprint-lens/core'));
const canonicalEngine = realpathSync(require.resolve('footprintjs'));
for (const owner of [lensRequire, createRequire(require.resolve('agentfootprint'))]) {
  assert.equal(realpathSync(owner.resolve('footprintjs')), canonicalEngine,
    'the consumer, Lens and AgentFootprint must share one physical FootPrintJS');
}
assert.equal(realpathSync(lensRequire.resolve('foottrace')), canonicalRecord);
for (const name of ['agentfootprint', 'footprintjs', 'footprint-explainable-ui']) {
  // Flow Lens does not export package.json. Walk from its real public entry,
  // not an assumed node_modules location or a bypass of its exports contract.
  let directory = dirname(realpathSync(require.resolve(name)));
  let manifest;
  while (true) {
    if (existsSync(join(directory, 'package.json'))) {
      const possible = JSON.parse(readFileSync(join(directory, 'package.json'), 'utf8'));
      if (possible.name === name) { manifest = possible; break; }
    }
    const parent = dirname(directory);
    assert.notEqual(parent, directory, `cannot locate ${name}'s manifest`);
    directory = parent;
  }
  if (manifest.dependencies?.foottrace || manifest.peerDependencies?.foottrace) {
    const peerRequire = createRequire(require.resolve(name));
    assert.equal(realpathSync(peerRequire.resolve('foottrace')), canonicalRecord,
      `${name} and Lens must share one physical Foottrace`);
  }
}
console.log('The consumer, Lens and every record-dependent engine peer share one physical Foottrace');

for (const [format, load] of [
  ['ESM', (specifier) => import(specifier)],
  ['CJS', (specifier) => require(specifier)],
]) {
  const modules = {};
  for (const [specifier, names] of Object.entries(surfaces)) {
    const loaded = await load(specifier);
    for (const name of names) {
      assert.notEqual(loaded[name], undefined, `${format}: ${specifier} must export ${name}`);
    }
    modules[specifier] = loaded;
  }

  // Use the installed peer's real exports, never a mock. The matrix's native
  // 9.116.0 floor predates all three time-axis methods. A narrower browser
  // import must preserve that synchronous, honest fallback in both formats.
  const agent = await load('agentfootprint');
  const { datasetTimeAxisOf } = modules['agentfootprint-lens/core'];
  const rawAxis = { column: 'at', unit: 'iso', aggregate: 'raw' };
  const meta = { timeAxis: rawAxis };
  const rows = [{ at: '2026-10-09T12:00:00Z' }, { at: 'not a timestamp' }];
  assert.deepEqual(datasetTimeAxisOf({}), { status: 'absent' });
  if (require('agentfootprint/package.json').version === '9.116.0') {
    for (const name of ['readTimeAxis', 'describeTimeAxis', 'normaliseInstants']) {
      assert.equal(agent[name], undefined, `${format}: the native floor has no ${name}`);
    }
  }
  const axisView = datasetTimeAxisOf(meta, rows);
  if (typeof agent.readTimeAxis !== 'function') {
    assert.deepEqual(axisView, { status: 'unjudged', raw: rawAxis });
    assert.equal(axisView.raw, rawAxis, `${format}: preserve the unjudged declaration`);
    console.log(`${format}: native older-peer time-axis absence returns unjudged, not a validation claim`);
  } else {
    const reading = agent.readTimeAxis(meta);
    assert.equal(reading.status, 'declared');
    assert.equal(axisView.status, 'declared');
    assert.deepEqual(axisView.axis, reading.axis);
    assert.equal(axisView.summary, agent.describeTimeAxis(reading.axis));
    const oracle = agent.normaliseInstants(rows, reading.axis);
    assert.equal(axisView.values.status, oracle.status);
    assert.equal(axisView.values.placed, oracle.points?.length ?? 0);
    assert.equal(axisView.values.clockUnknown, oracle.status === 'instants' ? 0 : oracle.count);
    assert.deepEqual(axisView.values.counts, oracle.counts);
    const malformed = { timeAxis: { column: 'at', unit: 'unsupported' } };
    assert.deepEqual(datasetTimeAxisOf(malformed), agent.readTimeAxis(malformed));
    console.log(`${format}: time-axis declaration, summary, values and refusal match the installed library`);
  }

  // AgentFootprint 9 creates a FootPrint index; AgentFootprint 10 creates a
  // Foottrace index. The published reader must accept both, including a
  // query-only view, without depending on either class's constructor identity.
  const { BoundaryRecorder } = modules['agentfootprint/observe'];
  const { CommitRangeIndex } = modules['foottrace'];
  const { buildGroups } = modules['agentfootprint-lens/core'];
  for (const [owner, index] of [
    ['AgentFootprint', new BoundaryRecorder().boundaryIndex],
    ['Foottrace', new CommitRangeIndex()],
  ]) {
    index.open({
      type: 'run.entry', runtimeStageId: '__root__#0', subflowPath: [], depth: 0, ts: 0,
    }, 0);
    const child = index.open({
      type: 'subflow.entry', runtimeStageId: 'work#1', subflowPath: ['work'],
      subflowId: 'work', subflowName: 'Work', depth: 1, ts: 1,
    }, 2);
    index.close(child, 5);
    const groups = buildGroups(index);
    assert.deepEqual(
      groups.map((group) => [group.runtimeGroupId, group.parentGroupId, group.closesAtCommitIdx]),
      [['__root__#0', undefined, undefined], ['work#1', '__root__#0', 5]],
      `${format}: the public group reader accepts ${owner}'s real boundary index`,
    );
    assert.deepEqual(buildGroups({
      enclosing: index.enclosing.bind(index),
      overlapping: index.overlapping.bind(index),
    }), groups, `${format}: only boundary queries are required`);
    assert.equal(index.size, 2, `${format}: querying does not mutate ${owner}'s index`);
  }

  // Loading alone cannot catch a missing runtime handle method: replay must
  // actually seed the two recorded stages, or an older renderer stays unlit.
  const { recorder } = modules['agentfootprint-lens/core'].observeRecording({ snapshot, structure });
  try {
    assert.deepEqual(
      recorder.runtime.getOverlay().executionOrder.map((step) => step.runtimeStageId),
      ['read#0', 'answer#1'],
      `${format}: replay must restore the recorded execution overlay`,
    );
  } finally {
    recorder.detach();
  }

  // Render a recorded chart through the packed component and the consumer's
  // React/react-dom pair. Styles are the only browser resource this check skips.
  const React = await load('react');
  const { renderToStaticMarkup } = await load('react-dom/server');
  const html = renderToStaticMarkup(React.createElement(modules['agentfootprint-lens'].Replay, {
    trace: { snapshot, structure, events: [] },
  }));
  assert.match(html, /lens-replay/);
  assert.match(html, /react-flow/);
  assert.doesNotMatch(html, /lens-replay--no-structure/);
  console.log(`${format}: all packed entry points, boundary queries, renderer exports, replay overlay and React render passed`);
}

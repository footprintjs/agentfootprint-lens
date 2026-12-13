import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const candidates = Object.freeze({
  agentfootprint: '21.0.0-rc.0',
  'footprint-explainable-ui': '4.0.0-rc.1',
  footprintjs: '14.11.0',
  foottrace: '3.3.1',
});

// Only for a throwaway worktree. The published manifest and default lock stay on their own cohort.
export function project(source) {
  assert.ok(source.name === 'agentfootprint-lens' && source.version === '0.95.2' && !source.private,
    'wrong source package or version');
  const peers = source.peerDependencies;
  const dev = source.devDependencies;
  assert.equal(peers.agentfootprint, '^15.0.0 || ^16.0.0 || ^17.0.0 || ^18.0.0 || ^19.0.0 || ^20.0.0', 'agent peer baseline');
  assert.equal(dev.agentfootprint, '15.0.0', 'agent dev baseline');
  assert.equal(peers.foottrace, '^2.3.2', 'reader baseline');
  assert.equal(peers['footprint-explainable-ui'], '>=0.34.0 <1.0.0 || ^1.0.0 || ^2.0.0 || ^3.0.0', 'renderer baseline');
  return {
    ...source,
    private: true,
    peerDependencies: {
      ...peers,
      agentfootprint: peers.agentfootprint + ' || ' + candidates.agentfootprint,
      'footprint-explainable-ui': peers['footprint-explainable-ui'] + ' || ' + candidates['footprint-explainable-ui'],
      foottrace: peers.foottrace + ' || ^3.3.1',
    },
    devDependencies: { ...dev, ...candidates },
  };
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  const source = JSON.parse(readFileSync(new URL('../../package.json', import.meta.url), 'utf8'));
  console.log(JSON.stringify(project(source), null, 2));
}

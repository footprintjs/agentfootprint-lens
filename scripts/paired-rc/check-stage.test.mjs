import assert from 'node:assert/strict';
import test from 'node:test';
import { checkStage } from './check-stage.mjs';

const versions = {
  'agentfootprint-lens': '0.95.2',
  agentfootprint: '21.0.0-rc.0',
  'footprint-explainable-ui': '4.0.0-rc.1',
  footprintjs: '14.11.0',
  foottrace: '3.3.1',
};

function fixture() {
  const root = { name: 'footprint-viewer', private: true, devDependencies: { ...versions } };
  root.devDependencies['agentfootprint-lens'] = 'file:agentfootprint-lens-0.95.2.tgz';
  const packages = { '': structuredClone(root) };
  const proof = {};
  for (const [i, [name, version]] of Object.entries(versions).entries()) {
    const integrity = 'sha512-' + Buffer.alloc(64, i).toString('base64');
    proof[name] = integrity;
    const resolved = name === 'agentfootprint-lens' ? root.devDependencies[name]
      : 'https://registry.npmjs.org/' + name + '/-/' + name + '-' + version + '.tgz';
    packages['node_modules/' + name] = { version, resolved, integrity };
  }
  return { root, lock: { lockfileVersion: 3, packages }, proof };
}

test('admits both candidates beside the local Lens archive', () => {
  const c = checkStage(fixture());
  assert.deepEqual(c.pins, { agentfootprint: versions.agentfootprint, footprintjs: versions.footprintjs, foottrace: versions.foottrace });
});

for (const [reason, change] of Object.entries({
  'unmodified public root': f => { delete f.root.private; },
  'different agent candidate': f => { f.root.devDependencies.agentfootprint = '21.0.0-rc.1'; },
  'missing UI identity': f => { delete f.proof['footprint-explainable-ui']; },
  'crossed renderer and reader bytes': f => { f.proof['footprint-explainable-ui'] = f.proof.foottrace; },
  'linked Lens': f => { f.lock.packages['node_modules/agentfootprint-lens'].link = true; },
  'published Lens instead of the local archive': f => {
    f.lock.packages['node_modules/agentfootprint-lens'].resolved = 'https://registry.npmjs.org/agentfootprint-lens/-/agentfootprint-lens-0.95.2.tgz';
  },
  'second reader': f => { f.lock.packages['node_modules/agentfootprint/node_modules/foottrace'] = f.lock.packages['node_modules/foottrace']; },
})) {
  test('refuses ' + reason, () => {
    const f = fixture();
    change(f);
    assert.throws(() => checkStage(f), assert.AssertionError);
  });
}

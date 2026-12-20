import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { profile } from './profile.mjs';
import { checkStage } from './check-stage.mjs';

const source = JSON.parse(readFileSync(new URL('../../package.json', import.meta.url), 'utf8'));
const versions = {
  'agentfootprint-lens': source.version,
  agentfootprint: '21.0.0',
  'footprint-explainable-ui': '4.0.0',
  footprintjs: '14.11.0',
  foottrace: '3.3.1',
};

function fixture(selected = versions) {
  const root = profile(source, selected.agentfootprint);
  const packages = { '': structuredClone(root) };
  const proof = {};
  for (const [i, [name, version]] of Object.entries(selected).entries()) {
    const integrity = 'sha512-' + Buffer.alloc(64, i).toString('base64');
    proof[name] = integrity;
    const resolved = name === 'agentfootprint-lens' ? root.devDependencies[name]
      : 'https://registry.npmjs.org/' + name + '/-/' + name + '-' + version + '.tgz';
    packages['node_modules/' + name] = { version, resolved, integrity };
  }
  return { root, lock: { lockfileVersion: 3, packages }, proof };
}

test('admits the stable runtime beside the local Lens archive', () => {
  const c = checkStage(fixture(), versions.agentfootprint);
  assert.deepEqual(c.pins, { agentfootprint: versions.agentfootprint, footprintjs: versions.footprintjs, foottrace: versions.foottrace });
});

for (const agentfootprint of ['21.4.1', '22.0.0-rc.0', '22.0.0']) {
  test(`${agentfootprint} refuses the older reader and a second engine`, () => {
    const pins = { agentfootprint, footprintjs: '15.0.0', foottrace: '3.4.0' };
    const current = { ...versions, ...pins };
    const f = fixture(current);
    assert.deepEqual(checkStage(f, pins.agentfootprint).pins, pins);
    f.lock.packages['node_modules/agentfootprint/node_modules/footprintjs'] = f.lock.packages['node_modules/footprintjs'];
    assert.throws(() => checkStage(f, pins.agentfootprint), assert.AssertionError);
    const crossed = fixture({ ...current, foottrace: versions.foottrace });
    assert.throws(() => checkStage(crossed, pins.agentfootprint), assert.AssertionError);
  });
}

for (const [reason, change] of Object.entries({
  'unmodified public root': f => { delete f.root.private; },
  'unverified agent prerelease': f => { f.root.devDependencies.agentfootprint = '21.0.0-rc.1'; },
  'missing UI identity': f => { delete f.proof['footprint-explainable-ui']; },
  'crossed renderer and reader bytes': f => { f.proof['footprint-explainable-ui'] = f.proof.foottrace; },
  'linked Lens': f => { f.lock.packages['node_modules/agentfootprint-lens'].link = true; },
  'published Lens instead of the local archive': f => {
    f.lock.packages['node_modules/agentfootprint-lens'].resolved = 'https://registry.npmjs.org/agentfootprint-lens/-/agentfootprint-lens-' + source.version + '.tgz';
  },
  'second reader': f => { f.lock.packages['node_modules/agentfootprint/node_modules/foottrace'] = f.lock.packages['node_modules/foottrace']; },
})) {
  test('refuses ' + reason, () => {
    const f = fixture();
    change(f);
    assert.throws(() => checkStage(f, versions.agentfootprint), assert.AssertionError);
  });
}

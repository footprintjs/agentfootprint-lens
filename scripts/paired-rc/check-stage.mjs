import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { deriveCohort, installedPackageNames } from '../compat/contract.mjs';

const pins = {
  agentfootprint: '21.0.0-rc.0',
  'footprint-explainable-ui': '4.0.0-rc.1',
  footprintjs: '14.11.0',
  foottrace: '3.3.1',
  'agentfootprint-lens': '0.95.2',
};

// Supply trusted archive identities independently of the candidate lock.
export function checkStage({ root, lock, proof }) {
  assert.equal(root.name, 'footprint-viewer');
  assert.equal(root.private, true);
  const cohort = deriveCohort(root, lock);
  for (const [name, version] of Object.entries(pins)) {
    const local = name === 'agentfootprint-lens';
    const filename = name + '-' + version + '.tgz';
    const spec = local ? 'file:' + filename : version;
    assert.equal(root.devDependencies[name], spec, name + ' request');
    assert.equal(lock.packages[''].devDependencies[name], spec, name + ' root pin');
    const key = 'node_modules/' + name;
    assert.deepEqual(Object.keys(lock.packages).filter(path => path === key || path.endsWith('/' + key)), [key]);
    const row = lock.packages[key];
    assert.equal(row.version, version);
    assert.ok(!row.link);
    assert.equal(row.resolved, local ? spec : 'https://registry.npmjs.org/' + name + '/-/' + filename);
    assert.match(proof[name], /^sha512-[A-Za-z0-9+/]{86}==$/, name + ' requires independent SRI');
    assert.equal(row.integrity, proof[name], name + ' archive');
  }
  return cohort;
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  const read = file => JSON.parse(readFileSync(file, 'utf8'));
  const cohort = checkStage({ root: read('package.json'), lock: read('package-lock.json'), proof: read(process.argv[2]) });
  const names = installedPackageNames('node_modules');
  for (const [name, version] of Object.entries(pins)) {
    assert.equal(names.filter(n => n === name).length, 1, name + ' installed copies');
    const manifest = read('node_modules/' + name + '/package.json');
    assert.equal(manifest.name, name);
    assert.equal(manifest.version, version);
  }
  console.log(JSON.stringify(cohort, null, 2));
}

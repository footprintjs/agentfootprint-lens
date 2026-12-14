import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { readActiveCohort, sha256 } from '../compat/contract.mjs';
import { readWhyIdentity } from '../compat/why-identity.mjs';
import { plan } from './verify-current.mjs';

function fixture() {
  const identity = readWhyIdentity();
  const archive = Buffer.from('synthetic archive bytes');
  const source = JSON.parse(readFileSync(new URL('../../package.json', import.meta.url)));
  const lock = JSON.parse(readFileSync(new URL('../../package-lock.json', import.meta.url)));
  const contract = {
    schema: 1, whyIdentity: identity,
    why: { ...identity, path: identity.filename, sha256: sha256(archive) },
    source: { cohort: readActiveCohort(), whyCommit: 'head', workflowRun: 'run', workflowAttempt: '1' },
  };
  return { contract, archive, source, lock, head: 'head', run: 'run', attempt: '1' };
}

test('the installed proof takes expected peer digests from the source lock and Lens from the original pack', () => {
  const input = fixture();
  const { proof, root } = plan(input);
  for (const name of ['footprintjs', 'foottrace', 'agentfootprint', 'footprint-explainable-ui']) {
    assert.equal(proof[name], input.lock.packages['node_modules/' + name].integrity);
    assert.equal(root.devDependencies[name], input.source.devDependencies[name]);
  }
  assert.match(proof[input.source.name], /^sha512-/);
  assert.equal(root.devDependencies[input.source.name], 'file:' + readWhyIdentity().filename);
});

for (const [description, edit] of Object.entries({
  'different pack': f => { f.archive[0] ^= 1; },
  'different commit': f => { f.head = 'next'; },
  'different run': f => { f.run = 'other'; },
  'prior attempt': f => { f.attempt = '2'; },
  'crossed engine': f => { f.contract.source.cohort = structuredClone(f.contract.source.cohort);
    f.contract.source.cohort.pins.footprintjs = '99.0.0'; },
  'different renderer': f => { f.lock.packages['node_modules/footprint-explainable-ui'].version = '99.0.0'; },
})) {
  test('the installed proof refuses a ' + description, () => {
    const f = fixture();
    edit(f);
    assert.throws(() => plan(f), assert.AssertionError);
  });
}

test('both source jobs verify the paired host after inspecting the same archive', () => {
  const workflow = readFileSync(new URL('../../.github/workflows/ci.yml', import.meta.url), 'utf8');
  for (const [job, marker] of [['test', 'node scripts/compat/prepare-artifacts.mjs'], ['test-24', 'inspectArchive(']]) {
    const section = workflow.split('  ' + job + ':\n')[1].split(/^  [a-z][\w-]*:/m)[0];
    assert(section.includes(marker));
    assert(section.indexOf('run: node scripts/paired-consumer/verify-current.mjs') > section.indexOf(marker));
  }
});

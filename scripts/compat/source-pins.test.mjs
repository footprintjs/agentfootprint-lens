import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import test from 'node:test';
import { authoredDevPins, readActiveCohort, rendererPeerRange } from './contract.mjs';
import { profile } from '../paired-consumer/profile.mjs';

const root = new URL('../../', import.meta.url);
const manifest = () => JSON.parse(readFileSync(new URL('package.json', root), 'utf8'));

test('the authored manifest passes the same exact-pin guard before dependency installation', () => {
  const input = manifest();
  const before = structuredClone(input);
  const pins = authoredDevPins(input);
  assert.deepEqual(pins, Object.fromEntries(Object.keys(pins).map((name) =>
    [name, input.devDependencies[name]])));
  assert.ok(Object.isFrozen(pins));
  assert.deepEqual(input, before);
  const output = execFileSync(process.execPath,
    [fileURLToPath(new URL('./check-source-pins.mjs', import.meta.url))], { encoding: 'utf8' });
  assert.match(output, /lock and compatibility checks remain separate/);
});

test('development selects published Explainable UI 4 while public peers retain the full matrix range', () => {
  const input = manifest();
  assert.equal(input.devDependencies['footprint-explainable-ui'], '4.0.0');
  assert.equal(input.peerDependencies['footprint-explainable-ui'], rendererPeerRange);
});

test('Lens accepts FootPrintJS 14 through 17 while development stays on the locked 15 stack', () => {
  const input = manifest();
  assert.equal(input.peerDependencies.agentfootprint, '^15.0.0 || ^16.0.0 || ^17.0.0 || ^18.0.0 || ^19.0.0 || ^20.0.0 || ^21.0.0 || ^22.0.0');
  assert.equal(input.devDependencies.agentfootprint, '21.4.1');
  const lock = JSON.parse(readFileSync(new URL('package-lock.json', root)));
  assert.equal(lock.packages[''].peerDependencies.agentfootprint, input.peerDependencies.agentfootprint);
  assert.equal(input.peerDependencies.footprintjs, '^14.0.0 || ^15.0.0 || ^16.0.0 || ^17.0.0');
  assert.equal(lock.packages[''].peerDependencies.footprintjs, input.peerDependencies.footprintjs);
  assert.equal(input.peerDependencies.foottrace, '^2.3.2 || ^3.3.1 || ^4.2.0');
  assert.equal(lock.packages[''].peerDependencies.foottrace, input.peerDependencies.foottrace);
  assert.equal(input.devDependencies.footprintjs, '15.0.0');
  assert.equal(input.devDependencies.foottrace, '3.4.0');
});

test('the packed release profile uses the same three registry versions as development', () => {
  const { pins } = readActiveCohort();
  const request = profile(manifest(), pins.agentfootprint);
  assert.deepEqual(authoredDevPins(request), pins);
});

for (const name of ['agentfootprint', 'footprintjs', 'foottrace']) {
  test(`${name}: a caret cannot become an authored development identity`, () => {
    const input = manifest();
    input.devDependencies[name] = `^${input.devDependencies[name]}`;
    assert.throws(() => authoredDevPins(input), { message: `${name}: exact dev pin required` });
  });
}

test('both proof workflows check authored pins before installs or native materialization', () => {
  let bootstraps = 0;
  for (const filename of ['ci.yml', 'context-producer.yml']) {
    const source = readFileSync(new URL(`.github/workflows/${filename}`, root), 'utf8');
    for (const job of source.split(/^  (?=[a-z][\w-]*:)/m)) {
      if (!job.includes('run: node scripts/compat/check-source-pins.mjs')) continue;
      bootstraps += 1;
      const guard = job.indexOf('run: node scripts/compat/check-source-pins.mjs');
      const install = job.search(/run: npm (?:ci|install)\b/);
      assert.ok(guard >= 0 && install > guard, `${filename}: authored pins before registry install`);
      const materialize = job.indexOf('node scripts/compat/source-inputs.mjs bootstrap');
      if (materialize >= 0) assert.ok(materialize > guard);
    }
  }
  assert.equal(bootstraps, 5, 'source Node22/24, independent CONTROL, packed matrix and producer job');
});

import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { readActiveCohort } from '../compat/contract.mjs';
import { checkCandidate } from './agent22.mjs';

test('the two candidate jobs run separately from the stable source lock', () => {
  assert.throws(() => checkCandidate(readActiveCohort()));
  const file = new URL('../../.github/workflows/agentfootprint-newer.yml', import.meta.url);
  const workflow = readFileSync(file, 'utf8');
  const jobs = workflow.split('\n').filter(line => line.includes('candidate: true'));
  assert.equal(jobs.length, 2);
  for (const [index, node] of [22, 24].entries()) {
    assert.ok(jobs[index].includes("agentfootprint: '22.0.0-rc.0'"));
    assert.ok(jobs[index].includes('node: ' + node));
  }
  assert.match(workflow, /node scripts\/paired-consumer\/agent22\.mjs[\s\S]+npm ci --strict-peer-deps/);
  assert.match(workflow, /agent22\.mjs" > expected-cohort\.json[\s\S]+node check-native-recording\.mjs/);
});

test('candidate selection binds the exact reviewed archive and one engine and reader combination', () => {
  const candidate = {
    pins: { agentfootprint: '22.0.0-rc.0', footprintjs: '15.0.0', foottrace: '3.4.0' },
    packages: { agentfootprint: {
      integrity: 'sha512-CcIAMSk35Crtus8TRR6qOlD6dvDolFqD4Lqh2VTdZmNUnq+i8BW6FqBbV7VG8nr+63BeVoMUu4bgvoUgbNM1Fg==',
    } },
  };
  assert.deepEqual(checkCandidate(candidate), candidate);
  for (const pins of [{ agentfootprint: '22.0.0-rc.1' }, { footprintjs: '14.11.0' }, { foottrace: '3.3.1' }]) {
    assert.throws(() => checkCandidate({ ...candidate, pins: { ...candidate.pins, ...pins } }));
  }
  candidate.packages.agentfootprint.integrity = readActiveCohort().packages.agentfootprint.integrity;
  assert.throws(() => checkCandidate(candidate));
});

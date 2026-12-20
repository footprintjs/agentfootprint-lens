import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { readActiveCohort } from '../compat/contract.mjs';
import { checkAgent22 } from './agent22.mjs';

test('the two AgentFootprint 22 jobs run separately from the stable source lock', () => {
  assert.throws(() => checkAgent22(readActiveCohort()));
  const file = new URL('../../.github/workflows/agentfootprint-newer.yml', import.meta.url);
  const workflow = readFileSync(file, 'utf8');
  const jobs = workflow.split('\n').filter(line => line.includes('agent22: true'));
  assert.equal(jobs.length, 2);
  for (const [index, node] of [22, 24].entries()) {
    assert.ok(jobs[index].includes("agentfootprint: '22.0.0'"));
    assert.ok(jobs[index].includes('node: ' + node));
  }
  assert.match(workflow, /node scripts\/paired-consumer\/agent22\.mjs[\s\S]+npm ci --strict-peer-deps/);
  assert.match(workflow, /agent22\.mjs" > expected-cohort\.json[\s\S]+node check-native-recording\.mjs/);
});

test('the stable AgentFootprint 22 check binds the exact reviewed archive and one engine and reader combination', () => {
  const candidate = {
    pins: { agentfootprint: '22.0.0', footprintjs: '15.0.0', foottrace: '3.4.0' },
    packages: { agentfootprint: {
      integrity: 'sha512-sA+TbilMcNMDvulS6npmEqPXp01Hj04lO9wij3Y7NWxPi622hD/HvIrEhAzD0xZjqdyKWwd5dmszibgZeyzpdw==',
    } },
  };
  assert.deepEqual(checkAgent22(candidate), candidate);
  for (const pins of [
    { agentfootprint: '22.0.0-rc.0' }, { agentfootprint: '22.0.0-rc.1' },
    { footprintjs: '14.11.0' }, { foottrace: '3.3.1' },
  ]) {
    assert.throws(() => checkAgent22({ ...candidate, pins: { ...candidate.pins, ...pins } }));
  }
  candidate.packages.agentfootprint.integrity = readActiveCohort().packages.agentfootprint.integrity;
  assert.throws(() => checkAgent22(candidate));
});

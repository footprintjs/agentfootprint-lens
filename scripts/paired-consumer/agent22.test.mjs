import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { readActiveCohort } from '../compat/contract.mjs';
import { checkAgent22 } from './agent22.mjs';

test('the AgentFootprint 22 jobs run separately from the stable source lock', () => {
  assert.throws(() => checkAgent22(readActiveCohort()));
  const file = new URL('../../.github/workflows/agentfootprint-newer.yml', import.meta.url);
  const workflow = readFileSync(file, 'utf8');
  const jobs = workflow.split('\n').filter(line => line.includes('agent22: true'));
  assert.equal(jobs.length, 6);
  for (const [version, engine, reader, renderer] of [
    ['22.0.0', '15.0.0', '3.4.0', '4.0.0'],
    ['22.1.1', '15.3.0', '4.2.0', '4.2.0'],
    ['22.1.3', '17.0.0', '4.6.3', '4.2.0'],
  ]) {
    for (const node of [22, 24]) {
      assert.ok(jobs.some(line => line.includes(`agentfootprint: '${version}', footprintjs: '${engine}', foottrace: '${reader}', renderer: '${renderer}'`) &&
        line.includes('node: ' + node)));
    }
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

test('the Foottrace 4 job rejects a crossed cohort or different registry archive', () => {
  const candidate = {
    pins: { agentfootprint: '22.1.1', footprintjs: '15.3.0', foottrace: '4.2.0' },
    packages: {
      agentfootprint: { integrity: 'sha512-iD5r3yhy36TgkUQUHHliEF9aXwa62a8jMJXUWE/l47e7TcwdjfMcOqOnmxR5XIrrh6lSIXlaeHr1XI4d0SYxgQ==' },
      footprintjs: { integrity: 'sha512-TpaYyEJ2BFjs2n39eLH9d5cfhAESIqJ2UzgWc3vWoDK98QudH72cPTjbdiw7x6DyR1qT6HkSos5JcSy+fg6Kyw==' },
      foottrace: { integrity: 'sha512-bllttPMTRHyot60kJFuy1HXUJ91GCMz7XuML4Ht5HuMH1apmUAM1zkpTUuXxrmAkWjYwZ/eToW/Pu4T4F0TmDQ==' },
    },
  };
  assert.equal(checkAgent22(candidate, '22.1.1'), candidate);
  assert.throws(() => checkAgent22(candidate, '22.0.0'));
  assert.throws(() => checkAgent22(candidate, '22.1.1-rc.0'));
  for (const name of Object.keys(candidate.packages)) {
    const crossed = structuredClone(candidate);
    crossed.pins[name] = readActiveCohort().pins[name];
    assert.throws(() => checkAgent22(crossed, '22.1.1'));
    const changed = structuredClone(candidate);
    changed.packages[name].integrity = readActiveCohort().packages[name].integrity;
    assert.throws(() => checkAgent22(changed, '22.1.1'));
  }
});

test('the FootPrintJS 17 job rejects a crossed cohort or different registry archive', () => {
  const candidate = {
    pins: { agentfootprint: '22.1.3', footprintjs: '17.0.0', foottrace: '4.6.3' },
    packages: {
      agentfootprint: { integrity: 'sha512-7YQxdd+eahsv9xNytjWjT8/iD5F1iARaL2nuBz+ICR8yOUPDYjwpz2AkutLsApm0UUoLA764wkHnoR0ob4xo/w==' },
      footprintjs: { integrity: 'sha512-/kd2ltyD4vpRoWzOdGC+NYNEUojuMlfCZ5KZAtA+scK8tgJrZKx4ClCbUChCnkb/Od1S/1Vina57UPmfgC/icw==' },
      foottrace: { integrity: 'sha512-sq2aKRJXGI183/70ciqcKaoqvJtpt5fl0/2NenpKo0tKs9cXph6F/y1Fiq85y7H1SechFSfBi/M/96ehLFJ29w==' },
    },
  };
  assert.equal(checkAgent22(candidate, '22.1.3'), candidate);
  assert.throws(() => checkAgent22(candidate, '22.0.0'));
  assert.throws(() => checkAgent22(candidate, '22.1.3-rc.0'));
  for (const name of Object.keys(candidate.packages)) {
    const crossed = structuredClone(candidate);
    crossed.pins[name] = readActiveCohort().pins[name];
    assert.throws(() => checkAgent22(crossed, '22.1.3'));
    const changed = structuredClone(candidate);
    changed.packages[name].integrity = readActiveCohort().packages[name].integrity;
    assert.throws(() => checkAgent22(changed, '22.1.3'));
  }
});

import assert from 'node:assert/strict';
import { pathToFileURL } from 'node:url';
import { readActiveCohort } from '../compat/contract.mjs';

// Only the alternate installation may qualify the published AgentFootprint 22 release.
// The ordinary source and renderer locks keep their stable runtime selections.
export function checkAgent22(cohort, agent = '22.0.0') {
  if (agent === '22.1.1') {
    assert.deepEqual(cohort.pins, { agentfootprint: agent, footprintjs: '15.3.0', foottrace: '4.2.0' });
    assert.equal(cohort.packages.agentfootprint.integrity,
      'sha512-iD5r3yhy36TgkUQUHHliEF9aXwa62a8jMJXUWE/l47e7TcwdjfMcOqOnmxR5XIrrh6lSIXlaeHr1XI4d0SYxgQ==');
    assert.equal(cohort.packages.footprintjs.integrity,
      'sha512-TpaYyEJ2BFjs2n39eLH9d5cfhAESIqJ2UzgWc3vWoDK98QudH72cPTjbdiw7x6DyR1qT6HkSos5JcSy+fg6Kyw==');
    assert.equal(cohort.packages.foottrace.integrity,
      'sha512-bllttPMTRHyot60kJFuy1HXUJ91GCMz7XuML4Ht5HuMH1apmUAM1zkpTUuXxrmAkWjYwZ/eToW/Pu4T4F0TmDQ==');
    return cohort;
  }
  if (agent === '22.1.3') {
    assert.deepEqual(cohort.pins, { agentfootprint: agent, footprintjs: '17.0.0', foottrace: '4.6.3' });
    assert.equal(cohort.packages.agentfootprint.integrity,
      'sha512-7YQxdd+eahsv9xNytjWjT8/iD5F1iARaL2nuBz+ICR8yOUPDYjwpz2AkutLsApm0UUoLA764wkHnoR0ob4xo/w==');
    assert.equal(cohort.packages.footprintjs.integrity,
      'sha512-/kd2ltyD4vpRoWzOdGC+NYNEUojuMlfCZ5KZAtA+scK8tgJrZKx4ClCbUChCnkb/Od1S/1Vina57UPmfgC/icw==');
    assert.equal(cohort.packages.foottrace.integrity,
      'sha512-sq2aKRJXGI183/70ciqcKaoqvJtpt5fl0/2NenpKo0tKs9cXph6F/y1Fiq85y7H1SechFSfBi/M/96ehLFJ29w==');
    return cohort;
  }
  assert.equal(agent, '22.0.0');
  assert.deepEqual(cohort.pins, {
    agentfootprint: '22.0.0', footprintjs: '15.0.0', foottrace: '3.4.0',
  });
  assert.equal(cohort.packages.agentfootprint.integrity,
    'sha512-sA+TbilMcNMDvulS6npmEqPXp01Hj04lO9wij3Y7NWxPi622hD/HvIrEhAzD0xZjqdyKWwd5dmszibgZeyzpdw==');
  return cohort;
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  console.log(JSON.stringify(checkAgent22(readActiveCohort(process.cwd()), process.env.AGENTFOOTPRINT_VERSION)));
}

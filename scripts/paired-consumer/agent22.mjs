import assert from 'node:assert/strict';
import { pathToFileURL } from 'node:url';
import { readActiveCohort } from '../compat/contract.mjs';

// Only the alternate installation may qualify the published AgentFootprint 22 release.
// The ordinary source and renderer locks keep their stable runtime selections.
export function checkAgent22(cohort) {
  assert.deepEqual(cohort.pins, {
    agentfootprint: '22.0.0', footprintjs: '15.0.0', foottrace: '3.4.0',
  });
  assert.equal(cohort.packages.agentfootprint.integrity,
    'sha512-sA+TbilMcNMDvulS6npmEqPXp01Hj04lO9wij3Y7NWxPi622hD/HvIrEhAzD0xZjqdyKWwd5dmszibgZeyzpdw==');
  return cohort;
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  console.log(JSON.stringify(checkAgent22(readActiveCohort(process.cwd()))));
}

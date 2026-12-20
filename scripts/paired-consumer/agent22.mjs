import assert from 'node:assert/strict';
import { pathToFileURL } from 'node:url';
import { readActiveCohort } from '../compat/contract.mjs';

// Only the alternate installation may qualify this published release candidate.
// The ordinary source and renderer locks keep their stable runtime selections.
export function checkCandidate(cohort) {
  assert.deepEqual(cohort.pins, {
    agentfootprint: '22.0.0-rc.0', footprintjs: '15.0.0', foottrace: '3.4.0',
  });
  assert.equal(cohort.packages.agentfootprint.integrity,
    'sha512-CcIAMSk35Crtus8TRR6qOlD6dvDolFqD4Lqh2VTdZmNUnq+i8BW6FqBbV7VG8nr+63BeVoMUu4bgvoUgbNM1Fg==');
  return cohort;
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  console.log(JSON.stringify(checkCandidate(readActiveCohort(process.cwd()))));
}

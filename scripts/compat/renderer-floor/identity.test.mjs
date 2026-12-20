import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { readActiveCohort, readRendererCohort } from '../contract.mjs';
import { assertRegistryLock } from '../published-proof.mjs';

test('the old renderer matrix and source select distinct, single-reader registry locks', () => {
  const source = readActiveCohort();
  const floor = readRendererCohort();
  assert.deepEqual(source.pins, { agentfootprint: '22.0.0-rc.0', footprintjs: '15.0.0', foottrace: '3.4.0' });
  assert.deepEqual(floor.pins, { agentfootprint: '15.0.0', footprintjs: '14.0.0', foottrace: '2.3.2' });
  for (const [dir, selected, other] of [['../../../', source, floor], ['./', floor, source]]) {
    const lock = JSON.parse(readFileSync(new URL(dir + 'package-lock.json', import.meta.url)));
    for (const [name, expected] of Object.entries(selected.packages)) {
      const key = 'node_modules/' + name;
      assert.deepEqual(Object.keys(lock.packages).filter(p => p === key || p.endsWith('/' + key)), [key]);
      assertRegistryLock(lock, expected);
      assert.throws(() => assertRegistryLock(lock, other.packages[name]), /root must select/);
    }
  }
});

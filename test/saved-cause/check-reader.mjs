/** Verify the newer producer separately from the source lock's byte fixture. */
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const expected = JSON.parse(readFileSync(new URL('./tool-output.json', import.meta.url), 'utf8'));
for (const key of ['whole', 'partial', 'partialImpact']) {
  assert(!Object.hasOwn(expected[key].finding, 'candidateEvidence'));
  expected[key].finding.candidateEvidence = [{ nodeId: 'lookup', support: 'only-read' }];
}
const generator = fileURLToPath(new URL('./generate.mjs', import.meta.url));
const actual = execFileSync(process.execPath, [generator, '--print'], { encoding: 'utf8' });
assert.deepEqual(JSON.parse(actual), expected);

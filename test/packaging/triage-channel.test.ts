/** @vitest-environment node */
import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';

// The publication job runs the built suite before it stages the manifest.
it('stages Triage only as a numbered beta with explicit npm routing', () => {
  const manifest = JSON.parse(readFileSync(new URL('../../package.json', import.meta.url), 'utf8'));
  const lock = JSON.parse(readFileSync(new URL('../../package-lock.json', import.meta.url), 'utf8'));
  expect(manifest.version).toMatch(/^0\.(?:0|[1-9]\d*)\.(?:0|[1-9]\d*)-beta\.(?:0|[1-9]\d*)$/);
  expect(manifest.publishConfig).toEqual({ access: 'public', provenance: true, tag: 'beta' });
  expect(lock.version).toBe(manifest.version);
  expect(lock.packages[''].version).toBe(manifest.version);
  expect(manifest.exports['./triage'].import.default).toBe('./dist/triage.js');
  expect(manifest.exports['./triage'].require.default).toBe('./dist/triage.cjs');
});

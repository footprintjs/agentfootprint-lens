import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { project } from './profile.mjs';

const source = JSON.parse(readFileSync(new URL('../../package.json', import.meta.url)));

test('candidate changes only the private test manifest and keeps the published ranges', () => {
  const before = structuredClone(source);
  const candidate = project(source);
  assert.deepEqual(source, before);
  assert.deepEqual(candidate, {
    ...source,
    private: true,
    peerDependencies: {
      ...source.peerDependencies,
      agentfootprint: '^15.0.0 || ^16.0.0 || ^17.0.0 || ^18.0.0 || ^19.0.0 || ^20.0.0 || 21.0.0-rc.0',
      'footprint-explainable-ui': '>=0.34.0 <1.0.0 || ^1.0.0 || ^2.0.0 || ^3.0.0 || 4.0.0-rc.1',
      foottrace: '^2.3.2 || ^3.3.1',
    },
    devDependencies: {
      ...source.devDependencies,
      agentfootprint: '21.0.0-rc.0',
      'footprint-explainable-ui': '4.0.0-rc.1',
      footprintjs: '14.11.0',
      foottrace: '3.3.1',
    },
  });
});

test('refuses the wrong source and a changed baseline instead of projecting over it', () => {
  for (const edit of [{ name: 'other' }, { version: '0.95.2-rc.0' }, { private: true }]) {
    assert.throws(() => project({ ...source, ...edit }), /source/);
  }
  for (const field of ['peerDependencies', 'devDependencies']) {
    const copy = structuredClone(source);
    copy[field].agentfootprint = '*';
    assert.throws(() => project(copy), /baseline/);
  }
});

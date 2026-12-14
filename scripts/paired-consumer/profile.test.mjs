import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { profile } from './profile.mjs';

const source = JSON.parse(readFileSync(new URL('../../package.json', import.meta.url)));

test('the release consumer uses the actual Lens pack beside one exact stable runtime', () => {
  for (const [version, footprintjs, foottrace] of [
    ['21.0.0', '14.11.0', '3.3.1'],
    ['21.1.0', '14.11.0', '3.3.1'],
    ['21.3.0', '14.11.0', '3.3.1'],
    ['21.4.0', '14.11.0', '3.4.0'],
    ['21.4.1', '15.0.0', '3.4.0'],
  ]) {
    const before = structuredClone(source);
    const consumer = profile(source, version);
    assert.deepEqual(source, before);
    assert.equal(consumer.private, true);
    assert.deepEqual(consumer.devDependencies, {
      'agentfootprint-lens': 'file:agentfootprint-lens-' + source.version + '.tgz',
      agentfootprint: version,
      'footprint-explainable-ui': '4.0.0',
      footprintjs,
      foottrace,
      '@xyflow/react': '12.10.2',
      react: '18.3.1',
      'react-dom': '18.3.1',
    });
  }
});

test('a private Lens projection, an RC or an unpinned runtime cannot qualify stable support', () => {
  assert.throws(() => profile({ ...source, private: true }, '21.0.0'));
  for (const version of ['21', '^21.0.0', '21.0.0-rc.0', '20.24.0', '22.0.0', 'latest'])
    assert.throws(() => profile(source, version));
});

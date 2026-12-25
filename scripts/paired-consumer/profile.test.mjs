import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { profile } from './profile.mjs';

const source = JSON.parse(readFileSync(new URL('../../package.json', import.meta.url)));

test('the release consumer uses the actual Lens pack beside one exact runtime', () => {
  for (const [version, footprintjs, foottrace, renderer = '4.0.0'] of [
    ['21.0.0', '14.11.0', '3.3.1'],
    ['21.1.0', '14.11.0', '3.3.1'],
    ['21.3.0', '14.11.0', '3.3.1'],
    ['21.4.0', '14.11.0', '3.4.0'],
    ['21.4.1', '15.0.0', '3.4.0'],
    ['21.12.0', '15.0.0', '3.4.0'],
    ['22.0.0', '15.0.0', '3.4.0'],
    ['22.1.0', '15.0.0', '3.4.0'],
    ['22.1.1', '15.3.0', '4.2.0', '4.2.0'],
    ['22.1.3', '17.0.0', '4.6.3', '4.2.0'],
  ]) {
    const before = structuredClone(source);
    const consumer = profile(source, version);
    assert.deepEqual(source, before);
    assert.equal(consumer.private, true);
    assert.deepEqual(consumer.devDependencies, {
      'agentfootprint-lens': 'file:agentfootprint-lens-' + source.version + '.tgz',
      agentfootprint: version,
      'footprint-explainable-ui': renderer,
      footprintjs,
      foottrace,
      '@xyflow/react': '12.10.2',
      react: '18.3.1',
      'react-dom': '18.3.1',
    });
  }
});

test('rejects private projections, unreviewed prereleases and unpinned runtimes', () => {
  assert.throws(() => profile({ ...source, private: true }, '21.0.0'));
  for (const version of ['21', '^21.0.0', '21.0.0-rc.0', '20.24.0', '^22.0.0', 'latest',
    '22.0.0-rc.0', '22.0.0-rc.1', '22.0.0-rc.2', '22.0.0-rc.01', '22.0.0-rc.1+other', '22.00.1', '22.1.0-beta.0', '23.0.0'])
    assert.throws(() => profile(source, version));
});

import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

// Install the release archive with its unmodified manifest in a separate consumer.
export function profile(source, agent) {
  assert.equal(source.name, 'agentfootprint-lens');
  // A beta archive must be explicitly routed away from the stable npm channel.
  if (source.publishConfig?.tag === 'beta') {
    assert.match(source.version, /^0\.(?:0|[1-9]\d*)\.(?:0|[1-9]\d*)-beta\.(?:0|[1-9]\d*)$/);
  } else {
    assert.match(source.version, /^0\.(?:0|[1-9]\d*)\.(?:0|[1-9]\d*)$/);
  }
  assert.ok(!source.private);
  if (agent !== '22.0.0-rc.1') assert.match(agent, /^(?:21|22)\.(?:0|[1-9]\d*)\.(?:0|[1-9]\d*)$/);
  // The reader floor rose at 21.4.0, before the engine peer widened in 21.4.1.
  // Agent 22 keeps both newer pins even when its minor resets to zero.
  const [major, minor, patch] = agent.split('-')[0].split('.').map(Number);
  const engine15 = major === 22 || minor > 4 || (minor === 4 && patch >= 1);
  const reader34 = major === 22 || minor >= 4;
  return {
    name: 'lens-release-check',
    private: true,
    devDependencies: {
      'agentfootprint-lens': 'file:agentfootprint-lens-' + source.version + '.tgz',
      agentfootprint: agent,
      'footprint-explainable-ui': '4.0.0',
      footprintjs: engine15 ? '15.0.0' : '14.11.0',
      foottrace: reader34 ? '3.4.0' : '3.3.1',
      '@xyflow/react': '12.10.2',
      react: '18.3.1',
      'react-dom': '18.3.1',
    },
  };
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  const source = JSON.parse(readFileSync(new URL('../../package.json', import.meta.url), 'utf8'));
  console.log(JSON.stringify(profile(source, process.argv[2]), null, 2));
}

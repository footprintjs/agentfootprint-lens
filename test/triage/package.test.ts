/** @vitest-environment node */
import { createRequire } from 'node:module';
import { existsSync } from 'node:fs';

import { expect, it } from 'vitest';

const require = createRequire(import.meta.url);
it.skipIf(!existsSync('dist/triage.js'))('resolves both triage entry formats without a DOM or a CSS loader', async () => {
  const cjs = require('agentfootprint-lens/triage');
  const esm = await import(import.meta.resolve('agentfootprint-lens/triage'));
  for (const entry of [cjs, esm]) {
    expect(Object.keys(entry).sort()).toEqual(['TriageDiagram', 'TriageView', 'createDiagram', 'updateDiagram']);
    expect(entry.createDiagram({ id: 'shop', nodes: [{ id: 'app', label: 'App' }], edges: [] }, 'a')
      .nodes.get('app').status).toBe('pending');
  }
});

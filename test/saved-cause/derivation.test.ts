import { expect, it } from 'vitest';
import { readSavedCause } from '../../src/core/savedCause/read.js';
import tool from './tool-output.json';

function read(kind: string, attribution: string) {
  const result = structuredClone(tool.whole);
  const [edge] = result.finding.backward.edges;
  Object.assign(edge, { kind, attribution, classification: 'derived' });
  return readSavedCause({ tool: 'root_cause', nodeId: 'answer' }, { status: 'ready', result });
}

it('preserves the recorded derivation and evidence on data links', () => {
  const original = tool.whole.finding.backward.edges[0];
  expect(read('data', 'recorded-derivation')).toMatchObject({
    kind: 'trace',
    proof: { backward: { edges: [{ ...original, attribution: 'recorded-derivation' }] } },
  });
});

it.each([['control', 'recorded-derivation'], ['data', 'unknown-rule']])(
  'does not infer a derivation from classification alone for %s / %s', (kind, attribution) => {
    expect(read(kind, attribution)).toEqual({ kind: 'unknown', reason: 'invalid-data' });
  },
);

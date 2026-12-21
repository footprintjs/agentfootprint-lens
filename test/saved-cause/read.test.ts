import { it, expect } from 'vitest';
import { readSavedCause } from '../../src/core/savedCause/read.js';
import tool from './tool-output.json';

const request = { tool: 'root_cause', nodeId: 'answer' } as const;
const invalid = { kind: 'unknown', reason: 'invalid-data' };
const { finding } = tool.whole;
const { backward } = finding;

it.each([
  { nodeId: 'other' },
  { path: ['answer', 'different'] },
  { path: ['answer', 'lookup', 'lookup'] },
  { alternatives: ['other'] },
  { backward: undefined },
  { backward: { ...backward, edges: [] } },
  { backward: { ...backward, edges: [{ ...backward.edges[0], attribution: 'stage' }] } },
  { backward: { ...backward, edges: [{ ...backward.edges[0], attribution: 'guess' }] } },
  { backward: { ...backward, nodes: ['answer'] } },
  { backward: { ...backward, confidence: 'incomplete' } },
  { backward: tool.partial.finding.backward },
  { confidence: 'incomplete', gaps: [{ code: 'unknown' }] },
  { backward: { ...backward, edges: Array(1001).fill(backward.edges[0]) } },
])('does not admit a mismatched or incomplete root proof %#', change => {
  const result = { ...tool.whole, finding: { ...finding, ...change } };
  expect(readSavedCause(request, { status: 'ready', result })).toEqual(invalid);
});

it.each([
  { ...tool.whole, mode: 'prediction' },
  { ...tool.whole, capture: { status: 'incomplete' } },
  { ...tool.whole, capture: { status: 'admitted', reason: 'missing-attestation' } },
  { ...tool.whole, confidence: 'incomplete' },
  { ...tool.whole, tool: 'impact' },
  { ...tool.truncated, gaps: [] },
  tool.discovery,
  null,
  undefined,
])('discards wrong tools, unverified modes, conflicting or missing evidence %#', result => {
  expect(readSavedCause(request, { status: 'ready', result })).toEqual(invalid);
});

it('neither evaluates a getter nor accepts ambiguous target labels', () => {
  let touched = false;
  const result = { ...tool.whole, get finding() { touched = true; return finding; } };
  expect(readSavedCause(request, { status: 'ready', result })).toEqual(invalid);
  const ids = Object.defineProperty(['answer', 'lookup'], '1', { get() { touched = true; return 'lookup'; } });
  const altered = { ...tool.whole, finding: { ...finding, path: ids } };
  expect(readSavedCause(request, { status: 'ready', result: altered })).toEqual(invalid);
  expect(touched).toBe(false);
  const targets = [{ nodeId: 'one', label: 'first' }, { nodeId: 'one', label: 'second' }];
  expect(readSavedCause({ tool: 'attention_list' }, { status: 'ready', targets })).toEqual(invalid);
});

it.each(['whole', 'partial', 'partialImpact'] as const)(
  'keeps the recorded proof and gaps when the reader adds candidate evidence to %s',
  key => {
    const original = tool[key];
    const candidateEvidence = [{ nodeId: 'lookup', support: 'only-read' }];
    const result = { ...original, finding: { ...original.finding, candidateEvidence } };
    const before = readSavedCause(request, { status: 'ready', result: original });
    expect(before.kind).toBe('trace');
    expect(readSavedCause(request, { status: 'ready', result })).toEqual(before);
  },
);

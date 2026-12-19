/** Run with the current source lock. Older peer jobs read the same recorded tool replies. */
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { callTraceTool, traceCauseTools } from 'agentfootprint/observe';

const edge = nodeId => ({ nodeId, kind: 'data', attribution: 'recorded-read', evidence: ['read-17'] });
const leaf = { complete: true, edges: [] };
const parent = { complete: true, edges: [edge('lookup')] };
const gap = { complete: false, edges: [], gaps: [{ code: 'not-collected', evidence: [] }] };
const graph = {
  roots: () => ['lookup'],
  attention: id => id === 'lookup' ? [{ kind: 'timeout', reason: 'TIMEOUT_RECORDED', evidence: ['m-1'] }] : [],
  gaps: () => [],
  parents: id => id === 'lookup' ? leaf : parent,
  children: id => id === 'lookup' ? { complete: true, edges: [edge('answer')] } : leaf,
};
async function read(change = {}, options = {}, tool = 'root_cause') {
  const tools = traceCauseTools({ graph: { ...graph, ...change } }, { includeBackward: true, ...options });
  return JSON.parse(await callTraceTool(tools, tool, tool === 'root_cause' ? { nodeId: 'answer' } : {}));
}
const records = {
  discovery: await read({}, {}, 'attention_list'),
  empty: await read({ attention: () => [] }, {}, 'attention_list'),
  partialDiscovery: await read({ children: () => gap, attention: () => [] }, {}, 'attention_list'),
  whole: await read(),
  partial: await read({ parents: id => id === 'lookup' ? gap : parent }),
  partialImpact: await read({ children: () => gap }),
  truncated: await read({}, { maxChars: 512 }),
};
const file = new URL('./tool-output.json', import.meta.url);
const json = JSON.stringify(records, null, 2) + '\n';
if (process.argv.includes('--check')) assert.equal(readFileSync(file, 'utf8'), json);
else if (process.argv.includes('--print')) process.stdout.write(json);
else writeFileSync(file, json);

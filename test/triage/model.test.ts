import { describe, expect, it } from 'vitest';
import { createDiagram, updateDiagram } from '../../src/triage/index.js';

const link = { from: 'checkout', to: 'db' };
const design = {
  id: 'shop',
  nodes: [{ id: 'checkout', label: 'Checkout' }, { id: 'db', label: 'Database' }],
  edges: [link],
};
const zero = { nodeId: 'db', status: 'measured', value: 0, unit: 'ms' } as const;
const app = { nodeId: 'checkout', status: 'mapped', label: 'Located' } as const;
const start = { scope: 'order-1', toolCallId: 'a', phase: 'start', nodeIds: ['checkout', 'db'] } as const;
const end = { scope: 'order-1', toolCallId: 'a', phase: 'end', nodes: [zero, app] } as const;

describe('triage observations', () => {
  it('applies results by ID and preserves earlier snapshots for replay', () => {
    const initial = createDiagram(design, start.scope);
    const waiting = updateDiagram(initial, start);
    const finished = updateDiagram(waiting, end);
    expect(initial.nodes.get('db')?.status).toBe('pending');
    expect(waiting.nodes.get('db')?.status).toBe('checking');
    expect(finished.nodes.get('db')).toEqual(zero);
    expect(finished.nodes.get('checkout')).toEqual(app);
    expect(finished.edges).toEqual([]);
    expect(updateDiagram(finished, start)).toBe(finished);
    expect(updateDiagram(finished, { ...end, edges: [link] })).toBe(finished);
  });

  it('requires a matching call and a complete valid batch before committing any result', () => {
    const initial = createDiagram(design, start.scope);
    expect(updateDiagram(initial, end)).toBe(initial);
    expect(updateDiagram(initial, { ...start, scope: 'order-2' })).toBe(initial);
    const waiting = updateDiagram(initial, start);
    for (const invalid of [
      { ...end, scope: 'order-2' },
      { ...end, toolCallId: 'unknown' },
      { ...end, nodes: [app] },
      { ...end, nodes: [app, app] },
      { ...end, nodes: [app, { ...zero, value: NaN }] },
      { ...end, nodes: [app, { ...zero, nodeId: 'unknown' }] },
      { ...end, edges: [{ from: 'db', to: 'checkout' }] },
    ]) {
      expect(updateDiagram(waiting, invalid)).toBe(waiting);
    }
    expect(waiting.nodes.get('checkout')?.status).toBe('checking');
    expect(updateDiagram(waiting, end).nodes.get('db')).toEqual(zero);
  });

  it('retires an overlapping batch as a whole and ignores its late completion', () => {
    const waiting = updateDiagram(createDiagram(design, start.scope), start);
    const newer = updateDiagram(waiting, { ...start, toolCallId: 'b', nodeIds: ['db'] });
    expect(newer.nodes.get('checkout')?.status).toBe('pending');
    expect(newer.nodes.get('db')?.status).toBe('checking');
    expect(updateDiagram(newer, end)).toBe(newer);
    const done = updateDiagram(newer, { ...end, toolCallId: 'b', nodes: [{ ...zero, value: 7 }] });
    expect(updateDiagram(done, end)).toBe(done);
    expect(done.nodes.get('db')).toEqual({ ...zero, value: 7 });
  });

  it('keeps relationship evidence separate from timing and clears it when an endpoint refreshes', () => {
    const waiting = updateDiagram(createDiagram(design, start.scope), start);
    const missing = { nodeId: 'db', status: 'missing', label: 'No sample' } as const;
    const attempt = { ...end, nodes: [app, missing], edges: [link] };
    expect(updateDiagram(waiting, attempt)).toBe(waiting);
    const mapped = updateDiagram(waiting, {
      ...attempt, nodes: [app, { ...missing, mapped: true }],
    });
    expect(mapped.edges).toEqual([link]);
    expect(mapped.nodes.get('db')?.status).toBe('missing');
    const refresh = updateDiagram(mapped, { ...start, toolCallId: 'b', nodeIds: ['db'] });
    expect(refresh.edges).toEqual([]);
    expect(refresh.nodes.get('checkout')).toEqual(app);
  });

  it('rejects ambiguous node, group and edge identities', () => {
    const node = design.nodes[0];
    expect(() => createDiagram({ ...design, nodes: [node, node], edges: [] }, 'a')).toThrow(TypeError);
    expect(() => createDiagram({ ...design, nodes: [{ ...node, group: 'none' }], edges: [] }, 'a')).toThrow(TypeError);
    expect(() => createDiagram({ ...design, edges: [link, link] }, 'a')).toThrow(TypeError);
  });
});

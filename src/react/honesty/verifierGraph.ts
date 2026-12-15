import type { Runner } from 'agentfootprint';
import type { TraceGraph } from 'footprint-explainable-ui/flowchart';
import { structureGraphFromRunner } from '../../core/collapser/structureGraphFromRunner.js';
import type { VerificationTrace } from '../../core/honesty/readVerification.js';

/** Restrict the native Final graph to recorded decisions. Never invent an edge. */
export function verifierGraph(runner: Runner, trace: VerificationTrace): TraceGraph | undefined {
  try {
    const source = structureGraphFromRunner(runner as unknown as Parameters<typeof structureGraphFromRunner>[0]);
    const stages = [...trace.stages, trace.assessment];
    const ids = new Set(stages.map(stage => stage.stageId));
    const nodes = source.nodes.filter(node => ids.has(node.id));
    const edges = source.edges.filter(edge => ids.has(edge.source) && ids.has(edge.target));
    if (nodes.length !== stages.length || edges.length !== nodes.length - 1 ||
        new Set(nodes.map(node => node.id)).size !== nodes.length ||
        new Set(edges.map(edge => edge.id)).size !== edges.length) return;
    for (let i = 1; i < stages.length; i++) {
      if (!edges.some(edge => edge.source === stages[i - 1].stageId &&
          edge.target === stages[i].stageId && edge.data?.kind === 'next')) return;
    }
    // Do not forward producer labels, descriptions or other arbitrary node data.
    return {
      nodes: nodes.map(({ id, data }) => ({
        id, type: 'verification', position: { x: 0, y: 0 }, focusable: false,
        data: { label: id, isDecider: false, isFork: false, isSubflow: false, isStreaming: false,
          prevIds: data.prevIds.filter(key => ids.has(key)), nextIds: data.nextIds.filter(key => ids.has(key)) },
      })),
      edges: edges.map(({ id, source, target }) => ({ id, source, target, data: { kind: 'next' } })),
    };
  } catch {
    return undefined;
  }
}

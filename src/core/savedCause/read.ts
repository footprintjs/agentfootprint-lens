import { check, coverage, direction, field, list, text } from './fields.js';
import type { SavedCauseReply, SavedCauseRequest } from './types.js';

function target(value: unknown) {
  return { nodeId: text(field(value, 'nodeId')), label: text(field(value, 'label'), 240) };
}

function discovery(value: unknown) {
  return {
    ...coverage(value),
    nodes: list(field(value, 'nodes'), item => ({
      nodeId: text(field(item, 'nodeId')),
      marks: list(field(item, 'attention'), mark => text(field(mark, 'kind'), 80)),
    })),
  };
}

/** Preserve the tool's verdict. The impact walk can be partial even for a proved backward path. */
function proof(value: unknown, nodeId: string, capture: unknown) {
  check(field(value, 'nodeId') === nodeId);
  const overall = coverage(value);
  const backward = direction(field(value, 'backward'));
  const impact = direction(field(value, 'impact'));
  for (const walk of [backward, impact]) {
    const inside = new Set([nodeId, ...walk.nodes]);
    check(walk.edges.every(edge => inside.has(edge.from) && inside.has(edge.to)));
  }
  const combined = new Set([...backward.gaps, ...impact.gaps]);
  check(combined.size === overall.gaps.length && overall.gaps.every(code => combined.has(code)));

  const alternatives = list(field(value, 'alternatives'), text);
  const path = list(field(value, 'path'), text);
  const root = field(value, 'rootCause');
  if (root !== undefined) {
    check(capture === undefined || (
      field(capture, 'status') === 'admitted' &&
      field(capture, 'reason') === 'captured-root-log' &&
      field(capture, 'readKeysIncomplete') !== true
    ));
    check(!backward.gaps.length && !alternatives.length && !field(value, 'withheldRoots'));
    check(path[0] === nodeId && path[path.length - 1] === root && new Set(path).size === path.length);
    check(path.every((id, i) => backward.nodes.includes(id) && (
      i === 0 || backward.edges.some(edge => edge.from === path[i - 1] && edge.to === id)
    )));
  } else {
    check(!path.length);
  }
  return { nodeId, backward, impact, path, alternatives, root: root === undefined ? undefined : text(root) };
}

function reason(raw: unknown) {
  switch (raw) {
    case 'denied':
    case 'not-permitted':
    case 'forbidden': return 'denied';
    case 'expired':
    case 'stale': return 'expired';
    case 'not-collected': return 'not-collected';
    default: return 'unavailable';
  }
}

/** Validate the selected operation and node before retaining any display data. */
export function readSavedCause(request: SavedCauseRequest, reply: SavedCauseReply) {
  try {
    const status = field(reply, 'status');
    if (status === 'unknown') return { kind: 'unknown', reason: reason(field(reply, 'reason')) } as const;
    check(status === 'ready');
    const targets = list(field(reply, 'targets') ?? [], target);
    check(new Set(targets.map(t => t.nodeId)).size === targets.length);
    const result = field(reply, 'result');
    if (result === undefined && request.tool === 'attention_list' && targets.length) {
      return { kind: 'steps', targets } as const;
    }
    check(field(result, 'tool') === request.tool && field(result, 'mode') === 'recorded-evidence');
    const note = text(field(result, 'interpretation'), 4096);
    const finding = field(result, 'finding');
    if (finding === undefined) {
      const limits = coverage(result);
      check(limits.gaps.length);
      return { kind: 'gap', limits, note } as const;
    }
    check(field(result, 'confidence') === undefined && field(result, 'gaps') === undefined);
    if (request.tool === 'attention_list') {
      return { kind: 'steps', targets, marks: discovery(finding), note } as const;
    }
    return {
      kind: 'trace', targets, note,
      proof: proof(finding, request.nodeId, field(result, 'capture')),
    } as const;
  } catch {
    return { kind: 'unknown', reason: 'invalid-data' } as const;
  }
}

export type SavedCauseView = ReturnType<typeof readSavedCause>;

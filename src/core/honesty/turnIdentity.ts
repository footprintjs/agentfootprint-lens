import { id, own, path, readSourcePosition } from '../cursor/sourcePosition.js';

function visible(value: string): boolean {
  return value !== '[REDACTED]' && value !== 'REDACTED';
}

/** Older recordings may omit routing hints. A supplied but unreadable hint is never a default. */
export function turnIdentity(meta: object) {
  try {
    const runId = id(own(meta, 'runId'));
    const mount = own(meta, 'mountedTurn');
    const root = own(meta, 'rootTurn');
    if (!visible(runId) || (mount !== undefined && typeof mount !== 'boolean') ||
        (root !== undefined && typeof root !== 'boolean') || (root && mount)) return;
    const composition = own(meta, 'compositionPath');
    const subflow = own(meta, 'subflowPath');
    const stages = subflow === undefined ? [] : path(subflow);
    if (!stages.every(visible) || (composition !== undefined && !path(composition).every(visible))) return;

    const source = own(meta, 'sourcePosition');
    const position = readSourcePosition(source);
    if (source !== undefined && (!position || position.engineRunId !== runId ||
        !visible(position.logRunId) || !position.drillPath.every(visible))) return;
    return { runId, mounted: mount === true, root, stages, position };
  } catch {
    return;
  }
}

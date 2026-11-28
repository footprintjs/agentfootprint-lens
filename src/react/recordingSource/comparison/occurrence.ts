import { id, object, own, path, samePath } from '../../../core/cursor/sourcePosition.js';
import type { RecordedInvocation } from '../../../core/recordingSourceCodec/index.js';
import type { LensRecordingSourceSnapshot } from '../types.js';

export interface BranchSide {
  readonly label: string;
  readonly request?: RecordedInvocation;
}

export interface RecordedFork {
  readonly runId: string;
  readonly logRunId: string;
  readonly rootPath: readonly string[];
  readonly visit: string;
  readonly sides: readonly BranchSide[];
}

export function extendsPath(value: readonly string[], prefix: readonly string[]): boolean {
  return value.length > prefix.length && prefix.every((part, index) => value[index] === part);
}

/** Initial slice: a Parallel root spec with exactly one witnessed occurrence on its native log. */
export function recordedFork(state: LensRecordingSourceSnapshot): RecordedFork | undefined {
  try {
    const spec = object(state.recording.structure);
    if (own(spec, 'type') !== 'fork' || !/^Parallel:/.test(id(own(spec, 'description')))) return;
    const definitions = own(spec, 'children');
    if (!Array.isArray(definitions) || definitions.length !== 2) return;
    const members = definitions.map(value => {
      const child = object(value);
      return { subflowId: id(own(child, 'subflowId')), label: id(own(child, 'name')) };
    });
    if (members[0]!.subflowId === members[1]!.subflowId) return;
    const root = object(state.recording.snapshot);
    const address = object(own(root, 'logAddress'));
    const runId = id(own(root, 'runId'));
    const logRunId = id(own(address, 'logRunId'));
    const rootPath = path(own(address, 'drillPath'));
    const visit = object(own(root, 'executionTree'));
    const specId = id(own(spec, 'id'));
    if (own(visit, 'id') !== specId) return;
    const visitId = id(own(visit, 'runtimeStageId'));
    const commits = own(root, 'commitLog');
    if (!Array.isArray(commits)) return;
    const matching = commits.filter(commit => own(object(commit), 'stageId') === specId);
    if (matching.length !== 1 || own(object(matching[0]), 'runtimeStageId') !== visitId) return;
    const children = own(visit, 'children');
    if (!Array.isArray(children)) return;
    const sides = members.map(({ label, subflowId }): BranchSide => {
      const mounts = children.filter(child => own(object(child), 'subflowId') === subflowId);
      if (mounts.length !== 1) return { label };
      const mount = id(own(object(mounts[0]), 'runtimeStageId'));
      const candidates = state.invocations.filter(row => row.runId === runId &&
        row.mountRuntimeStageId === mount && row.subflowId === subflowId && samePath(row.invocationPath, [mount]));
      return candidates.length === 1 ? { label, request: candidates[0]! } : { label };
    });
    return { runId, logRunId, rootPath, visit: visitId, sides };
  } catch {
    return undefined;
  }
}

/** Both the manifest row and the admitted child must warrant the same full native address. */
export function exactContext(unit: unknown, request: RecordedInvocation, fork: RecordedFork): object | undefined {
  try {
    const result = object(unit);
    if (own(result, 'subflowId') !== request.subflowId || request.runId !== fork.runId ||
        request.invocationPath[request.invocationPath.length - 1] !== request.mountRuntimeStageId) return;
    const tree = object(own(result, 'treeContext'));
    const address = object(own(tree, 'logAddress'));
    if (own(address, 'logRunId') === fork.logRunId &&
        samePath(path(own(address, 'drillPath')), [...fork.rootPath, ...request.invocationPath])) return tree;
  } catch {
    return undefined;
  }
}

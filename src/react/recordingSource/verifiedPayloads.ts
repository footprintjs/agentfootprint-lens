import { object, own, path, samePath } from '../../core/cursor/sourcePosition.js';
import type { RecordedInvocation, RecordedInvocationPayloads } from '../../core/recordingSourceCodec/index.js';
import type { LensRecordingSource } from './types.js';

export function hasExactPayloadOwner(root: unknown, request: RecordedInvocation, reply: unknown): boolean {
  try {
    const snapshot = object(root);
    const result = object(own(object(reply), 'result'));
    const tree = object(own(result, 'treeContext'));
    const log = object(own(tree, 'logAddress'));
    const owner = object(own(snapshot, 'logAddress'));
    const run = own(snapshot, 'runId');
    const logRun = own(owner, 'logRunId');
    return typeof run === 'string' && request.runId === run &&
      typeof logRun === 'string' && own(log, 'logRunId') === logRun &&
      own(result, 'subflowId') === request.subflowId &&
      samePath(path(own(log, 'drillPath')), [...path(own(owner, 'drillPath')), ...request.invocationPath]);
  } catch {
    return false;
  }
}

type ReadVerified = (request: RecordedInvocation, signal: AbortSignal) => Promise<RecordedInvocationPayloads | null | undefined>;
const readers = new WeakMap<LensRecordingSource, ReadVerified>();

export function bindVerifiedPayloads(source: LensRecordingSource, read: ReadVerified): void {
  readers.set(source, read);
}

export const verifiedPayloads = (source: LensRecordingSource): ReadVerified | undefined => readers.get(source);

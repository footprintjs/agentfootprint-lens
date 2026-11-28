import type { CursorAddress } from '../../../core/cursor/sharedCursor.js';
import { id, object, own, readSourcePosition, samePath } from '../../../core/cursor/sourcePosition.js';
import type { RecordedInvocation } from '../../../core/recordingSourceCodec/index.js';
import type { LensRecordingSourceSnapshot } from '../types.js';
import { extendsPath, type RecordedFork } from './occurrence.js';

export interface ResponseWitness {
  readonly request: RecordedInvocation;
  readonly address: CursorAddress;
  readonly text: string;
  readonly usage?: { readonly input: number; readonly output: number };
}

function usage(value: unknown): ResponseWitness['usage'] {
  if (value === undefined) return undefined;
  const fields = object(value);
  const input = own(fields, 'input'), output = own(fields, 'output');
  if (typeof input === 'number' && typeof output === 'number' &&
      Number.isSafeInteger(input) && Number.isSafeInteger(output) && input >= 0 && output >= 0) return { input, output };
}

/** One witnessed final response in the exact member. Visit ambiguity never picks the latest event. */
export function responseWitness(state: LensRecordingSourceSnapshot, fork: RecordedFork, branch: RecordedInvocation): ResponseWitness | undefined {
  const prefix = [...fork.rootPath, ...branch.invocationPath];
  let result: ResponseWitness | undefined;
  for (const event of state.recording.events ?? []) {
    if (event.type !== 'agentfootprint.stream.llm_end') continue;
    try {
      const meta = object(event.meta);
      const pos = readSourcePosition(own(meta, 'sourcePosition'));
      if (!pos || pos.engineRunId !== fork.runId || pos.logRunId !== fork.logRunId ||
          !extendsPath(pos.drillPath, prefix) || pos.committedThroughIdx < 0) continue;
      const invocationPath = pos.drillPath.slice(fork.rootPath.length);
      const [request, duplicate] = state.invocations.filter(row => row.runId === fork.runId &&
        row.mountRuntimeStageId === invocationPath[invocationPath.length - 1] && samePath(row.invocationPath, invocationPath));
      if (request === undefined || duplicate !== undefined) return;
      const payload = object(event.payload);
      const text = own(payload, 'content');
      if (typeof text !== 'string' || own(payload, 'toolCallCount') !== 0) continue;
      if (result !== undefined) return;
      const tokens = usage(own(payload, 'usage'));
      result = { request, address: { runtimeStageId: id(own(meta, 'runtimeStageId')),
        commitIdx: pos.committedThroughIdx, drillPath: request.invocationPath }, text, ...(tokens && { usage: tokens }) };
    } catch {
      return undefined;
    }
  }
  return result;
}

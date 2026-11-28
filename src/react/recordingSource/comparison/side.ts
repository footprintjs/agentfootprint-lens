import type { CursorAddress } from '../../../core/cursor/sharedCursor.js';
import { object, own, samePath } from '../../../core/cursor/sourcePosition.js';
import type { LensRecordingSource } from '../types.js';
import type { RecordedInvocation } from '../../../core/recordingSourceCodec/index.js';
import { exactContext, extendsPath, type RecordedFork } from './occurrence.js';
import { responseWitness, type ResponseWitness } from './response.js';

export interface AdmittedSide {
  readonly status: 'ready';
  readonly response?: string;
  readonly witness?: ResponseWitness;
  readonly usage?: { readonly input: number; readonly output: number };
  readonly link?: { readonly address: CursorAddress; readonly kind: 'response' | 'first' };
}

export type SideEvidence = AdmittedSide | { readonly status: 'pending' } | { readonly status: 'unavailable' };

function admitted(source: LensRecordingSource, request: RecordedInvocation, fork: RecordedFork): boolean {
  try {
    const snapshot = object(source.getSnapshot().recording.snapshot);
    const children = object(own(snapshot, 'subflowResults'));
    return exactContext(own(children, request.mountRuntimeStageId), request, fork) !== undefined;
  } catch {
    return false;
  }
}

export function sameAddress(left: CursorAddress, right: CursorAddress): boolean {
  return left.runtimeStageId === right.runtimeStageId && left.commitIdx === right.commitIdx &&
    samePath(left.drillPath ?? [], right.drillPath ?? []);
}

export async function readSide(source: LensRecordingSource, fork: RecordedFork, branch: RecordedInvocation, signal: AbortSignal): Promise<SideEvidence> {
  try {
    await source.load(branch, { signal });
    if (signal.aborted || !admitted(source, branch, fork)) return { status: 'unavailable' };
  } catch {
    return { status: 'unavailable' };
  }

  const first = source.getAxis(branch.invocationPath)[0];
  const fallback: AdmittedSide = first === undefined ? { status: 'ready' } : {
    status: 'ready', link: { kind: 'first', address: {
      runtimeStageId: first.runtimeStageId, commitIdx: first.commitIdx, drillPath: branch.invocationPath,
    } },
  };
  const witness = responseWitness(source.getSnapshot(), fork, branch);
  if (witness === undefined) return fallback;
  try {
    const resolved = await source.resolveAddress(witness.address, { signal });
    if (signal.aborted || resolved === undefined || !sameAddress(resolved, witness.address) || !admitted(source, witness.request, fork)) {
      return fallback;
    }
    return { status: 'ready', response: witness.text, witness, ...(witness.usage && { usage: witness.usage }),
      link: { kind: 'response', address: witness.address } };
  } catch {
    return fallback;
  }
}

export function targetBelongsTo(branch: RecordedInvocation, target: CursorAddress, kind: 'response' | 'first'): boolean {
  const targetPath = target.drillPath ?? [];
  return kind === 'first' ? samePath(targetPath, branch.invocationPath) : extendsPath(targetPath, branch.invocationPath);
}

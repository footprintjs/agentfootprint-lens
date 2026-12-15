import { samePath, type SourcePosition } from '../../core/cursor/sourcePosition.js';
import type { RecordedStage, VerificationTrace } from '../../core/honesty/readVerification.js';
import type { SharedCursor } from '../useSharedCursor.js';
import type { LensRecordingSource } from '../recordingSource/types.js';

function same(a: SourcePosition, b: SourcePosition) {
  return a.logRunId === b.logRunId && a.engineRunId === b.engineRunId &&
    a.committedThroughIdx === b.committedThroughIdx && samePath(a.drillPath, b.drillPath);
}

/** A parent stop, or a sibling with the same local index, cannot select a decision. */
export function selectedDecision(trace: VerificationTrace, cursor: SharedCursor) {
  const { target } = cursor;
  if (!target) return;
  const stages = [...trace.stages, trace.assessment, trace.report];
  if (target.kind === 'source-prefix') {
    const resolved = cursor.sourcePrefix;
    if (resolved?.status !== 'available' || resolved.state.status !== 'available' ||
        !same(resolved.position, target.position)) return;
    return stages.find(stage => same(stage.position, target.position));
  }
  const { runtimeStageId, commitIdx, drillPath } = target.address;
  return drillPath && stages.find(stage => stage.runtimeStageId === runtimeStageId &&
    stage.position.committedThroughIdx === commitIdx && samePath(stage.position.drillPath, drillPath));
}

/** The trace was admitted against this recorder's exact Final history. The
 * execution axis may expose only the enclosing invocation. Keep the child
 * address intact so returning from a coarser view finds the same check. */
export function inspectDecision(
  trace: VerificationTrace, stage: RecordedStage, cursor: SharedCursor, source?: LensRecordingSource,
): boolean {
  const { runtimeStageId, position } = stage;
  const { drillPath, committedThroughIdx: commitIdx } = position;
  if (stage !== trace.report) {
    const mount = cursor.forAxis('step').resolve(trace.report.runtimeStageId);
    const mounted = drillPath.length === 1 && mount.ok && mount.match === 'exact';
    const native = source?.getAxis(drillPath).filter(stop =>
      stop.runtimeStageId === runtimeStageId && stop.commitIdx === commitIdx).length === 1;
    if (native || (!source && mounted)) {
      cursor.moveTo({ runtimeStageId, commitIdx, drillPath });
      return true;
    }
  }
  // Evidence and prefix-only recordings have no execution stop to claim.
  const result = cursor.selectSourcePrefix?.(position);
  return result?.status === 'available' && result.state.status === 'available' && same(result.position, position);
}

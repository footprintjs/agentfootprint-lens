import { useMemo } from 'react';
import type { LensRecorder } from '../../core/LensRecorder.js';
import type { CursorPosition } from '../../core/group/cursorPositionsAtDrill.js';
import { commentaryEventSequences } from '../../core/selectors/replayEventSequences.js';
import { replayStatusThrough } from '../../core/selectors/replayStatus.js';
import type { EventLogEntry } from '../../core/types.js';

export function useReplaySummary(
  recorder: LensRecorder,
  log: readonly EventLogEntry[],
  cursorPositions: readonly CursorPosition[],
  focusStep: number,
  atReplayEnd: boolean,
) {
  const runSummary = recorder.selectSummary();
  const commentarySeqs = useMemo(
    () => commentaryEventSequences(cursorPositions, log),
    [cursorPositions, log],
  );
  if (!recorder.isReplay()) return { commentarySeqs, summary: runSummary };

  // The root's latest stop includes lifecycle events after its last commit.
  // For earlier or drilled stops, use the same admitted cutoff as the timeline.
  const replaySeq = (atReplayEnd ? log[log.length - 1]?.seq : commentarySeqs[focusStep]) ?? -1;
  const status = replayStatusThrough(log, replaySeq) ?? (atReplayEnd ? runSummary.status : 'running');
  return { commentarySeqs, summary: { ...runSummary, status, paused: status === 'paused' } };
}

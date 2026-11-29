import type { EventLogEntry, RunNodeStatus } from '../types.js';

/** Read only admitted lifecycle events through the selected replay position. */
export function replayStatusThrough(
  log: readonly EventLogEntry[],
  through: number,
): RunNodeStatus | undefined {
  const waiting = new Set<string>();
  let status: RunNodeStatus | undefined;
  for (const { seq, event } of log) {
    if (seq > through) break;
    switch (event.type) {
      case 'agentfootprint.pause.request':
        waiting.add(pauseScope(event.meta));
        status = 'running';
        break;
      case 'agentfootprint.pause.resume':
        if (waiting.delete(pauseScope(event.meta))) status = 'running';
        break;
      case 'agentfootprint.agent.turn_start':
        status = 'running';
        break;
      case 'agentfootprint.agent.turn_end':
        status = 'ok';
        break;
      case 'agentfootprint.error.fatal':
        status = 'err';
        break;
    }
  }
  // Only a matching resume releases a wait. Turn outcomes, even terminal
  // ones, don't attest that a different scope or recorded leg left its gate.
  return waiting.size > 0 ? 'paused' : status;
}

function pauseScope({ runId, turnIndex, runtimeStageId, compositionPath, subflowPath }: EventLogEntry['event']['meta']): string {
  return JSON.stringify([
    runId, turnIndex, compositionPath, subflowPath, runtimeStageId?.replace(/#(?:paused|resumed)$/, ''),
  ]);
}

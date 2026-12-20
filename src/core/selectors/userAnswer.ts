import { object, own, path, readSourcePosition } from '../cursor/sourcePosition.js';
import { readResponse } from '../honesty/readResponse.js';
import { readTurnEvents } from '../honesty/readTurnEvents.js';

type Entry = { readonly seq: number; readonly event: unknown };

/** Only a completed root turn can supply the user view. Tool and model events are drafts. */
export function userAnswer(log: readonly Entry[], through: number): string | undefined {
  if (!Number.isSafeInteger(through) || through < 0) return;
  try {
    const events: unknown[] = [];
    let start = -1;
    for (const entry of log) {
      if (!Number.isSafeInteger(entry.seq)) return;
      if (entry.seq > through) break;
      const event = object(entry.event);
      const type = own(event, 'type');
      if (type === 'agentfootprint.error.fatal') start = -1;
      if (type === 'agentfootprint.agent.turn_start') {
        const meta = object(own(event, 'meta'));
        const source = own(meta, 'sourcePosition');
        const nested = own(meta, 'mountedTurn') === true ||
          path(own(meta, 'subflowPath') ?? []).length > 0 ||
          (source !== undefined && readSourcePosition(source)?.drillPath.length !== 0);
        if (!nested) start = events.length;
      }
      events.push(event);
    }
    if (start < 0) return;
    const turn = readTurnEvents({ events }, start, undefined, events.length);
    if (turn.status !== 'ready') return;
    const terminal = turn.events[turn.events.length - 1];
    if (terminal?.type !== 'agentfootprint.agent.turn_end' || own(terminal.payload, 'refused') !== undefined) return;
    const reply = readResponse(undefined, turn.runId, own(terminal.payload, 'finalContent'));
    return reply.kind === 'text' ? reply.text : undefined;
  } catch {
    return;
  }
}

import { resolveAdmittedSourcePrefix } from '../../../core/cursor/sourcePrefix.js';
import { object, own } from '../../../core/cursor/sourcePosition.js';
import type { RecordedModelCallAddress } from '../../../core/recordedModelInput/address.js';
import { foldFactsFrom, type FoldFacts } from '../../../core/served/foldFactsAt.js';

const unread: FoldFacts = Object.freeze({
  redacted: false,
  present: Object.freeze([]),
  foldUnavailable: 'Recorded child fold could not be read.',
});

/** Fold only the cached result of the exact child selected for this call. */
export function recordedChildFold(snapshot: unknown, child: unknown, call: RecordedModelCallAddress): FoldFacts {
  try {
    const tree = object(own(object(child), 'treeContext'));
    const address = object(own(tree, 'logAddress'));
    const prefix = resolveAdmittedSourcePrefix(snapshot, {
      engineRunId: call.engineRunId,
      logRunId: call.logRunId,
      drillPath: own(address, 'drillPath'),
      committedThroughIdx: call.commitIdx,
    });
    return prefix.status === 'available' && prefix.state.status === 'available'
      ? foldFactsFrom(prefix.state.folded)
      : unread;
  } catch {
    return unread;
  }
}

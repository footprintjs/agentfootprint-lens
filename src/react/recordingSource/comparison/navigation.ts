import type { CursorAddress } from '../../../core/cursor/sharedCursor.js';
import type { RecordedInvocation } from '../../../core/recordingSourceCodec/index.js';
import { cursorIntent } from '../../cursorIntent.js';
import type { SharedCursor } from '../../useSharedCursor.js';
import type { LensRecordingSource } from '../types.js';
import { sameAddress, targetBelongsTo, type AdmittedSide } from './side.js';

export async function navigateComparison({
  source, shared, branch, link, signal, current, enter, unavailable,
}: {
  readonly source: LensRecordingSource;
  readonly shared: SharedCursor;
  readonly branch: RecordedInvocation;
  readonly link: NonNullable<AdmittedSide['link']>;
  readonly signal: AbortSignal;
  readonly current: () => boolean;
  readonly enter: (path: readonly string[]) => void;
  readonly unavailable: () => void;
}): Promise<void> {
  if (signal.aborted || !current() || !targetBelongsTo(branch, link.address, link.kind)) return;
  const ownsIntent = cursorIntent(shared);
  if (ownsIntent === undefined) return;
  let resolved: CursorAddress | undefined;
  try { resolved = await source.resolveAddress(link.address, { signal }); }
  catch { /* Resolver failure has the same neutral outcome as an unavailable address. */ }
  if (signal.aborted || !current() || !ownsIntent()) return;
  if (resolved === undefined || !sameAddress(link.address, resolved)) {
    unavailable();
    return;
  }
  enter(resolved.drillPath ?? []);
  shared.moveTo(resolved);
}

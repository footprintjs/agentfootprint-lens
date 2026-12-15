import type { SharedCursor } from './useSharedCursor.js';
import type { LensRecorder } from '../core/LensRecorder.js';

/** Keep intent with the cursor owner's stable movement function across renders. */
const owners = new WeakMap<SharedCursor['moveTo'], {
  readonly recorder: LensRecorder | undefined;
  readonly begin: () => () => boolean;
}>();

export function bindCursorIntent(move: SharedCursor['moveTo'], begin: () => () => boolean, recorder?: LensRecorder): void {
  owners.set(move, { recorder, begin });
}

export function cursorOwnsRecording(cursor: SharedCursor, recorder: LensRecorder): boolean {
  return owners.get(cursor.moveTo)?.recorder === recorder;
}

export function cursorIntent(shared: SharedCursor | undefined): (() => boolean) | undefined {
  return shared === undefined ? undefined : owners.get(shared.moveTo)?.begin();
}

export function hasCursorIntent(shared: SharedCursor | undefined): boolean {
  return shared !== undefined && owners.has(shared.moveTo);
}

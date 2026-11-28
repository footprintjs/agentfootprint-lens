import type { SharedCursor } from './useSharedCursor.js';

/** Keep intent with the cursor owner's stable movement function across renders. */
const owners = new WeakMap<SharedCursor['moveTo'], () => () => boolean>();

export function bindCursorIntent(move: SharedCursor['moveTo'], begin: () => () => boolean): void {
  owners.set(move, begin);
}

export function cursorIntent(shared: SharedCursor | undefined): (() => boolean) | undefined {
  return shared === undefined ? undefined : owners.get(shared.moveTo)?.();
}

export function hasCursorIntent(shared: SharedCursor | undefined): boolean {
  return shared !== undefined && owners.has(shared.moveTo);
}

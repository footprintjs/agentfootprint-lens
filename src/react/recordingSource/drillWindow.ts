import type { RecordingSource } from 'footprint-explainable-ui';
import type { RecordedInvocation } from '../../core/recordingSourceCodec/index.js';

// One view can show a child while its shared cursor points at another.
// Only Lens-owned sources participate. Foreign source owners retain control.
type Pin = readonly (RecordedInvocation | undefined)[];
const visible = new WeakMap<object, Set<Pin>>();

export function holdDrills(owner: object | undefined, ...requests: Pin) {
  if (!owner) return;
  const pins = visible.get(owner) ?? new Set<Pin>();
  visible.set(owner, pins);
  pins.add(requests);
  return () => { pins.delete(requests); };
}

export interface DrillWindow {
  source: RecordingSource;
  // Replies remain private to this window until its renderer accepts them.
  dispose(): void;
}

/**
 * Only the default cache may advance. Reopen from the immutable descriptor,
 * reauthorize the return paths and target, then publish in one change.
 * Explicit cache policy, failed reads and pending native jobs never evict.
 */
export function drillWindow<T extends DrillWindow>(options: {
  current(): T;
  create(): T;
  replace(next: T): void;
  path(request: RecordedInvocation): readonly RecordedInvocation[];
  automatic: boolean;
}) {
  interface Pending {
    target: RecordedInvocation;
    next: T;
    stop: AbortController;
    count: number;
    promise: Promise<void>;
  }
  let staging: Pending | undefined;
  let disposed = false;
  let previous: RecordedInvocation | undefined;
  const reservations = new Map<string, number>();
  const waiting = new Set<() => void>();
  const notify = () => { for (const wake of [...waiting]) wake(); };
  const unavailable = () => new Error('The recorded invocation is unavailable.');
  const read = async (view: T, path: readonly RecordedInvocation[], signal?: AbortSignal) => {
    for (const part of path) {
      if (signal?.aborted) throw unavailable();
      await view.source.load(part, signal ? { signal } : undefined);
    }
    if (signal?.aborted) throw unavailable();
  };

  async function load(owner: object, request: RecordedInvocation, signal?: AbortSignal): Promise<void> {
    if (disposed || signal?.aborted) throw unavailable();
    if (staging?.target === request) return join(staging, signal);
    const view = options.current(), path = options.path(request);
    const scopes = view.source.getSnapshot().scopes;
    const key = (entry: RecordedInvocation) => view.source.getKey(entry.invocationPath);
    const keys = path.map(key);
    const missing = keys.some(id => !scopes.has(id));
    const fits = !options.automatic || new Set([...scopes.keys(), ...reservations.keys(), ...keys]).size <= 64;
    // A comparison can request two different missing paths together.
    // Let the first replacement settle before computing the second path's
    // budget. Its failure does not withdraw the other reader's interest.
    if ((staging && missing) || (reservations.size && !fits)) {
      await new Promise<void>((resolve, reject) => {
        const wake = () => {
          waiting.delete(wake);
          signal?.removeEventListener('abort', wake);
          if (signal?.aborted || disposed) reject(unavailable());
          else resolve();
        };
        waiting.add(wake);
        signal?.addEventListener('abort', wake, { once: true });
      });
      return load(owner, request, signal);
    }
    if (fits) {
      // A newer request on the current window takes precedence.
      cancel();
      for (const id of keys) reservations.set(id, (reservations.get(id) ?? 0) + 1);
      try {
        await read(view, path, signal);
        previous = request;
      } finally {
        for (const id of keys) {
          const count = reservations.get(id)!;
          if (count === 1) reservations.delete(id);
          else reservations.set(id, count - 1);
        }
        if (!reservations.size) notify();
      }
      return;
    }
    cancel();
    const pinned = () => {
      const keep = new Set<RecordedInvocation>();
      if (previous) keep.add(previous);
      for (const pair of visible.get(owner) ?? []) for (const item of pair) {
        if (item && scopes.get(key(item))?.status === 'ready') keep.add(item);
      }
      return keep;
    };
    const keep = pinned();
    const needed = new Set<RecordedInvocation>();
    for (const anchor of keep) for (const part of options.path(anchor)) needed.add(part);
    for (const part of path) needed.add(part);
    if (needed.size > 64) throw unavailable();
    const next = options.create();
    const stop = new AbortController();
    const promise = Promise.resolve().then(async () => {
      try {
        await read(next, [...needed], stop.signal);
        const ready = next.source.getSnapshot().scopes;
        if (staging?.next !== next || stop.signal.aborted ||
            Array.from(pinned()).some(item => ready.get(key(item))?.status !== 'ready')) throw unavailable();
        staging = undefined;
        previous = request;
        options.replace(next);
      } finally {
        if (staging?.next === next) cancel();
        notify();
      }
    });
    staging = { target: request, next, stop, count: 0, promise };
    return join(staging, signal);
  }

  // Independent caller interest, including two views asking for one new path.
  function join(job: Pending, signal?: AbortSignal) {
    job.count++;
    return new Promise<void>((resolve, reject) => {
      const abort = () => {
        reject(unavailable());
        if (--job.count === 0 && staging === job) cancel();
      };
      job.promise.then(resolve, reject).finally(() => signal?.removeEventListener('abort', abort));
      if (signal?.aborted) abort();
      else signal?.addEventListener('abort', abort, { once: true });
    });
  }
  function cancel() {
    const pending = staging;
    staging = undefined;
    pending?.stop.abort();
    pending?.next.dispose();
  }
  return { load, dispose() { disposed = true; cancel(); notify(); } };
}

import { CHILD_TREE, entries, field, own, record } from '../../core/recordingSourceCodec/fields.js';

/**
 * Only for the two JSON fields already detached, bounded and deeply frozen
 * by readRecordingSourceRoot. Give the native copier one identity per equal
 * value in this snapshot. Never intern stages, invocation addresses or graphs.
 * The original DTO and its cursor identities remain with Lens.
 */
export function shareHistory<L, S>(commitLog: L, sharedState: S): { commitLog: L; sharedState: S } {
  type Entry = { value: unknown; token: unknown };
  const pool = new Map<string, Entry>();

  function visit(value: unknown): Entry {
    if (value === null || typeof value !== 'object') {
      // JSON has no spelling for negative zero. A tagged array cannot be
      // confused with a primitive, or with a numeric object reference.
      return { value, token: Object.is(value, -0) ? ['-0'] : value };
    }
    const array = Array.isArray(value);
    const keys = Object.keys(value);
    const rows = keys.map(key => visit((value as Record<string, unknown>)[key]));
    // Encode just this level. Child objects are referenced by a unique ID,
    // so a deep history is processed once and key order remains significant.
    const key = JSON.stringify([array, keys, rows.map(row => row.token)]);
    const prior = pool.get(key);
    if (prior) return prior;
    const same = keys.every((name, i) => Object.is((value as Record<string, unknown>)[name], rows[i]!.value));
    const copy = same ? value : Object.freeze(array
      ? rows.map(row => row.value)
      : Object.fromEntries(keys.map((name, i) => [name, rows[i]!.value])));
    const entry = { value: copy, token: [pool.size] };
    pool.set(key, entry);
    return entry;
  }

  return { commitLog: visit(commitLog).value as L, sharedState: visit(sharedState).value as S };
}

/** The host's reply is still external. Own its JSON under the existing
 * child limits before looking for equal state. The renderer still validates
 * the result against the selected native address. */
export function shareInvocation(reply: unknown): unknown {
  const raw = record(reply);
  if (entries(raw).some(([name]) => !['result', 'graph', 'narrativeEntries'].includes(name)) || !Object.prototype.hasOwnProperty.call(raw, 'result'))
    throw new Error('The recorded invocation reply could not be read.');
  // Preserve the renderer's optional graph and narrative. It owns and
  // admits each under its own budget, including checks on the graph prefix.
  const graph = field(raw, 'graph'), narrativeEntries = field(raw, 'narrativeEntries');
  const extras = { ...(graph !== undefined && { graph }), ...(narrativeEntries !== undefined && { narrativeEntries }) };
  const result = record(own(field(raw, 'result'), CHILD_TREE));
  const context = record(field(result, 'treeContext'));
  if (!Object.prototype.hasOwnProperty.call(context, 'history') || !Object.prototype.hasOwnProperty.call(context, 'globalContext')) return { result, ...extras };
  const { commitLog: history, sharedState: globalContext } = shareHistory(context.history, context.globalContext);
  return { ...extras, result: { ...result, treeContext: { ...context, history, globalContext } } };
}

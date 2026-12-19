/** Project only the fields the reader draws. Never use application error text or arbitrary payloads. */
export function check(ok: unknown): asserts ok {
  if (!ok) throw new TypeError('invalid-data');
}

export function field(value: unknown, key: string): unknown {
  check(value && typeof value === 'object' && !Array.isArray(value));
  const d = Object.getOwnPropertyDescriptor(value, key);
  check(!d || (d.enumerable && 'value' in d));
  return d?.value;
}

export function text(value: unknown, max = 2048): string {
  check(typeof value === 'string' && value.length > 0 && value.length <= max && value.trim());
  return value;
}

export function list<T>(value: unknown, read: (item: unknown) => T, max = 100): T[] {
  check(Array.isArray(value) && value.length <= max);
  return Array.from({ length: value.length }, (_, i) => {
    const item = Object.getOwnPropertyDescriptor(value, i);
    check(item?.enumerable && 'value' in item);
    return read(item.value);
  });
}

export function codes(value: unknown): string[] {
  const entries = list(value, gap => text(field(gap, 'code'), 80), 1000);
  return [...new Set(entries)];
}

export function coverage(value: unknown) {
  const confidence = field(value, 'confidence');
  const gaps = codes(field(value, 'gaps'));
  check((confidence === 'incomplete' && gaps.length) || (confidence === 'complete' && gaps.length === 0));
  return { confidence, gaps, linkGaps: codes(field(value, 'sourceLinkGaps') ?? []) };
}

function edge(value: unknown) {
  const kind = field(value, 'kind');
  const attribution = text(field(value, 'attribution'), 64);
  check(kind === 'control' ? attribution === 'recorded-control' :
    kind === 'data' && ['stage', 'recorded-write', 'recorded-read', 'recorded-derivation', 'per-write'].includes(attribution));
  return {
    from: text(field(value, 'from')),
    to: text(field(value, 'to')),
    kind: text(kind, 64),
    attribution,
    evidence: list(field(value, 'evidence'), text),
  };
}

export function direction(value: unknown) {
  const limits = coverage(value);
  const edges = list(field(value, 'edges'), edge, 1000);
  check(limits.gaps.length || !edges.some(edge => edge.attribution === 'stage'));
  return { ...limits, nodes: list(field(value, 'nodes'), text), edges };
}

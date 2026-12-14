import React from 'react';
import type { SavedCauseTarget } from '../../core/savedCause/types.js';
import { LABELS } from './labels.js';

/** Keep the exact IDs for requests. Number long or repeated names within the current result only. */
export function nodeNames(ids: Set<string>, targets: readonly SavedCauseTarget[]): Map<string, string> {
  const labels = new Map(targets.map(t => [t.nodeId, t.label]));
  const names = new Map<string, string>();
  const used = new Set<string>();
  for (const id of ids) {
    const short = labels.get(id) ?? (id.length <= 48 ? id : LABELS.node + ' ' + (names.size + 1));
    let label = short;
    for (let suffix = 2; used.has(label); suffix++) label = short + ' · ' + suffix;
    names.set(id, label);
    used.add(label);
  }
  return names;
}

export function NodeIds({ names }: { names: ReadonlyMap<string, string> }) {
  return (
    <details>
      <summary>{LABELS.nodes} ({names.size})</summary>
      <ul className="lens-plain-items">
        {[...names].map(([id, label]) => (
          <li key={id}>{label !== id && <bdi>{label} · </bdi>}<code>{id}</code></li>
        ))}
      </ul>
    </details>
  );
}

import React from 'react';
import type { SavedCauseView } from '../../core/savedCause/read.js';
import { LABELS } from './labels.js';
import { nodeNames, NodeIds } from './NodeNames.js';

type TraceView = Extract<SavedCauseView, { kind: 'trace' }>;
type Coverage = Pick<TraceView['proof']['backward'], 'confidence' | 'gaps' | 'linkGaps'>;

export function Limits({ value }: { value: Coverage }) {
  return (
    <>
      <span className="lens-plain-chip">{value.confidence}</span>
      {value.gaps.length > 0 && <div>{LABELS.gaps} · {value.gaps.join(', ')}</div>}
      {value.linkGaps.length > 0 && <div>{LABELS.sources} · {value.linkGaps.join(', ')}</div>}
    </>
  );
}

type Walk = TraceView['proof']['backward'];
type Name = (id: string) => string;

function Links({ walk, name }: { walk: Walk; name: Name }) {
  if (!walk.edges.length) return null;
  return (
    <details>
      <summary>{LABELS.edges} ({walk.edges.length})</summary>
      <ul className="lens-plain-items">
        {walk.edges.map((edge, index) => (
          <li key={index}>
            <bdi>{name(edge.from)}</bdi> → <bdi>{name(edge.to)}</bdi> · {edge.kind} · {edge.attribution}
            {edge.evidence.length > 0 && (
              <div>{LABELS.references} · <code>{edge.evidence.join(', ')}</code></div>
            )}
          </li>
        ))}
      </ul>
    </details>
  );
}

/** Node IDs stay opaque. Names never participate in routing or root selection. */
export function Trace({ view }: { view: TraceView }) {
  const { nodeId, root, path, backward, impact, alternatives } = view.proof;
  const ids = new Set([nodeId, ...backward.nodes, ...impact.nodes, ...alternatives]);
  const names = nodeNames(ids, view.targets);
  const name = (id: string) => names.get(id) ?? id;

  return (
    <>
      <div>{LABELS.selected} · <bdi>{name(nodeId)}</bdi></div>
      <div>{LABELS.parents} <Limits value={backward} /></div>
      {root !== undefined && (
        <>
          <div><strong>{LABELS.dependency}</strong> · <bdi>{name(root)}</bdi></div>
          <ol className="lens-plain-items" aria-label={LABELS.path}>
            {path.map(id => <li key={id}><bdi>{name(id)}</bdi></li>)}
          </ol>
        </>
      )}
      {alternatives.length > 0 && <div>{LABELS.alternatives} · {alternatives.map(name).join(', ')}</div>}
      <Links walk={backward} name={name} />
      <div>{LABELS.impact} <Limits value={impact} /></div>
      {impact.nodes.length > 0 && <div>{impact.nodes.map(name).join(', ')}</div>}
      <Links walk={impact} name={name} />
      <NodeIds names={names} />
      <div className="lens-plain-withheld">{view.note}</div>
    </>
  );
}

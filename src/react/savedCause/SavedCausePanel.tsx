import React, { useId } from 'react';
import type { SavedCauseView } from '../../core/savedCause/read.js';
import type { SavedCauseReader } from '../../core/savedCause/types.js';
import { ensureLensStyles } from '../lensStyles.js';
import { LABELS } from './labels.js';
import { nodeNames, NodeIds } from './NodeNames.js';
import { Limits, Trace } from './Trace.js';
import { useSavedCause } from './useSavedCause.js';

export interface SavedCausePanelProps {
  /** A stable callback bound to one authorized scope, record and revision. */
  readonly reader: SavedCauseReader;
}

function Steps({ view, select }: {
  view: Extract<SavedCauseView, { kind: 'steps' }>;
  select: (nodeId: string) => void;
}) {
  const marks = new Map(view.marks?.nodes.map(n => [n.nodeId, n.marks]));
  const targets = nodeNames(new Set([...view.targets.map(t => t.nodeId), ...marks.keys()]), view.targets);
  return (
    <>
      <div>{LABELS.steps} {view.marks && <Limits value={view.marks} />}</div>
      {!targets.size && !view.marks?.gaps.length && <div>{LABELS.none}</div>}
      <ul className="lens-plain-lines">
        {[...targets].map(([id, label]) => (
          <li key={id}>
            <button type="button" className="lens-plain-button" onClick={() => select(id)}>
              <bdi>{label}</bdi>
            </button>{' '}
            {marks.get(id)?.join(', ')}
          </li>
        ))}
      </ul>
      {targets.size > 0 && <NodeIds names={targets} />}
      {view.note && <div className="lens-plain-withheld">{view.note}</div>}
    </>
  );
}

/** Optional saved evidence reader. No request runs before the user opens it. */
export function SavedCausePanel(props: SavedCausePanelProps) {
  return <AnswerTrace {...props} />;
}

export function AnswerTrace({ reader, answer }: SavedCausePanelProps & { answer?: object }) {
  ensureLensStyles();
  const id = useId();
  const { view, close, discover, select } = useSavedCause(reader, answer);
  const open = view !== undefined;
  return (
    <div className="lens-plain-line">
      <button type="button" className="lens-plain-button" onClick={open ? close : discover}
        aria-expanded={open} aria-controls={id}>
        {open ? LABELS.close : LABELS.open}
      </button>
      <div id={id} hidden={!open} aria-live="polite">
        {view === 'loading' ? <div>{LABELS.loading}</div> : view && (
          <div className="lens-plain-one">
            {view.kind === 'steps' && <Steps view={view} select={select} />}
            {view.kind === 'gap' && <><Limits value={view.limits} /><div>{view.note}</div></>}
            {view.kind === 'trace' && <Trace view={view} />}
            {view.kind === 'unknown' && <div>{LABELS[view.reason]}</div>}
            {view.kind !== 'steps' && (
              <button type="button" className="lens-plain-show" onClick={discover}>
                {view.kind === 'trace' ? LABELS.back : LABELS.again}
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

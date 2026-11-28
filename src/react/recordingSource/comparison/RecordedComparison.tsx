import React, { useLayoutEffect, useMemo, useRef, useState } from 'react';
import { CompareBranchesPanel } from '../../components/CompareBranchesPanel.js';
import { cursorIntent, hasCursorIntent } from '../../cursorIntent.js';
import type { SharedCursor } from '../../useSharedCursor.js';
import type { LensRecordingSource } from '../types.js';
import { extendsPath, recordedFork, type RecordedFork } from './occurrence.js';
import { readSide, sameAddress, targetBelongsTo, type SideEvidence } from './side.js';
import { readSlots, type SideSlots } from './slots.js';

interface Panel {
  readonly source: LensRecordingSource;
  readonly fork: RecordedFork;
  readonly read: AbortController;
  navigation?: AbortController;
}

export function RecordedComparison({ source, path, shared, enter }: {
  readonly source: LensRecordingSource;
  readonly path: readonly string[];
  readonly shared: SharedCursor | undefined;
  readonly enter: (path: readonly string[]) => void;
}) {
  const fork = useMemo(() => recordedFork(source.getSnapshot()), [source]);
  const active = useRef<Panel>();
  const trigger = useRef<HTMLButtonElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const [view, setView] = useState<{ readonly panel: Panel; readonly sides: readonly SideEvidence[]; readonly slots: readonly (SideSlots | undefined)[] }>();
  const [failed, setFailed] = useState<number>();
  const [openedSource, setOpenedSource] = useState<LensRecordingSource>();
  const moveOwner = useRef(shared?.moveTo);
  moveOwner.current = shared?.moveTo;
  const current = view?.panel === active.current && view?.panel.source === source ? view : undefined;

  useLayoutEffect(() => () => {
    active.current?.read.abort();
    active.current?.navigation?.abort();
    active.current = undefined;
  }, [source]);
  useLayoutEffect(() => { if (current?.panel) closeButton.current?.focus(); }, [current?.panel]);

  function open() {
    if (!fork || active.current) return;
    const panel: Panel = { source, fork, read: new AbortController() };
    active.current = panel;
    setOpenedSource(source);
    setFailed(undefined);
    setView({ panel, sides: fork.sides.map(side => ({ status: side.request ? 'pending' : 'unavailable' })), slots: [] });
    for (const [index, side] of fork.sides.entries()) {
      if (!side.request) continue;
      void readSide(source, fork, side.request, panel.read.signal).then(async result => {
        if (active.current !== panel || panel.read.signal.aborted) return;
        setView(previous => previous?.panel === panel ? {
          ...previous, sides: previous.sides.map((value, at) => at === index ? result : value),
        } : previous);
        if (result.status !== 'ready' || result.witness === undefined) return;
        const slots = await readSlots(source, result.witness, panel.read.signal);
        if (active.current !== panel || panel.read.signal.aborted) return;
        setView(previous => previous?.panel === panel ? {
          ...previous, slots: previous.sides.map((_, at) => at === index ? slots : previous.slots[at]),
        } : previous);
      }).catch(() => {
        if (active.current !== panel || panel.read.signal.aborted) return;
        setView(previous => previous?.panel === panel ? {
          ...previous, sides: previous.sides.map((value, at) => at === index ? { status: 'unavailable' } : value),
        } : previous);
      });
    }
  }

  function close() {
    active.current?.read.abort();
    active.current?.navigation?.abort();
    active.current = undefined;
    setView(undefined);
    trigger.current?.focus();
  }

  async function navigate(panel: Panel, index: number, result: SideEvidence) {
    const branch = panel.fork.sides[index]?.request;
    if (active.current !== panel || shared === undefined || branch === undefined || result.status !== 'ready' ||
        result.link === undefined || !targetBelongsTo(branch, result.link.address, result.link.kind)) return;
    const ownsIntent = cursorIntent(shared);
    if (ownsIntent === undefined) return;
    panel.navigation?.abort();
    const request = new AbortController();
    panel.navigation = request;
    setFailed(undefined);
    let resolved;
    try { resolved = await source.resolveAddress(result.link.address, { signal: request.signal }); } catch { /* Present a neutral refusal below. */ }
    if (active.current !== panel || panel.navigation !== request || request.signal.aborted ||
        moveOwner.current !== shared.moveTo || !ownsIntent()) return;
    if (resolved === undefined || !sameAddress(result.link.address, resolved)) { setFailed(index); return; }
    enter(resolved.drillPath ?? []);
    shared.moveTo(resolved);
  }

  const onComparedSide = openedSource === source && fork?.sides.some(({ request }) =>
    request !== undefined && (extendsPath(path, request.invocationPath) ||
      (path.length === request.invocationPath.length && request.invocationPath.every((part, index) => path[index] === part))));
  if (current === undefined && (fork === undefined || (path.length > 0 && !onComparedSide))) return null;
  return <section aria-label="Recorded fork comparison" style={{ flex: '0 1 auto', minHeight: 0, maxHeight: '48%', overflow: 'auto' }}>
    <button ref={trigger} type="button" aria-expanded={current !== undefined} aria-disabled={current !== undefined} onClick={open}>Compare branches</button>
    {current && <CompareBranchesPanel close={<button ref={closeButton} type="button" onClick={close}>Close comparison</button>}
      saved={current.panel.fork.sides.map((side, index) => {
        const result = current.sides[index]!;
        const slots = current.slots[index];
        return <article key={index} className="lens-compare-branches__column" aria-label={`Branch ${side.label}`}>
          <h3>{side.label}</h3>
          {result.status === 'pending' ? <p role="status">Loading recorded branch</p>
            : result.status === 'unavailable' ? <p role="status">Recorded branch unavailable</p>
            : <>
              <h4>Response</h4>
              <p>{result.response ?? 'Recorded detail unavailable'}</p>
              {result.usage && <p>Input tokens: {result.usage.input} · Output tokens: {result.usage.output}</p>}
              {result.witness && (['systemPrompt', 'messages', 'tools'] as const).map((name, at) => {
                const value = slots?.[name];
                return <section key={name} className="lens-compare-branches__section">
                  <h4>{['System prompt', 'Messages', 'Tools'][at]}</h4>
                  <p style={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>{value === undefined ? 'Loading recorded detail'
                    : value.state === 'recorded' ? value.text
                    : value.state === 'none' ? 'None recorded' : 'Recorded detail unavailable'}</p>
                </section>;
              })}
              {result.link && hasCursorIntent(shared) && <button type="button" onClick={() => void navigate(current.panel, index, result)}>
                {result.link.kind === 'response' ? 'Open recorded response' : 'Open first recorded stop'}
              </button>}
              {failed === index && <p role="status">Recorded detail unavailable</p>}
            </>}
        </article>;
      })} />}
  </section>;
}

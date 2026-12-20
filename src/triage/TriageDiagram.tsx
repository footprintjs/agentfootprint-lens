/** @jsxRuntime automatic */
/** Presentation only. The host owns authorization, data acquisition and domain calculations. */
import { useEffect, useInsertionEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import type { DiagramDefinition, DiagramEdge, DiagramNode, DiagramReading, DiagramState } from './model.js';
import { GroupedNodes } from './GroupedNodes.js';
import { appearanceStyle, type TriageAppearance } from './appearance.js';
import { triageStyles } from './styles.js';

export type ReplayStep = Readonly<{ label: string; state: DiagramState; note: string }>;
export interface TriageDiagramProps {
  readonly state: DiagramState;
  readonly title: ReactNode;
  /** Set by the embedding surface. Standalone diagrams retain their light background. */
  readonly mode?: 'light' | 'dark';
  /** Optional host palette and fonts. Use with the corresponding light or dark mode. */
  readonly appearance?: TriageAppearance;
  readonly subtitle?: ReactNode;
  readonly badge?: string;
  readonly summary?: ReactNode;
  readonly replay?: readonly ReplayStep[];
  /** Display emphasis only. Never substitute a different measurement or selection. */
  readonly spotlight?: {
    readonly current: ReadonlySet<string>;
    readonly next: ReadonlySet<string>;
    readonly controls: ReactNode;
    readonly stop: () => void;
  };
  readonly actions?: ReactNode;
  readonly footer?: ReactNode;
  /** Optional topology guidance for inspection even before a reading arrives. */
  readonly layerInfo?: (id: string) => { team: string; source: string; hint: string } | undefined;
  /** A host can suggest the next step only after the observation is complete. */
  readonly renderNext?: (node?: DiagramNode) => ReactNode;
  readonly showTeams?: boolean;
  readonly testId?: string;
  readonly renderIcon?: (node: DiagramNode) => ReactNode;
}

const digits = /* @__PURE__ */ new Intl.NumberFormat('en-US', { maximumSignificantDigits: 15 });
function valueOf(row: DiagramReading) {
  if (row.status === 'measured') return digits.format(row.value) + ' ' + row.unit;
  return 'label' in row ? row.label : row.status === 'checking' ? 'Checking…' : 'Unchecked';
}

/** Follow actual edge IDs. A branch, cycle or gap does not make adjacent cards neighbors. */
function orderedPath({ nodes, edges }: DiagramDefinition) {
  if (edges.length !== nodes.length - 1) return;
  const next = new Map(edges.map(e => [e.from, e.to]));
  const targets = new Set(edges.map(e => e.to));
  if (next.size !== edges.length || targets.size !== edges.length) return;
  const path: DiagramNode[] = [];
  let node = nodes.find(n => !targets.has(n.id));
  while (node && path.length < nodes.length) {
    path.push(node);
    const id = next.get(node.id);
    node = nodes.find(n => n.id === id);
  }
  return path.length === nodes.length ? path : undefined;
}

function confirmed(state: DiagramState, from: string, to: string) {
  return state.edges.some(edge => edge.from === from && edge.to === to);
}
function EdgeList({ state }: { state: DiagramState }) {
  const labels = new Map(state.definition.nodes.map(n => [n.id, n.label]));
  return <ul className="nt-edges" aria-label="Connections">{state.definition.edges.map(({ from, to }: DiagramEdge, i) => {
    const linked = confirmed(state, from, to);
    return <li key={i} data-edge-from={from} data-edge-to={to} data-confirmed={linked}>
      {labels.get(from)} → {labels.get(to)} · {linked ? 'Mapped' : 'Unverified'}
    </li>;
  })}</ul>;
}

/** Columns fold back on the next row. Layout positions never identify evidence. */
function position(i: number, columns: number, key: string) {
  const row = Math.floor(i / columns);
  const col = i % columns;
  return { ['--' + key]: (row + 1) + ' / ' + (row % 2 ? columns - col : col + 1) };
}
function symbol(status: DiagramReading['status']) {
  if (status === 'measured') return '✓ ';
  if (status === 'mapped') return '◇ ';
  if (status === 'checked') return '• ';
  if (status === 'attention') return '! ';
  return status === 'checking' || status === 'pending' ? '' : '× ';
}

function Nodes({ state, selected, onSelect, showTeams, renderIcon, spotlight, layerInfo }: Pick<TriageDiagramProps,
  'state' | 'showTeams' | 'renderIcon' | 'spotlight' | 'layerInfo'> & {
  selected?: string; onSelect: (id: string) => void;
}) {
  const path = orderedPath(state.definition);
  const nodes = path ?? state.definition.nodes;
  const wide = Math.min(nodes.length, 8);
  const small = Math.min(nodes.length, 4);
  const grouped = nodes.some(n => n.group !== undefined);
  const button = (node: DiagramNode, i: number) => {
    const row = state.nodes.get(node.id)!;
    const target = grouped ? undefined : path?.[i + 1];
    const linked = target && confirmed(state, node.id, target.id);
    const source = 'source' in row || 'team' in row
      ? (showTeams ? row.team : row.source) ?? row.source ?? row.team : undefined;
    const unresolved = row.status === 'checking' || row.status === 'pending';
    const route = (cols: number) => (i + 1) % cols === 0 ? 'down' : Math.floor(i / cols) % 2 === 0 ? 'right' : 'left';
    return <button type="button" key={node.id} data-hop={i} data-node-id={node.id} data-group={node.group} data-state={row.status} data-mapped={row.status === 'missing' ? row.mapped : undefined}
      data-spotlight={spotlight?.current.has(node.id) ? 'current' : spotlight?.next.has(node.id) ? 'next' : undefined}
      disabled={unresolved && !layerInfo?.(node.id)} aria-pressed={selected === node.id} onClick={() => onSelect(node.id)}
      style={grouped ? undefined : { ...position(i, wide, 'cell'), ...position(i, small, 'compact') } as CSSProperties}>
      <strong>{node.label}</strong>
      <span className="nt-device" aria-hidden="true">{renderIcon?.(node) ?? <Device icon={node.icon} />}</span>
      {target && <span data-edge-from={node.id} data-edge-to={target.id} data-confirmed={linked}
        data-wide={route(wide)} data-small={route(small)} className="nt-link">
        <span className="nt-sr">{linked ? 'Mapped to ' : 'Unverified link to '}{target.label}</span>
      </span>}
      <span className="nt-measure">{source && <small>{source}</small>}<b>{symbol(row.status)}{valueOf(row)}</b></span>
    </button>;
  };
  if (grouped) return <GroupedNodes state={state} render={button} fallback={<EdgeList state={state} />} />;
  return <>
    {path && nodes.length > 1 && <div className="nt-key"><span>→ Request</span><span>← Response</span><span>Dashed = unverified</span></div>}
    <div className="nt-hops" style={{ '--wide': wide, '--small': small } as CSSProperties}>
      {nodes.map(button)}
    </div>
    {!path && state.definition.edges.length > 0 && <EdgeList state={state} />}
  </>;
}

function Device({ icon }: { icon?: string }) {
  return <svg viewBox="0 0 100 80" fill="#d8e6f7" stroke="#26384c" strokeWidth="1.8" strokeLinejoin="round">
    {icon === 'database' ? <>
      <path d="M24 21h52v38a26 10 0 0 1-52 0z" /><ellipse cx="50" cy="21" rx="26" ry="10" fill="#fff"/>
      <path d="M24 33a26 10 0 0 0 52 0m-52 13a26 10 0 0 0 52 0" fill="none" />
    </> : icon === 'browser' ? <>
      <path d="M18 15h64v45H18zM18 26h64M36 66h28M50 60v6"/><path d="M24 21h4m4 0h4M28 37h44m-44 8h27"/>
    </> : icon === 'gateway' ? <>
      <path d="M50 8 83 40 50 72 17 40z" fill="#e9ddf7"/><path d="M31 40h36M54 28l13 12-13 12" fill="none"/>
    </> : [0,1,2].map(i => <g key={i} transform={'translate(0 ' + i*18 + ')'}>
      <rect x="21" y="14" width="58" height="15" rx="3"/><circle cx="31" cy="21" r="2" fill="#649c71"/><path d="M50 21h21"/>
    </g>)}
  </svg>;
}

function Panel({ state, footer, summary, replay, renderIcon, renderNext, showTeams, spotlight, layerInfo }: TriageDiagramProps) {
  const [active, select] = useState<string>();
  const finding = useRef<HTMLDivElement>(null);
  const [step, seek] = useState<number>();
  const [playing, play] = useState(false);
  const frames = replay && replay.length > 1 && replay.every(f => f.state.scope === state.scope &&
    f.state.definition.id === state.definition.id) ? replay : undefined;
  const last = (frames?.length ?? 1) - 1;
  const index = Math.min(step ?? last, last);
  const done = index === last;
  const frame = !done ? frames?.[index] : undefined;
  const visible = frame?.state ?? state;
  const row = active && !frame ? state.nodes.get(active) : undefined;
  const detail = row && ('label' in row || row.status === 'measured') ? row : undefined;
  const guide = row && layerInfo?.(row.nodeId);
  const node = (detail || guide) && state.definition.nodes.find(n => n.id === active);
  const owner = detail?.team ?? guide?.team;
  const source = detail?.source ?? guide?.source;
  const needed = !detail || ['missing', 'refused', 'failed'].includes(detail.status);
  useEffect(() => {
    if (active) finding.current?.scrollIntoView?.({ block: 'nearest' });
  }, [active]);
  useEffect(() => {
    if (!playing || done) return;
    const id = setTimeout(() => {
      if (index + 1 === last) play(false);
      seek(index + 1);
    }, 1450);
    return () => clearTimeout(id);
  }, [playing, index, done, last]);
  function jump(i: number) { play(false); seek(i); select(undefined); }
  return <>
    {spotlight && <div data-triage-controls="" style={{ display: 'contents' }}>{spotlight.controls}</div>}
    <Nodes spotlight={spotlight} layerInfo={frame ? undefined : layerInfo} renderIcon={renderIcon}
      showTeams={showTeams} state={visible} selected={node?.id} onSelect={id => {
      jump(last); select(active === id ? undefined : id);
    }} />
    <div className="nt-controls">
      {frames && <>
        <button data-testid="triage-replay" type="button" onClick={() => {
          if (done) { seek(0); select(undefined); }
          play(!playing);
        }}>{playing ? 'Ⅱ Pause' : done ? '↻ Replay' : '▷ Play'}</button>
        <button type="button" aria-label="Previous evidence step" disabled={!index} onClick={() => jump(index - 1)}>‹</button>
        <button type="button" aria-label="Next evidence step" disabled={done} onClick={() => jump(index + 1)}>›</button>
        <span>{index + 1}/{frames.length} · {frames[index]?.label}</span>
      </>}
      <span className="nt-spacer" />
      {frame ? <button type="button" onClick={() => jump(last)}>Summary</button> :
        node ? <button type="button" onClick={() => select(undefined)}>Close detail</button> :
        [...state.nodes.values()].some(r => 'label' in r || r.status === 'measured' || (layerInfo && r.status === 'checking')) &&
          <span>Select a layer to inspect</span>}
    </div>
    {(frame || node || summary) && <div className="nt-finding" ref={finding} aria-live="polite">
      {frame ? <strong>{frame.note}</strong> : row && node ? <>
        {owner && <small>Owner · {owner}</small>}
        <strong>{node.label} · {valueOf(row)}</strong>
        {source && <div><b>{needed ? 'Source to check' : 'Source'}</b> · {source}</div>}
        <div>{detail?.detail ?? guide?.hint}</div>
      </> : summary}
      {!frame && (!node || detail) && renderNext?.(node)}
    </div>}
    {footer}
  </>;
}

// Keep host controls focused while a new scope resets the inspector and playback.
export function TriageDiagram(props: TriageDiagramProps) {
  const { state, title, subtitle, badge, actions, testId } = props;
  useInsertionEffect(() => {
    if (document.querySelector('style[data-lens-triage]')) return;
    const sheet = document.createElement('style');
    sheet.setAttribute('data-lens-triage', '');
    sheet.textContent = triageStyles;
    document.head.appendChild(sheet);
  }, []);
  return <section className="lens-triage" data-theme={props.mode ?? 'light'} data-testid={testId} data-diagram-id={state.definition.id} aria-label="Triage View">
    <div className="nt-paper" style={appearanceStyle(props.appearance)} onClickCapture={event => {
      const button = (event.target as HTMLElement).closest('button');
      if (button && !button.closest('[data-triage-controls]')) props.spotlight?.stop();
    }}>
      <header className="nt-toolbar">
        <strong>Triage View</strong>{badge && <span className="nt-seed">{badge}</span>}
        <span className="nt-spacer" />{actions}
      </header>
      <h2>{title}</h2>
      {subtitle && <div className="nt-window">{subtitle}</div>}
      <Panel key={JSON.stringify([state.scope, state.definition.id])} {...props} />
    </div>
  </section>;
}

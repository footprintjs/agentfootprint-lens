/** @jsxRuntime automatic */
import { useEffect, useLayoutEffect, useRef, type ReactNode } from 'react';
import type { DiagramDefinition, DiagramNode, DiagramState } from './model.js';

type Zone = { group?: string; ranks: DiagramNode[][] };

/** Follow incoming links, preserving sibling order from the preceding rank. Only
 * combine consecutive ranks with a single shared group. A join waits for all parents. */
function layout({ nodes, edges }: DiagramDefinition) {
  const byId = new Map(nodes.map(n => [n.id, n]));
  const incoming = new Map(nodes.map(n => [n.id, 0]));
  for (const { to } of edges) incoming.set(to, incoming.get(to)! + 1);
  const depth = new Map<string, number>();
  const ranks: DiagramNode[][] = [];
  let ready = nodes.filter(n => incoming.get(n.id) === 0);
  while (ready.length) {
    const next: DiagramNode[] = [];
    for (const node of ready) {
      depth.set(node.id, ranks.length);
      for (const { from, to } of edges) {
        if (from !== node.id) continue;
        incoming.set(to, incoming.get(to)! - 1);
        if (!incoming.get(to)) next.push(byId.get(to)!);
      }
    }
    ranks.push(ready);
    ready = next;
  }
  // Explicit endpoint labels avoid drawing lines through unrelated cards in
  // cycles, very wide fans and graphs with links spanning intervening ranks.
  const list = depth.size !== nodes.length || ranks.some(r => r.length > 4) ||
    edges.some(({ from, to }) => depth.get(to) !== depth.get(from)! + 1);
  const rows = list ? [...ranks.flat(), ...nodes.filter(n => !depth.has(n.id))].map(n => [n]) : ranks;
  const bands: Zone[][] = [];
  for (const rank of rows) {
    const members = new Map<string | undefined, DiagramNode[]>();
    for (const node of rank) {
      const bucket = members.get(node.group) ?? [];
      bucket.push(node);
      members.set(node.group, bucket);
    }
    const last = bands[bands.length - 1];
    if (members.size === 1 && last?.length === 1 && last[0].group === rank[0].group) {
      last[0].ranks.push(rank);
    } else {
      bands.push([...members].map(([group, nodes]) => ({ group, ranks: [nodes] })));
    }
  }
  return { bands, list, count: rows.length };
}

/** The SVG is a pointer-transparent overlay. Measure real cards, including host
 * icons, after wrapping. No scroll offsets, assumed device widths or domain IDs. */
function useConnections(state: DiagramState, count: number) {
  const graph = useRef<HTMLDivElement>(null);
  const useMeasure = typeof document === 'undefined' ? useEffect : useLayoutEffect;
  useMeasure(() => {
    const root = graph.current!;
    const buttons = [...root.querySelectorAll<HTMLButtonElement>('button[data-node-id]')];
    const links = [...root.querySelectorAll<SVGPathElement>('path[data-edge-from]')];
    function draw() {
      const vertical = root.clientWidth < Math.max(420, count * 65);
      root.dataset.flow = vertical ? 'down' : 'across';
      const box = root.getBoundingClientRect();
      const anchors = new Map(buttons.map(b => {
        const rect = (vertical ? b : b.querySelector('.nt-device')!).getBoundingClientRect();
        const x = rect.left - box.left + rect.width / 2;
        const y = rect.top - box.top + rect.height / 2;
        const dx = vertical ? 0 : Math.min(rect.width * .38, rect.height * .62);
        const dy = vertical ? rect.height / 2 : 0;
        // A sideways group label moves above its members on a split row.
        // Stop at the label's top edge so the wire cannot obscure its text.
        const header = vertical && b.closest('.nt-band[data-mixed=true]') &&
          b.closest('.nt-zone')?.querySelector('.nt-zone-label');
        const top = header ? header.getBoundingClientRect().top - box.top : y - dy;
        return [b.dataset.nodeId!, { start: [x + dx, y + dy], end: [x - dx, top] }];
      }));
      for (const line of links) {
        const [x, y] = anchors.get(line.dataset.edgeFrom!)!.start;
        const [u, v] = anchors.get(line.dataset.edgeTo!)!.end;
        const mid = vertical ? (y + v) / 2 : (x + u) / 2;
        const controls = vertical ? [x, mid, u, mid] : [mid, y, mid, v];
        line.setAttribute('d', 'M' + [x, y] + ' C' + controls + ' ' + [u, v]);
      }
    }
    draw();
    if (typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(draw);
    observer.observe(root);
    for (const button of buttons) observer.observe(button);
    return () => observer.disconnect();
  }, [count, state]);
  return graph;
}

export function GroupedNodes({ state, render, fallback }: {
  state: DiagramState; render: (node: DiagramNode, i: number) => ReactNode; fallback: ReactNode;
}) {
  const { definition } = state;
  const { bands, list, count } = layout(definition);
  const graph = useConnections(state, count);
  const labels = new Map(definition.nodes.map(n => [n.id, n.label]));
  const groups = new Map(definition.groups?.map((g, i) => [g.id, { label: g.label, tone: i % 5 }]));
  let hop = 0;
  return <>
    {!list && definition.edges.length > 0 && <div className="nt-key">
      <span>Solid = mapped</span><span>Dashed = unverified</span>
    </div>}
    <div className="nt-hops nt-grouped" ref={graph}>
      {bands.map((band, i) => <div className="nt-band" key={i} data-mixed={band.length > 1}
        data-wide={band.some(zone => zone.ranks.some(r => r.length > 2))}
        style={{ flexGrow: band[0].ranks.length }}>
        {band.map(({ group, ranks }) => {
          const zone = group === undefined ? undefined : groups.get(group);
          const observed = ranks.some(rank => rank.some(n => {
            const row = state.nodes.get(n.id)!;
            return row.status === 'mapped' || row.status === 'measured' || row.status === 'checked'
              || row.status === 'attention' || (row.status === 'missing' && row.mapped);
          }));
          return <div className="nt-zone" key={group ?? ''} data-group={group} data-tone={observed ? zone?.tone : undefined}
            style={{ flexGrow: ranks[0].length }}>
            <span className="nt-zone-label">{zone?.label}</span>
            <div className="nt-ranks">{ranks.map((rank, j) =>
              <div key={j} className="nt-rank">{rank.map(n => render(n, hop++))}</div>)}</div>
          </div>;
        })}
      </div>)}
      {!list && <svg className="nt-connections" aria-label="Connections">
        {definition.edges.map(({ from, to }, i) => {
          const linked = state.edges.some(e => e.from === from && e.to === to);
          return <path key={i} data-edge-from={from} data-edge-to={to} data-confirmed={linked}>
            <title>{labels.get(from) + ' → ' + labels.get(to) + ' · ' + (linked ? 'Mapped' : 'Unverified')}</title>
          </path>;
        })}
      </svg>}
    </div>
    {list && fallback}
  </>;
}

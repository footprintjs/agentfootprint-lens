import { createContext, useContext, useRef } from 'react';
import { Handle, Position, type NodeProps } from '@xyflow/react';
import { createDagreTraceLayout, type TraceGraph } from 'footprint-explainable-ui/flowchart';
import type { HonestyTurn } from '../../core/honesty/projectHonestyTurn.js';
import type { RecordedStage, VerificationTrace } from '../../core/honesty/readVerification.js';
import { LensFlow } from '../LensFlow.js';
import { useNarrowRow } from '../narrowLayout.js';
import { T } from '../theme/index.js';

interface View {
  readonly trace: VerificationTrace;
  readonly trust: HonestyTurn['trust'];
  readonly active?: RecordedStage;
  readonly inspect: (stage: RecordedStage) => void;
}
const Selection = /* @__PURE__ */ createContext<View | undefined>(undefined);
const width = 252;
const height = 102;
const layout = /* @__PURE__ */ createDagreTraceLayout({ direction: 'LR', rankSep: 52, nodeWidth: width, nodeHeight: height });
const nodeTypes = { verification: DecisionNode };

function DecisionNode({ id }: NodeProps) {
  return <>
    <Handle type="target" position={Position.Left} isConnectable={false} />
    <DecisionButton id={id} />
    <Handle type="source" position={Position.Right} isConnectable={false} />
  </>;
}

function DecisionButton({ id, compact }: { id: string; compact?: boolean }) {
  const view = useContext(Selection);
  if (!view) return null;
  const decision = view.trace.stages.find(node => node.stageId === id);
  const stage = decision ?? view.trace.assessment;
  const selected = view.active?.stageId === id;
  const status = decision?.status ?? view.trust.title;
  const tone = decision?.status === 'Supported' ? T.toneOk : decision?.status === 'Contradicted' ?
    T.toneBad : decision ? T.toneWarn : T.textPrimary;
  return <button type="button" className="nodrag" aria-pressed={selected}
      aria-label={decision ? 'Inspect verifier ' + decision.slot : 'Inspect assessment'}
      onClick={event => { event.stopPropagation(); view.inspect(stage); }}
      style={{ width, height, boxSizing: 'border-box', borderRadius: 11, textAlign: 'left',
        background: T.bgElevated, border: '2px solid ' + (selected ? T.nodeCursor : T.border),
        cursor: 'pointer', color: T.textPrimary, fontFamily: T.fontSans, padding: '10px 16px',
        ...(compact && { width: '100%', height: 'auto', minHeight: 46, padding: '8px 12px',
          display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '2px 10px' }) }}>
      <span style={{ color: T.textSecondary, fontSize: 13 }}>{decision ? 'Verifier ' + decision.slot : 'STAND'}</span>
      <strong style={{ display: 'block', fontSize: compact ? 14 : 17, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', marginBlock: 4 }}>
        {decision ? decision.verifier ?? 'Unavailable' : 'Assess answer'}
      </strong>
      <span style={{ color: tone, fontSize: 14, fontWeight: 600 }}>{status}</span>
    </button>;
}

export function VerifierChart({ graph, ...view }: View & { graph: TraceGraph }) {
  const area = useRef<HTMLDivElement>(null);
  const compact = useNarrowRow(area) || graph.nodes.length > 3;
  return <div ref={area} style={{ position: 'relative', overflow: 'hidden', minHeight: 165, flex: '1 0 165px' }}>
    <Selection.Provider value={view}>
      {compact ? <div style={{ position: 'absolute', inset: 0, overflow: 'auto', padding: '8px 12px', display: 'grid', gap: 5, alignContent: 'start' }}>
        {[...view.trace.stages, view.trace.assessment].map(stage =>
          <DecisionButton key={stage.stageId} id={stage.stageId} compact />)}
      </div> : <LensFlow chart={{ graph, layout, nodeTypes }} style={{ minHeight: 0, height: '100%' }}
        showBackground={false} showControls={false} />}
    </Selection.Provider>
  </div>;
}

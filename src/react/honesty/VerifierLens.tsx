import { useMemo, useState } from 'react';
import { resolveAdmittedSourcePrefix } from '../../core/cursor/sourcePrefix.js';
import { readVerification, type RecordedStage, type VerificationTrace } from '../../core/honesty/readVerification.js';
import type { HonestyTurn } from '../../core/honesty/projectHonestyTurn.js';
import type { LensProps } from '../Lens.js';
import { useSharedCursor } from '../useSharedCursor.js';
import { cursorOwnsRecording } from '../cursorIntent.js';
import { useLensRecorder } from '../hooks/useLensRecorder.js';
import { lensThemeVars, T } from '../theme/index.js';
import { VerifierChart } from './VerifierChart.js';
import { verifierGraph } from './verifierGraph.js';
import { inspectDecision, selectedDecision } from './verifierNavigation.js';

/** Recheck the submitted turn against this recorder. A selection never supplies its own proof. */
function bind(recorder: LensProps['recorder'], runner: LensProps['runner'], turn?: HonestyTurn) {
  const proposed = turn?.verification;
  if (!turn || !proposed || !runner || recorder.observedRunner() !== runner ||
      !recorder.hasSingleObservedSource()) return;
  const position = proposed.assessment.position;
  const prefix = resolveAdmittedSourcePrefix(runner.getLastSnapshot(), position);
  if (prefix.status !== 'available' || prefix.state.status !== 'available') return;
  const trace = readVerification(prefix.state, prefix.position, {
    turn: proposed.turn, content: turn.sentences.map(sentence => sentence.text).join(''), standing: turn.trust.state,
  });
  if (!trace || trace.assessment.runtimeStageId !== proposed.assessment.runtimeStageId ||
      trace.stages.length !== proposed.stages.length || trace.stages.some((item, i) => {
        const expected = proposed.stages[i];
        return !expected || item.runtimeStageId !== expected.runtimeStageId ||
          item.verifier !== expected.verifier || item.status !== expected.status || item.checkIndex !== expected.checkIndex;
      })) return;
  const graph = verifierGraph(runner, trace);
  return graph && { trace, graph };
}

function Detail({ trace, active, trust, inspect }: {
  trace: VerificationTrace;
  active?: RecordedStage;
  trust: HonestyTurn['trust'];
  inspect: (stage: RecordedStage) => void;
}) {
  if (!active) return <p>Select a decision to inspect its recorded stage.</p>;
  const decision = trace.stages.find(item => item === active);
  const linked = trace.stages.filter(item => item.evidence.length > 0);
  return <>
    {decision ? <>
      <strong>Verifier {decision.slot} · {decision.verifier ?? 'Unavailable'} · {decision.status}</strong>
      <p>{decision.explanation}</p>
      {decision.evidence.length > 0 ?
        <button type="button" style={{ background: T.bgSecondary, color: T.textPrimary, font: 'inherit',
          border: '1px solid ' + T.border, borderRadius: 6, padding: '5px 10px', cursor: 'pointer' }}
          onClick={() => inspect(trace.report)}>Inspect evidence</button> :
        <span>This check has no linked artifact reference.</span>}
    </> : active === trace.assessment ? <>
      <strong>Assess answer · {trust.title}</strong>
      <p>{trust.sentence}</p>
    </> : <>
      <strong>Resolved evidence in the admitted report</strong>
      {linked.map(item => <p key={item.stageId}>Verifier {item.slot} · Reference {item.evidence.map(i => i + 1).join(', ')}</p>)}
      <p>Reference numbers identify entries in this report. Source values are hidden.</p>
    </>}
    <p style={{ color: T.textSecondary, fontFamily: T.fontMono, fontSize: 12, marginBottom: 0 }}>
      {active.runtimeStageId} · local commit {active.position.committedThroughIdx}
      {decision && decision.checkIndex !== null && ' · answerValidation.checks[' + decision.checkIndex + ']'}
    </p>
  </>;
}

/** One address owner for both the chart and the inspector, including an embedding Lens. */
export function VerifierLens({ recorder, runner, shared, theme, verification: turn, recordingSource }: LensProps) {
  const local = useSharedCursor(shared ? undefined : recorder);
  const cursor = shared ?? local;
  const version = useLensRecorder(recorder).getVersion();
  const bound = useMemo(() => bind(recorder, runner, turn), [recorder, runner, turn, version]);
  const [failure, setFailure] = useState<{ trace: VerificationTrace; target: typeof cursor.target }>();
  if (!bound || !turn || !cursorOwnsRecording(cursor, recorder)) {
    return <p role="status">No verifiable decision stages are available for this recording.</p>;
  }
  const { trace, graph } = bound;
  const active = selectedDecision(trace, cursor);
  const failed = failure?.trace === trace && failure.target === cursor.target;
  function inspect(stage: RecordedStage) {
    const ok = recorder.getVersion() === version && inspectDecision(trace, stage, cursor, recordingSource);
    setFailure(ok ? undefined : { trace, target: cursor.target });
  }
  return <section aria-label="STAND verification" style={{ ...lensThemeVars(theme), height: '100%',
    boxSizing: 'border-box', display: 'flex', flexDirection: 'column', overflow: 'auto',
    background: T.bgPrimary, color: T.textPrimary, fontFamily: T.fontSans, fontSize: 14, lineHeight: 1.5 }}>
    <header style={{ padding: '16px 20px 0' }}>
      <strong style={{ fontSize: 17 }}>Recorded verifier decisions</strong>
      <div style={{ color: T.textSecondary }}>Each stage reads a completed check before STAND assesses the answer.</div>
    </header>
    <VerifierChart graph={graph} trace={trace} trust={turn.trust} active={active} inspect={inspect} />
    <section aria-label="Decision details" aria-live="polite" style={{ padding: '16px 20px', overflowWrap: 'anywhere',
      borderTop: '1px solid ' + T.border, background: T.bgElevated, minHeight: 130 }}>
      {failed ? <p role="status">This recorded stage is unavailable.</p> :
        <Detail trace={trace} trust={turn.trust} inspect={inspect} active={active} />}
    </section>
  </section>;
}

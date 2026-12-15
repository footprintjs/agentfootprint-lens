import { fireEvent, render, screen } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import { observeRecording, type Recording } from '../../core/observeRecording.js';
import { projectHonestyTurn } from '../../core/honesty/projectHonestyTurn.js';
import { verifierRecording } from '../../core/honesty/verificationFixture.test-helper.js';
import { scrubAxisFor } from '../../core/group/scrubAxisFor.js';
import { Lens } from '../Lens.js';
import { useSharedCursor } from '../useSharedCursor.js';
import { T } from '../theme/index.js';

function replay() {
  const { recording, history, sourcePosition } = verifierRecording();
  const snapshot = { ...recording.snapshot, commitLog: ['open#1', 'ask#2', 'final#3', 'final#4'].map(
    (runtimeStageId, idx) => ({ idx, runtimeStageId, stageId: runtimeStageId.split('#')[0],
      overwrite: {}, updates: {}, trace: [] }),
  ) };
  const run = { ...recording, snapshot };
  const turn = projectHonestyTurn(run, { startEventIndex: 0 });
  const observed = observeRecording(run as unknown as Recording, { debug: false });
  const root = scrubAxisFor(observed.recorder, 'step');
  const child = history.map(({ runtimeStageId, idx }) => ({
    runtimeStageId, runtimeGroupId: 'final#4', commitIdx: idx, kind: 'commit' as const,
    label: runtimeStageId, depth: 1,
  }));
  return { observed, turn, root, child, path: sourcePosition.drillPath };
}

type Replay = ReturnType<typeof replay>;
function Host({ run, owner = run, view = 'verification', refused = false }: {
  run: Replay; owner?: Replay; view?: 'verification' | 'step' | 'group'; refused?: boolean;
}) {
  const { recorder, runner } = run.observed;
  const shared = useSharedCursor(owner.observed.recorder);
  const { address } = shared;
  const child = shared.over(run.child, run.path);
  const root = shared.forAxis('step');
  const grouped = shared.over(run.root.slice(-1));
  const filtered = shared.over(run.root.slice(0, -1));
  return <>
    <Lens recorder={recorder} runner={runner} theme={{ mode: 'light', current: '#123abc' }}
      verification={view === 'verification' ? run.turn : undefined}
      granularity={view === 'group' ? 'group' : 'step'}
      shared={refused ? { ...shared, selectSourcePrefix: () => ({ status: 'unavailable', reason: 'missing-log' }) } : shared} />
    <button onClick={() => child.moveTo(1)}>First native stop</button>
    <button onClick={() => root.moveTo(root.at.totalSteps - 1)}>Parent stop</button>
    <button onClick={() => shared.moveTo({ runtimeStageId: run.child[1]!.runtimeStageId,
      drillPath: run.path, commitIdx: 2 })}>Wrong commit</button>
    <button onClick={() => shared.moveTo({ runtimeStageId: run.child[1]!.runtimeStageId,
      drillPath: ['final#3'], commitIdx: 1 })}>Wrong invocation</button>
    <output data-testid="address">{address
      ? [address.drillPath?.join('/'), address.runtimeStageId, address.commitIdx].join('|')
      : shared.target?.kind ?? 'none'}</output>
    <output data-testid="projection">{[root.at.runtimeStageId, root.at.commitIdx, grouped.at.runtimeStageId,
      filtered.at.step, child.at.runtimeStageId].join('|')}</output>
  </>;
}

const click = (name: string) => fireEvent.click(screen.queryByLabelText(name) ?? screen.getByRole('button', { name }));

it('keeps one native child address while visiting Flow, groups, a filtered ruler and back', () => {
  const run = replay();
  const { rerender } = render(<Host run={run} />);
  click('First native stop');
  expect(screen.getByLabelText('Inspect verifier 1')).toHaveAttribute('aria-pressed', 'true');
  click('Inspect verifier 2');
  for (const view of ['step', 'group', 'verification'] as const) {
    rerender(<Host run={run} view={view} />);
    expect(screen.getByTestId('address')).toHaveTextContent('final#4|final/stand-verifier-2#6|2');
    expect(screen.getByTestId('projection')).toHaveTextContent('final#4|3|final#4|-1|final/stand-verifier-2#6');
    expect(screen.queryByLabelText('Source prefix')).toBeNull();
  }
  expect(screen.getByLabelText('Inspect verifier 2')).toHaveAttribute('aria-pressed', 'true');
  click('Inspect assessment');
  expect(screen.getByTestId('address')).toHaveTextContent('final#4|final/assess-answer#7|3');
  for (const label of ['Wrong commit', 'Wrong invocation', 'Parent stop']) {
    click(label);
    expect(screen.getByText(/Select a decision/)).toBeVisible();
    expect(screen.queryByRole('button', { pressed: true })).toBeNull();
  }
});

it('uses the host cursor colour and themed evidence action, and clears a refusal after a real move', () => {
  const layout = vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect')
    .mockReturnValue({ width: 360, height: 444 } as DOMRect);
  try {
    const run = replay();
    const { rerender } = render(<Host run={run} refused />);
    click('Inspect verifier 2');
    click('Inspect verifier 1');
    const button = screen.getByLabelText('Inspect verifier 1');
    expect(screen.getByLabelText('STAND verification').style.getPropertyValue('--fp-node-cursor')).toBe('#123abc');
    expect(button.style.border).toContain(T.nodeCursor);
    const evidence = screen.getByText('Inspect evidence');
    expect(evidence.style.color).toBe(T.textPrimary);
    expect(evidence.style.background).toBe(T.bgSecondary);
    fireEvent.click(evidence);
    expect(screen.getByText('This recorded stage is unavailable.')).toBeVisible();
    click('Parent stop');
    expect(screen.queryByText('This recorded stage is unavailable.')).toBeNull();
    click('First native stop');
    rerender(<Host run={run} />);
    click('Inspect evidence');
    expect(screen.getByTestId('address')).toHaveTextContent('source-prefix');
    expect(screen.getByText(/Verifier 1 · Reference 1/)).toBeVisible();
    click('Inspect assessment');
    expect(screen.getByTestId('address')).toHaveTextContent('final/assess-answer#7|3');
  } finally {
    layout.mockRestore();
  }
});

it('cannot adopt another recorder’s cursor or revive a prior selection on a round trip', () => {
  const a = replay(), b = replay();
  const { rerender } = render(<Host run={a} />);
  click('Inspect verifier 1');
  rerender(<Host run={b} owner={a} />);
  expect(screen.getByText(/No verifiable decision stages/)).toBeVisible();
  rerender(<Host run={b} />);
  expect(screen.getByText(/Select a decision/)).toBeVisible();
  rerender(<Host run={a} />);
  expect(screen.getByText(/Select a decision/)).toBeVisible();
});

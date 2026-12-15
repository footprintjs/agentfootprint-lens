import { fireEvent, render, screen } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import { projectHonestyTurn } from '../../core/honesty/projectHonestyTurn.js';
import { verifierRecording } from '../../core/honesty/verificationFixture.test-helper.js';
import { observeRecording, type Recording } from '../../core/observeRecording.js';
import { Lens } from '../Lens.js';
import { useSharedCursor } from '../useSharedCursor.js';
import { HonestyLensPanel } from './HonestyLensPanel.js';

function recorded() {
  const { recording } = verifierRecording();
  const turn = projectHonestyTurn(recording, { startEventIndex: 0 });
  const observed = observeRecording(recording as unknown as Recording, { debug: false });
  return { recording, turn, observed };
}

it('inspects the actual native commit and resolved evidence on the shared cursor without disclosing raw data', async () => {
  const { turn, observed, recording } = recorded();
  function Host() {
    const shared = useSharedCursor(observed.recorder, recording.snapshot);
    return <>
      <Lens recorder={observed.recorder} runner={observed.runner} verification={turn} shared={shared} />
      <output>{shared.target?.kind === 'source-prefix' ? shared.target.position.committedThroughIdx : 'none'}</output>
    </>;
  }
  const { container } = render(<Host />);
  const click = async (label: string) => fireEvent.click(await screen.findByLabelText(label));
  expect(screen.getByText('none')).toBeInTheDocument();
  await click('Inspect verifier 2');
  expect(container.querySelector('.react-flow__controls')).toBeNull();
  expect(screen.getByText('2')).toBeVisible();
  expect(screen.getByText(/stand-verifier-2#6/)).toHaveTextContent('answerValidation.checks[1]');
  expect(screen.getByText(/no linked artifact reference/)).toBeVisible();
  expect(screen.queryByText('Inspect evidence')).toBeNull();
  await click('Inspect verifier 1');
  expect(screen.getByText('1')).toBeVisible();
  fireEvent.click(screen.getByText('Inspect evidence'));
  expect(screen.getByText('0')).toBeVisible();
  expect(screen.getByText(/Verifier 1 · Reference 1/)).toBeVisible();
  await click('Inspect assessment');
  expect(screen.getByText('3')).toBeVisible();
  expect(screen.getByText('Assess answer · Not sure')).toBeVisible();
  expect(container.textContent).not.toContain('private-');
});

it('refuses a mismatched snapshot and a missing native branch', () => {
  const { recording, turn, observed } = recorded();
  const other = recorded();
  const { rerender } = render(<Lens recorder={observed.recorder} runner={other.observed.runner} verification={turn} />);
  expect(screen.getByRole('status')).toHaveTextContent('No verifiable decision stages');
  recording.structure.subflowStructure.next.id = 'missing-stage';
  rerender(<Lens recorder={observed.recorder} runner={observed.runner} verification={turn} />);
  expect(screen.getByRole('status')).toHaveTextContent('No verifiable decision stages');
});

it('shows one status for each admitted decision inside What was checked', () => {
  const { turn } = recorded();
  render(<HonestyLensPanel turn={turn} turnKey="run" />);
  fireEvent.click(screen.getByRole('button', { name: 'What was checked' }));
  expect(screen.getByLabelText('Recorded verifier decisions')).toHaveTextContent('match@1 · Supported');
  expect(screen.getByLabelText('Recorded verifier decisions')).toHaveTextContent('difference@1 · Contradicted');
});

it('keeps every decision reachable when the graph would be too narrow to read', () => {
  const layout = vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect')
    .mockReturnValue({ width: 360, height: 444 } as DOMRect);
  try {
    const { turn, observed } = recorded();
    const { container } = render(<Lens recorder={observed.recorder} runner={observed.runner} verification={turn} />);
    expect(container.querySelector('.react-flow')).toBeNull();
    for (const name of ['Inspect verifier 1', 'Inspect verifier 2', 'Inspect assessment']) {
      const button = screen.getByRole('button', { name });
      fireEvent.click(button);
      expect(button).toHaveAttribute('aria-pressed', 'true');
    }
    expect(screen.getByText('Assess answer · Not sure')).toBeVisible();
  } finally {
    layout.mockRestore();
  }
});

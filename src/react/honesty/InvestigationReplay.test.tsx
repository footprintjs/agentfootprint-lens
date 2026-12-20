import { fireEvent, render, screen, within } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import { projectHonestyTurn } from '../../core/honesty/projectHonestyTurn.js';
import type { InvestigationTrace } from '../../core/honesty/readInvestigation.js';
import { HonestyLensPanel } from './HonestyLensPanel.js';
import { InvestigationReplay } from './InvestigationReplay.js';

const trace: InvestigationTrace = {
  version: 1, context: 'active', hypothesis: 'scope-gap', evidence: 'match', correction: 'updated',
};

it('reads the four stages in order and uses the supplied theme without displaying source fields', () => {
  const item = { ...trace, raw: 'private data', id: 'private key' };
  render(<InvestigationReplay investigation={item} theme={{ mode: 'light', current: 'teal' }} />);
  const section = screen.getByRole('region', { name: 'Recorded investigation' });
  expect(section.style.getPropertyValue('--fp-node-cursor')).toBe('teal');
  const steps = within(section).getAllByRole('listitem');
  expect(steps.map(row => row.querySelector('strong')?.textContent)).toEqual([
    'Context', 'Hypothesis', 'Evidence', 'Correction',
  ]);
  expect(steps[3]).toHaveTextContent('The finding changed after a further check.');
  expect(section).not.toHaveTextContent(/private|admission|confessed|apologized/);
  expect(within(section).queryByRole('button')).toBeNull();
});

it('replaces an earlier result on restriction and refuses an invalid summary even in plain JS', () => {
  const { rerender } = render(<InvestigationReplay investigation={trace} />);
  const restricted = { ...trace, context: 'restricted' as const, evidence: 'unavailable' as const,
    correction: 'withheld' as const };
  rerender(<InvestigationReplay investigation={restricted} />);
  expect(screen.getByText('Access to this context was restricted.')).toBeVisible();
  expect(screen.queryByText('The finding changed after a further check.')).toBeNull();
  rerender(<InvestigationReplay investigation={{ ...restricted, evidence: 'match' }} />);
  expect(screen.queryByRole('region', { name: 'Recorded investigation' })).toBeNull();
});

it('appears under What was checked and rewinds without navigation or revealing later findings', () => {
  const meta = { runId: 'a' };
  const recording = { events: [
    { type: 'agentfootprint.agent.turn_start', meta, payload: { turnIndex: 0 } },
    { type: 'agentfootprint.answer.assessed', meta, payload: {
      standing: 'not-sure', reasons: [], checked: [], investigation: trace,
    } },
  ] };
  const onInspect = vi.fn();
  const at = (throughEventIndex: number) => (
    <HonestyLensPanel turnKey="a:0" onInspect={onInspect}
      turn={projectHonestyTurn(recording, { throughEventIndex, startEventIndex: 0 })} />
  );
  const { rerender } = render(at(1));
  const target = screen.getByRole('button', { name: 'How far to trust it' });
  expect(screen.queryByRole('region', { name: 'Recorded investigation' })).toBeNull();
  fireEvent.keyDown(target, { key: 'ArrowRight' });
  expect(screen.getByRole('region', { name: 'Recorded investigation' })).toBeVisible();
  expect(screen.queryByText(/does not say what was checked/)).toBeNull();
  rerender(at(0));
  expect(screen.queryByText('The finding changed after a further check.')).toBeNull();
  expect(onInspect).not.toHaveBeenCalled();
});

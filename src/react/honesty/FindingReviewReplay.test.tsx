import { render, screen, within } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import { FindingReviewReplay } from '../../index.js';

const repair = { claim: 'absent', evidence: 'match', branch: 'repair', route: 'revise' };
const accept = { claim: 'present', evidence: 'match', branch: 'accept', route: 'supported' };
const block = { ...repair, branch: 'block', route: 'withheld' };
const record = { version: 1, attempts: [repair, accept] };

it('shows the recorded rule and outcome of both drafts in order without requesting anything', () => {
  const request = vi.spyOn(globalThis, 'fetch');
  try {
    const { rerender } = render(<FindingReviewReplay review={record} authorized theme={{ mode: 'light', current: 'teal' }} />);
    const panel = screen.getByRole('region', { name: 'Finding review' });
    expect(panel.style.getPropertyValue('--fp-node-cursor')).toBe('teal');
    const items = within(panel).getAllByRole('listitem');
    expect(items).toHaveLength(2);
    expect(items[0]).toHaveTextContent(/Original draft.*No match.*A match.*disagreed.*Replacement requested/);
    expect(items[1]).toHaveTextContent(/Replacement draft.*Supported/);
    expect(panel.querySelector('button, a')).toBeNull();
    rerender(<FindingReviewReplay review={{ version: 1, attempts: [repair, block] }} authorized />);
    expect(panel).toHaveTextContent(/Fallback.*Withheld/);
    expect(panel).not.toHaveTextContent('Supported');
    expect(request).not.toHaveBeenCalled();
  } finally {
    request.mockRestore();
  }
});

it('does not imply that a requested replacement arrived or that a stopped check selected a rule', () => {
  const { rerender } = render(<FindingReviewReplay review={{ version: 1, attempts: [repair] }} authorized />);
  expect(screen.getByText('Replacement requested')).toBeVisible();
  expect(screen.queryByText('Replacement draft')).toBeNull();
  rerender(<FindingReviewReplay review={{ version: 1, attempts: [], stopped: 'before-review' }} authorized />);
  expect(screen.getByText(/withheld before/i)).toBeVisible();
  rerender(<FindingReviewReplay review={{ version: 1, attempts: [], stopped: 'during-review' }} authorized />);
  expect(screen.getByText(/withheld during/i)).toBeVisible();
  expect(screen.queryByText('Rule')).toBeNull();
});

it('distinguishes unavailable evidence from incomplete coverage without claiming a search ran', () => {
  for (const [evidence, explanation] of [['unavailable', 'No usable evidence'], ['incomplete', 'Incomplete coverage']]) {
    const review = { version: 1, attempts: [{ claim: 'unknown', evidence, branch: 'gap', route: 'unresolved' }] };
    const { unmount } = render(<FindingReviewReplay review={review} authorized />);
    expect(screen.getByText(explanation)).toBeVisible();
    expect(screen.getByText('Unresolved')).toBeVisible();
    unmount();
  }
});

it('clears earlier decisions immediately on revocation, legacy input or a corrupted record', () => {
  const { rerender, container } = render(<FindingReviewReplay review={record} authorized />);
  expect(screen.getByText('Supported')).toBeVisible();
  rerender(<FindingReviewReplay review={record} authorized={false} />);
  expect(container).toBeEmptyDOMElement();
  for (const review of [undefined, { version: 1, evidence: 'match' }, { ...record, private: 'secret' },
    { ...record, attempts: [repair, { ...accept, route: 'withheld' }] }]) {
    rerender(<FindingReviewReplay review={review} authorized />);
    expect(container).toBeEmptyDOMElement();
  }
});

it('omits the entire review when a stopped record contains a prior attempt', () => {
  const { rerender, container } = render(<FindingReviewReplay review={record} authorized />);
  for (const stopped of ['before-review', 'during-review']) {
    rerender(<FindingReviewReplay review={{ version: 1, attempts: [repair], stopped }} authorized />);
    expect(container).toBeEmptyDOMElement();
  }
});

it('avoids attributing a rejected call to a specific draft or reason', () => {
  const review = { version: 1, attempts: [], stopped: 'before-review' };
  render(<FindingReviewReplay review={review} authorized />);
  expect(screen.getByText('Stopped check')).toBeVisible();
  expect(screen.getByRole('region')).not.toHaveTextContent(/original|replacement|expired|deadline|concurrent/i);
});

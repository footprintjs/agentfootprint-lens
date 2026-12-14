import React from 'react';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import { PlainWords, SavedCausePanel, type SavedCauseReader } from '../../src/index.js';
import { SavedCausePanel as WhyPanel } from '../../src/why/index.js';
import { loadReply } from '../plain-words/helpers.js';
import tool from './tool-output.json';

const answer = { nodeId: 'answer', label: 'Final content' };
const lookup = { nodeId: 'lookup', label: 'Inventory lookup' };
const targets = [answer, lookup];
const open = () => fireEvent.click(screen.getByRole('button', { name: 'Trace saved evidence' }));

async function inspect(result: unknown) {
  const reader = vi.fn<SavedCauseReader>(async request => request.tool === 'attention_list'
    ? { status: 'ready', targets: [answer] }
    : { status: 'ready', targets, result });
  render(<SavedCausePanel reader={reader} />);
  open();
  fireEvent.click(await screen.findByRole('button', { name: answer.label }));
  return reader;
}

it('keeps a historical account unchanged, reads on demand and routes the issued ID, never its label', async () => {
  expect(WhyPanel).toBe(SavedCausePanel);
  const data = loadReply();
  const { rerender, container } = render(<PlainWords {...data} />);
  const before = container.innerHTML;
  const reader = vi.fn<SavedCauseReader>(async request => ({
    status: 'ready', targets, result: request.tool === 'attention_list' ? tool.discovery : tool.whole,
  }));
  rerender(<PlainWords {...data} causeReader={reader} />);
  expect(reader).not.toHaveBeenCalled();
  open();
  const button = await screen.findByRole('button', { name: answer.label });
  expect(screen.getAllByRole('button', { name: lookup.label })).toHaveLength(1);
  expect(screen.getByText('timeout')).toBeInTheDocument();
  fireEvent.click(button);
  const path = await screen.findByRole('list', { name: /path to the recorded root/i });
  expect(within(path).getAllByRole('listitem').map(el => el.textContent)).toEqual(targets.map(t => t.label));
  expect(screen.getByText(tool.whole.interpretation)).toBeVisible();
  expect(screen.getByText('Recorded dependency root')).toBeVisible();
  expect(screen.getByText('read-17')).toBeInTheDocument();
  expect(reader.mock.calls.map(([q]) => q)).toEqual([{ tool: 'attention_list' }, { tool: 'root_cause', nodeId: 'answer' }]);
  rerender(<PlainWords {...data} />);
  expect(container.innerHTML).toBe(before);
});

it('exposes a partial backward slice without naming an alternative as the root', async () => {
  await inspect(tool.partial);
  expect(await screen.findByText(tool.partial.interpretation)).toBeVisible();
  expect(screen.getByText(/Backward coverage/)).toHaveTextContent('incomplete');
  expect(screen.getByText(/Unconfirmed alternatives/)).toHaveTextContent(lookup.label);
  expect(screen.getByText(/Evidence gaps/)).toHaveTextContent('not-collected');
  expect(screen.queryByText('Recorded dependency root')).toBeNull();
});

it('keeps a proved root visible with partial downstream impact', async () => {
  await inspect(tool.partialImpact);
  expect(await screen.findByText('Recorded dependency root')).toBeVisible();
  expect(screen.getByText(/Downstream impact/)).toHaveTextContent('incomplete');
  expect(screen.getByText(/Evidence gaps/)).toHaveTextContent('not-collected');
});

it('shows a tool ceiling as a gap and reopens through the host', async () => {
  const reader = await inspect(tool.truncated);
  expect(await screen.findByText(tool.truncated.interpretation)).toBeVisible();
  expect(screen.getByText(/Evidence gaps/)).toHaveTextContent('truncated');
  expect(screen.queryByText('Recorded dependency root')).toBeNull();
  fireEvent.click(screen.getByRole('button', { name: 'Try again' }));
  expect(await screen.findByRole('button', { name: answer.label })).toBeVisible();
  expect(reader).toHaveBeenCalledTimes(3);
});

it.each([tool.empty, tool.partialDiscovery])('never invents an entry for an empty attention page', async result => {
  render(<SavedCausePanel reader={async () => ({ status: 'ready', result })} />);
  open();
  expect(await screen.findByText(result.interpretation)).toBeVisible();
  expect(screen.getByText(/Saved steps/)).toHaveTextContent(result.finding.confidence);
  expect(screen.getAllByRole('button')).toHaveLength(1);
  expect(!!screen.queryByText(/No marked steps/)).toBe(result.finding.confidence === 'complete');
});

it('shows a source-link gap apart from the saved dependency verdict', async () => {
  const backward = { ...tool.whole.finding.backward, sourceLinkGaps: [{ code: 'redacted' }] };
  await inspect({ ...tool.whole, finding: { ...tool.whole.finding, backward } });
  expect(await screen.findByText('Recorded dependency root')).toBeVisible();
  expect(screen.getByText(/Source link gaps/)).toHaveTextContent('redacted');
});

it('keeps two steps with the same display name independently addressable', async () => {
  const rows = [answer, { ...answer, nodeId: 'opaque-' + 'x'.repeat(256) }];
  const reader = vi.fn<SavedCauseReader>(async () => ({ status: 'ready', targets: rows }));
  render(<SavedCausePanel reader={reader} />);
  open();
  const second = await screen.findByRole('button', { name: 'Final content · 2' });
  fireEvent.click(second);
  expect(reader.mock.calls[1]![0]).toEqual({ tool: 'root_cause', nodeId: rows[1]!.nodeId });
  expect(await screen.findByText('Invalid evidence reply')).toBeVisible();
});

it('offers an authorized target even without an attention mark and escapes the label', async () => {
  const label = '<img src=untrusted>';
  const reader = vi.fn<SavedCauseReader>(async () => ({
    status: 'ready', targets: [{ nodeId: 'answer', label }], result: tool.partialDiscovery,
  }));
  render(<SavedCausePanel reader={reader} />);
  open();
  expect(await screen.findByRole('button', { name: label })).toBeVisible();
  expect(screen.getByText(/not-collected/)).toBeVisible();
  expect(document.querySelector('img')).toBeNull();
});

it('opens the saved writer when discovery has no marks and displays all seven partial links', async () => {
  const { default: record } = await import('./indexed-output.json');
  const { nodeId, label } = record.attention.targets[0]!;
  const reader = vi.fn<SavedCauseReader>(async q => ({
    ...(q.tool === 'attention_list' ? record.attention : record.root),
    status: 'ready',
  }));
  render(<PlainWords {...loadReply()} causeReader={reader} />);
  open();
  fireEvent.click(await screen.findByRole('button', { name: label }));
  expect(await screen.findByText(record.root.result.interpretation)).toBeVisible();
  expect(reader.mock.calls[1]![0]).toEqual({ tool: 'root_cause', nodeId });
  expect(screen.getByText(/Backward coverage/)).toHaveTextContent('incomplete');
  expect(screen.getByText(/Downstream impact/)).toHaveTextContent('incomplete');
  expect(screen.queryByText('Recorded dependency root')).toBeNull();
  const summary = screen.getByText('Recorded links (7)');
  fireEvent.click(summary);
  expect(within(summary.parentElement!).getAllByRole('listitem')).toHaveLength(7);
  expect(screen.getByText('commit:13')).toBeVisible();
  expect(screen.getByText(/node-limit/)).toHaveTextContent('edge-limit');
});

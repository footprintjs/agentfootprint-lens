import React from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import { PlainWords, SavedCausePanel, type SavedCauseReader, type SavedCauseReply } from '../../src/index.js';
import { loadReply } from '../plain-words/helpers.js';
import tool from './tool-output.json';

const open = () => fireEvent.click(screen.getByRole('button', { name: 'Trace saved evidence' }));
const target = { nodeId: 'answer', label: 'Final content' };
const discovery = { status: 'ready', targets: [target] } as const;
const ready = { status: 'ready', result: tool.whole } as const;
const denied = { status: 'unknown', reason: 'denied' } as const;
const begin = async () => {
  open();
  fireEvent.click(await screen.findByRole('button', { name: target.label }));
};

function held() {
  let resolve!: (reply: SavedCauseReply) => void;
  const wait = new Promise<SavedCauseReply>(ok => { resolve = ok; });
  const reader = vi.fn<SavedCauseReader>(async q => q.tool === 'attention_list' ? discovery : wait);
  return { reader, settle: () => act(async () => { resolve(ready); await wait; }) };
}

it('hides settled results during scope changes and asks again when returning to the first grant', async () => {
  const granted = vi.fn<SavedCauseReader>(async q => q.tool === 'attention_list' ? discovery : ready);
  const { rerender } = render(<SavedCausePanel reader={granted} />);
  await begin();
  expect(await screen.findByText(tool.whole.interpretation)).toBeVisible();
  rerender(<SavedCausePanel reader={async () => denied} />);
  expect(screen.queryByText(tool.whole.interpretation)).toBeNull();
  open();
  expect(await screen.findByText('Access denied')).toBeVisible();
  rerender(<SavedCausePanel reader={granted} />);
  expect(screen.queryByText(tool.whole.interpretation)).toBeNull();
  await begin();
  expect(await screen.findByText(tool.whole.interpretation)).toBeVisible();
  expect(granted).toHaveBeenCalledTimes(4);
});

it.each(['answer', 'reader', 'close', 'unmount'])('retires unfinished reads on %s changes', async change => {
  const { reader, settle } = held();
  const props = loadReply();
  const mounted = render(<PlainWords {...props} causeReader={reader} />);
  await begin();
  expect(screen.getByText('Reading saved evidence…')).toBeVisible();
  const signal = reader.mock.calls[1]![1];
  if (change === 'answer') mounted.rerender(<PlainWords {...loadReply('A0')} causeReader={reader} />);
  if (change === 'reader') mounted.rerender(<PlainWords {...props} causeReader={async () => denied} />);
  if (change === 'close') fireEvent.click(screen.getByRole('button', { name: 'Hide saved evidence' }));
  if (change === 'unmount') mounted.unmount();
  expect(signal.aborted).toBe(true);
  if (change === 'reader') {
    open();
    expect(await screen.findByText('Access denied')).toBeVisible();
  }
  await settle();
  expect(screen.queryByText(tool.whole.interpretation)).toBeNull();
  if (change === 'reader') expect(screen.getByText('Access denied')).toBeVisible();
});

it.each([
  ['not-permitted', 'Access denied'], ['expired', 'Record expired'],
  ['not-collected', 'Evidence not collected'], ['private exception', 'Saved evidence unavailable'],
  ['throw', 'Saved evidence unavailable'],
])('handles a %s reply after discovery, clearing any prior target', async (reason, message) => {
  const reader: SavedCauseReader = async q => {
    if (q.tool === 'attention_list') return discovery;
    if (reason === 'throw') throw new Error('private exception');
    return { status: 'unknown', reason };
  };
  render(<SavedCausePanel reader={reader} />);
  await begin();
  expect(await screen.findByText(message)).toBeVisible();
  expect(screen.queryByText('private exception')).toBeNull();
  expect(screen.queryByText(target.label)).toBeNull();
});

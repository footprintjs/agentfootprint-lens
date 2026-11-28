import React from 'react';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { gunzipSync } from 'node:zlib';
import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it, vi } from 'vitest';
import { Lens } from '../../Lens.js';
import { useSharedCursor, type SharedCursor } from '../../useSharedCursor.js';
import { openLensRecordingSource } from '../open.js';
import { projectRecordingSource, readRecordingSubflow, type RecordedInvocation } from '../../../core/recordingSourceCodec/index.js';
import type { CursorAddress } from '../../../core/cursor/sharedCursor.js';
import { navigateComparison } from './navigation.js';

const amber = { runtimeStageId: 'amber/sf-llm-call/call-llm#17', commitIdx: 5, drillPath: ['amber#1', 'amber/sf-llm-call#5'] };
const cobalt = { runtimeStageId: 'cobalt/sf-llm-call/call-llm#18', commitIdx: 5, drillPath: ['cobalt#3', 'cobalt/sf-llm-call#7'] };
const side = (name: string) => within(screen.getByRole('article', { name: 'Branch ' + name }));
function deferred<T>() {
  let resolve!: (value: T) => void;
  return { promise: new Promise<T>(done => { resolve = done; }), resolve: (value: T) => resolve(value) };
}

async function mount(file = 'two-branches', withhold?: string, gate?: Promise<void>, gateSucceeds = false) {
  const full = JSON.parse(gunzipSync(readFileSync(resolve(`test/recording/fixtures/nl2/${file}.json.gz`))).toString());
  const projected = projectRecordingSource(full);
  if (projected.status !== 'ready') throw Error('fixture root');
  const readRoot = vi.fn(async () => ({ status: 'ready', coverage: 'whole', value: projected.value } as const));
  const readSubflow = vi.fn(async (request: RecordedInvocation) => {
    if (request.subflowId === withhold) {
      await gate;
      if (!gateSucceeds) throw Error('synthetic host reason');
    }
    const child = readRecordingSubflow(full, request);
    return child.status === 'ready' ? { status: 'ready', coverage: 'whole', value: child.value } as const
      : { status: 'unavailable' } as const;
  });
  const opened = await openLensRecordingSource({ reader: { readRoot, readSubflow } });
  if (opened.status !== 'ready') throw Error('fixture source');
  const source = opened.source;
  let shared: SharedCursor;
  const axis = source.getAxis([]);
  const root0 = axis[0]!;
  const root1 = axis[axis.length - 1]!;
  function Host() {
    shared = useSharedCursor(source.observed.recorder);
    return <>
      <button type="button" onClick={() => shared.moveTo(root0)}>First root stop</button>
      <button type="button" onClick={() => shared.moveTo(root1)}>Last root stop</button>
      <Lens recordingSource={source} recorder={source.observed.recorder} shared={shared} />
    </>;
  }
  const host = render(<Host />);
  return { source, readRoot, readSubflow, root0, root1, cursor: () => shared.address, shared: () => shared,
    close() { host.unmount(); source.dispose(); } };
}

it('opens both exact nested responses from one comparison and preserves the cursor on open and close', async () => {
  const run = await mount();
  try {
    expect(run.readRoot).toHaveBeenCalledTimes(1);
    expect(run.readSubflow).not.toHaveBeenCalled();
    const trigger = screen.getByRole('button', { name: 'Compare branches' });
    trigger.focus();
    const user = userEvent.setup();
    await user.keyboard('{Enter}');
    expect(screen.getByRole('button', { name: 'Close comparison' })).toHaveFocus();
    const a = await side('amber').findByRole('button', { name: 'Open recorded response' });
    const b = await side('cobalt').findByRole('button', { name: 'Open recorded response' });
    expect(side('amber').getByText('Amber found a lighthouse.')).toBeVisible();
    expect(side('cobalt').getByText('Cobalt found a bridge.')).toBeVisible();
    expect(side('amber').getByText('Input tokens: 3 · Output tokens: 5')).toBeVisible();
    expect(side('cobalt').getByText('Input tokens: 3 · Output tokens: 7')).toBeVisible();
    expect(run.cursor()).toBeUndefined();
    expect(run.readSubflow.mock.calls.map(([request]) => request.invocationPath.join('/'))).toEqual(
      expect.arrayContaining(['amber#1', 'cobalt#3', 'amber#1/amber/sf-llm-call#5', 'cobalt#3/cobalt/sf-llm-call#7']));
    expect(run.readSubflow.mock.calls.filter(([request]) => request.invocationPath.length === 1)).toHaveLength(2);
    expect(screen.queryByRole('button', { name: /diff|pin/i })).not.toBeInTheDocument();
    a.focus();
    await user.keyboard('{Enter}');
    await waitFor(() => expect(run.cursor()).toEqual(amber));
    fireEvent.click(b);
    await waitFor(() => expect(run.cursor()).toEqual(cobalt));
    fireEvent.click(screen.getByRole('button', { name: 'Close comparison' }));
    expect(run.cursor()).toEqual(cobalt);
    expect(trigger).toHaveFocus();
  } finally { run.close(); }
});

it.each(['amber', 'cobalt'])('keeps the sibling usable while %s is pending and then withheld', async (withhold) => {
  const gate = deferred<void>();
  const run = await mount('two-branches', withhold, gate.promise);
  try {
    fireEvent.click(screen.getByRole('button', { name: 'Compare branches' }));
    const sibling = withhold === 'amber' ? 'cobalt' : 'amber';
    fireEvent.click(await side(sibling).findByRole('button', { name: 'Open recorded response' }));
    await waitFor(() => expect(run.cursor()).toEqual(sibling === 'amber' ? amber : cobalt));
    expect(side(withhold).getByText('Loading recorded branch')).toBeVisible();
    await act(async () => gate.resolve());
    expect(await side(withhold).findByText('Recorded branch unavailable')).toBeVisible();
    expect(side(withhold).queryByRole('button')).toBeNull();
    expect(side(withhold).queryByText(/host reason|tokens/i)).toBeNull();
    expect(run.readSubflow.mock.calls.filter(([request]) => request.invocationPath[0]?.startsWith(withhold))).toHaveLength(1);
  } finally { run.close(); }
});

it.each(['single-branch', 'repeat'])('keeps %s on ordinary replay with no speculative member reads', async (file) => {
  const run = await mount(file);
  try {
    expect(screen.getByRole('tab', { name: 'What happened' })).toBeVisible();
    expect(screen.queryByRole('button', { name: 'Compare branches' })).toBeNull();
    expect(run.readSubflow).not.toHaveBeenCalled();
  } finally { run.close(); }
});

it.each([
  { replacement: 'independent move', resolvesTo: amber },
  { replacement: 'close and reopen', resolvesTo: amber },
  { replacement: 'independent move', resolvesTo: undefined },
  { replacement: 'close and reopen', resolvesTo: undefined },
])('does not publish an obsolete comparison settlement after $replacement ($resolvesTo)', async ({ replacement, resolvesTo }) => {
  const run = await mount();
  try {
    fireEvent.click(screen.getByRole('button', { name: 'Compare branches' }));
    const button = await side('amber').findByRole('button', { name: 'Open recorded response' });
    const gate = deferred<CursorAddress | undefined>();
    const delayed = vi.spyOn(run.source, 'resolveAddress').mockReturnValueOnce(gate.promise);
    fireEvent.click(button);
    if (replacement === 'independent move') {
      fireEvent.click(screen.getByRole('button', { name: 'First root stop' }));
      fireEvent.click(screen.getByRole('button', { name: 'Last root stop' }));
    } else {
      fireEvent.click(screen.getByRole('button', { name: 'Close comparison' }));
      fireEvent.click(screen.getByRole('button', { name: 'Compare branches' }));
    }
    const held = run.cursor();
    await act(async () => gate.resolve(resolvesTo));
    expect(run.cursor()).toBe(held);
    expect(side('amber').queryByRole('status')).toBeNull();
    expect(delayed).toHaveBeenCalled();
    fireEvent.click(await side('cobalt').findByRole('button', { name: 'Open recorded response' }));
    await waitFor(() => expect(run.cursor()).toEqual(cobalt));
  } finally { run.close(); }
});

it('preserves trigger focus and ignores a late side refusal after reopening', async () => {
  const gate = deferred<void>();
  const run = await mount('two-branches', 'cobalt', gate.promise);
  try {
    const trigger = screen.getByRole('button', { name: 'Compare branches' });
    fireEvent.click(trigger);
    await side('amber').findByText('Amber found a lighthouse.');
    fireEvent.click(screen.getByRole('button', { name: 'Close comparison' }));
    expect(trigger).toHaveFocus();
    expect(screen.queryByRole('region', { name: 'Compare branches' })).toBeNull();
    fireEvent.click(trigger);
    await act(async () => gate.resolve());
    expect(await side('cobalt').findByText('Recorded branch unavailable')).toBeVisible();
    expect(await side('amber').findByText('Amber found a lighthouse.')).toBeVisible();
  } finally { run.close(); }
});

it.each(['superseded', 'current'])('settles a %s ordinary drill alongside the comparison', async mode => {
  const gate = deferred<void>();
  const run = await mount('two-branches', 'amber', gate.promise, true);
  const currentScope = () => within(screen.getByRole('region', { name: 'Recorded subflow loading' }))
    .getByText(/^Recorded scope:/).textContent;
  try {
    fireEvent.click(screen.getByRole('button', { name: 'Compare branches' }));
    const goCobalt = await side('cobalt').findByRole('button', { name: 'Open recorded response' });
    fireEvent.click(screen.getByRole('button', { name: /^Recorded subflows/ }));
    fireEvent.click(screen.getByRole('button', { name: 'Open recorded invocation amber#1' }));
    expect(screen.getByRole('button', { name: 'Cancel loading' })).toBeVisible();
    if (mode === 'superseded') {
      expect(goCobalt.closest('[inert]')).toBeNull();
      fireEvent.click(goCobalt);
      await waitFor(() => expect(run.cursor()).toEqual(cobalt));
      expect(currentScope()).toBe('Recorded scope: cobalt/sf-llm-call#7');
    }
    await act(async () => gate.resolve());
    await side('amber').findByText('Amber found a lighthouse.');
    expect(screen.queryByRole('button', { name: 'Cancel loading' })).toBeNull();
    expect(run.cursor()).toEqual(mode === 'superseded' ? cobalt : undefined);
    expect(currentScope()).toBe(mode === 'superseded'
      ? 'Recorded scope: cobalt/sf-llm-call#7' : 'Recorded scope: amber#1');
  } finally { run.close(); }
});

it.each(['superseded', 'current'])('reports a failure only for the %s ordinary drill', async mode => {
  const gate = deferred<void>();
  const run = await mount('two-branches', 'amber', gate.promise);
  try {
    fireEvent.click(screen.getByRole('button', { name: 'Compare branches' }));
    const goCobalt = await side('cobalt').findByRole('button', { name: 'Open recorded response' });
    fireEvent.click(screen.getByRole('button', { name: /^Recorded subflows/ }));
    fireEvent.click(screen.getByRole('button', { name: 'Open recorded invocation amber#1' }));
    if (mode === 'superseded') {
      fireEvent.click(goCobalt);
      await waitFor(() => expect(run.cursor()).toEqual(cobalt));
    }
    await act(async () => gate.resolve());
    expect(await side('amber').findByText('Recorded branch unavailable')).toBeVisible();
    const source = within(screen.getByRole('region', { name: 'Recorded subflow loading' }));
    expect(source.queryByRole('button', { name: 'Cancel loading' })).toBeNull();
    const failure = source.queryByText('This recorded subflow could not be opened. Choose it again to retry.');
    expect(failure !== null).toBe(mode === 'current');
    expect(run.cursor()).toEqual(mode === 'superseded' ? cobalt : undefined);
    if (mode === 'superseded') expect(source.getByText('Recorded scope: cobalt/sf-llm-call#7')).toBeVisible();
    else expect(source.getByText('Root recording')).toBeVisible();
  } finally { run.close(); }
});

it('refuses a complete different-visit address before resolving through the comparison action', async () => {
  const run = await mount('repeat');
  try {
    const [first, second] = run.source.getSnapshot().invocations.filter(request => request.subflowId === 'body/amber');
    expect(first?.invocationPath).toEqual(['body#2', 'body/amber#4']);
    expect(second?.invocationPath).toEqual(['body#29', 'body/amber#31']);
    const firstAddress = { runtimeStageId: 'body/amber/client#24', commitIdx: 3, drillPath: first!.invocationPath };
    const secondAddress = { runtimeStageId: 'body/amber/client#51', commitIdx: 3, drillPath: second!.invocationPath };
    const resolver = vi.spyOn(run.source, 'resolveAddress');
    const enter = vi.fn(), unavailable = vi.fn();
    const choice = { source: run.source, shared: run.shared(), branch: first!,
      signal: new AbortController().signal, current: () => true, enter, unavailable };
    await act(async () => navigateComparison({ ...choice, link: { kind: 'first', address: secondAddress } }));
    expect(resolver).not.toHaveBeenCalled();
    expect(run.readSubflow).not.toHaveBeenCalled();
    expect(enter).not.toHaveBeenCalled();
    expect(unavailable).not.toHaveBeenCalled();
    expect(run.cursor()).toBeUndefined();

    await act(async () => navigateComparison({ ...choice, link: { kind: 'first', address: firstAddress } }));
    expect(resolver).toHaveBeenCalledTimes(1);
    expect(enter).toHaveBeenCalledExactlyOnceWith(firstAddress.drillPath);
    expect(run.cursor()).toEqual(firstAddress);
    expect(run.readSubflow.mock.calls.map(([request]) => request.invocationPath)).toEqual([
      ['body#2'], firstAddress.drillPath,
    ]);
    await act(async () => {
      await expect(run.source.resolveAddress(secondAddress)).resolves.toEqual(secondAddress);
    });
    expect(run.readSubflow.mock.calls.map(([request]) => request.invocationPath)).toEqual([
      ['body#2'], firstAddress.drillPath, ['body#29'], secondAddress.drillPath,
    ]);
  } finally { run.close(); }
});

import React from 'react';
import '@testing-library/jest-dom/vitest';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { createDiagram, TriageDiagram, TriageView, updateDiagram } from '../../src/triage/index.js';

const design = {
  id: 'shop',
  groups: [{ id: 'web', label: 'Web team' }, { id: 'data', label: 'Data team' }],
  nodes: [
    { id: 'db', label: 'Database', group: 'data', icon: 'database' },
    { id: 'checkout', label: 'Checkout', group: 'web' },
  ],
  edges: [{ from: 'checkout', to: 'db' }],
};
const call = { scope: 'order-1', toolCallId: 'lookup-1' };
const initial = createDiagram(design, call.scope);
const checking = updateDiagram(initial, { ...call, phase: 'start', nodeIds: ['checkout', 'db'] });
const result = updateDiagram(checking, {
  ...call, phase: 'end', edges: design.edges,
  nodes: [
    { nodeId: 'checkout', status: 'mapped', label: 'Located' },
    { nodeId: 'db', status: 'measured', value: 0, unit: 'ms', source: 'Query log', detail: 'Cache hit' },
  ],
});
const replay = [
  { label: 'Lookup', state: checking, note: 'Checking the database' },
  { label: 'Result', state: result, note: 'Lookup returned' },
];

describe('triage diagram', () => {
  it('orders groups by the path and updates the same mounted view as evidence arrives', () => {
    const view = render(<TriageDiagram state={initial} title="Order lookup" mode="dark" />);
    const panel = screen.getByRole('region', { name: 'Triage View' });
    expect(panel).toHaveAttribute('data-theme', 'dark');
    expect(panel).toHaveTextContent(/Web team.*Checkout.*Data team.*Database/);
    const db = screen.getByRole('button', { name: /Database/ });
    expect(db).toBeDisabled();
    expect(db).toHaveTextContent('Unchecked');
    const link = panel.querySelector('[data-edge-from="checkout"][data-edge-to="db"]');
    expect(link).toHaveAttribute('data-confirmed', 'false');
    view.rerender(<TriageDiagram state={checking} title="Order lookup" mode="dark" />);
    expect(db).toHaveTextContent('Checking');
    expect(link).toHaveAttribute('data-confirmed', 'false');
    view.rerender(<TriageDiagram state={result} title="Order lookup" mode="dark" />);
    expect(db).toBeEnabled();
    expect(db).toHaveTextContent('0 ms');
    expect(link).toHaveAttribute('data-confirmed', 'true');
    fireEvent.click(db);
    expect(db).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByText('Cache hit')).toBeVisible();

    view.rerender(<TriageDiagram state={createDiagram(design, 'order-2')} title="Order lookup" />);
    expect(screen.queryByText('Cache hit')).toBeNull();
    expect(screen.getByRole('button', { name: /Database/ })).toHaveAttribute('aria-pressed', 'false');
  });

  it('inspects an earlier frame without leaking the final reading or replaying across scopes', () => {
    const view = render(<TriageDiagram state={result} title="Order lookup" replay={replay} />);
    fireEvent.click(screen.getByRole('button', { name: 'Previous evidence step' }));
    expect(screen.getByText('Checking the database')).toBeVisible();
    expect(screen.getByRole('button', { name: /Database/ })).toHaveTextContent('Checking');
    expect(screen.queryByText(/0 ms/)).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Next evidence step' }));
    expect(screen.getByRole('button', { name: /Database/ })).toHaveTextContent('0 ms');
    fireEvent.click(screen.getByRole('button', { name: 'Previous evidence step' }));
    view.rerender(<TriageDiagram state={createDiagram(design, 'order-2')} title="Order lookup" replay={replay} />);
    expect(screen.queryByText('Checking the database')).toBeNull();
    expect(screen.queryByRole('button', { name: 'Previous evidence step' })).toBeNull();
    expect(screen.getByRole('button', { name: /Database/ })).toHaveTextContent('Unchecked');
  });

  it('names both directions of an unverified cycle instead of inferring a path from position', () => {
    const cyclic = createDiagram({
      ...design, edges: [...design.edges, { from: 'db', to: 'checkout' }],
    }, call.scope);
    render(<TriageDiagram state={cyclic} title="Order lookup" />);
    const connections = within(screen.getByRole('list', { name: 'Connections' }));
    expect(connections.getByText('Checkout → Database · Unverified')).toBeVisible();
    expect(connections.getByText('Database → Checkout · Unverified')).toBeVisible();
  });
});

it('folds a short event log without fetching data or sharing results across scopes', () => {
  const start = { ...call, phase: 'start', nodeIds: ['db'] } as const;
  const end = { ...call, phase: 'end', nodes: [
    { nodeId: 'db', status: 'measured', value: 42, unit: 'ms' },
  ] } as const;
  const props = { topology: design, scope: call.scope, title: 'Order lookup' };
  const panel = render(<TriageView {...props} events={[start]} theme="dark" />);
  expect(screen.getByText('Checking…')).toBeVisible();
  panel.rerender(<TriageView {...props} events={[start, end]} />);
  expect(screen.getByText(/42 ms/)).toBeVisible();
  panel.rerender(<TriageView {...props} scope="order-2" events={[start, end]} />);
  expect(screen.queryByText(/42 ms/)).toBeNull();
  expect(document.querySelectorAll('style[data-lens-triage]')).toHaveLength(1);
});

it('scopes appearance to one diagram and preserves selection across live theme changes', () => {
  const appearance = {
    bgPrimary: '#111827', bgSecondary: '#1f2937', bgTertiary: '#374151', bgElevated: '#334155',
    textPrimary: '#fff', textSecondary: '#cbd5e1', border: '#475569', primary: 'var(--brand)',
    fontSans: 'Inter, sans-serif', fontMono: 'Consolas, monospace',
    '--nt-measured': 'transparent', '--nt-missing': '#fff',
  };
  const view = render(<>
    <TriageDiagram state={result} title="First" mode="dark" appearance={appearance} />
    <TriageDiagram state={initial} title="Second" />
  </>);
  const [first, second] = screen.getAllByRole('region', { name: 'Triage View' });
  const paper = first.querySelector<HTMLElement>('.nt-paper')!;
  const token = (name: string) => paper.style.getPropertyValue('--nt-' + name);
  expect(token('paper')).toBe(appearance.bgPrimary);
  expect(token('card')).toBe(appearance.bgSecondary);
  expect(token('choice')).toBe(appearance.bgTertiary);
  expect(token('finding')).toBe(appearance.bgElevated);
  expect(token('focus')).toBe(appearance.primary);
  expect(token('font-sans')).toBe(appearance.fontSans);
  expect(token('font-mono')).toBe(appearance.fontMono);
  expect(token('measured')).toBe('');
  expect(token('missing')).toBe('');
  expect(second.querySelector('.nt-paper')).not.toHaveAttribute('style');
  const db = within(first).getByRole('button', { name: /Database/ });
  fireEvent.click(db);
  view.rerender(<><TriageDiagram state={result} title="First" appearance={{ primary: '#125499' }} />
    <TriageDiagram state={initial} title="Second" /></>);
  expect(first).toHaveAttribute('data-theme', 'light');
  expect(token('focus')).toBe('#125499');
  expect(token('paper')).toBe('');
  expect(db).toHaveAttribute('aria-pressed', 'true');
  expect(within(first).getByText('Cache hit')).toBeVisible();
});

it('passes view appearance through to replay without resetting the current step', () => {
  const props = { title: 'Orders', topology: design, scope: call.scope, events: [], replay };
  const view = render(<TriageView {...props} appearance={{ textPrimary: '#1a1a1a' }} />);
  const paper = view.container.querySelector<HTMLElement>('.nt-paper')!;
  expect(paper.style.getPropertyValue('--nt-ink')).toBe('#1a1a1a');
  fireEvent.click(screen.getByRole('button', { name: 'Previous evidence step' }));
  view.rerender(<TriageView {...props} theme="dark" />);
  expect(paper.style.getPropertyValue('--nt-ink')).toBe('');
  expect(screen.getByText('Checking the database')).toBeVisible();
});

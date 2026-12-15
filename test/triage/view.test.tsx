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

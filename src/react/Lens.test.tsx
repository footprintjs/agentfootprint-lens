/**
 * Lens component integration test — renders a real v2 Agent run through
 * all three view modes and asserts the React tree contains the expected
 * content. Not a snapshot test (visual styling may churn); content
 * assertions stay resilient.
 */

import React from 'react';
import { describe, it, expect } from 'vitest';
import { render } from '@testing-library/react';
import { Agent, type LLMProvider } from 'agentfootprint';
import { lensRecorder } from '../core/LensRecorder.js';
import { structureGraphFromRunner } from '../core/collapser/structureGraphFromRunner.js';
import type { TraceFlowLayout } from 'footprint-explainable-ui/flowchart';
import { Lens } from './Lens.js';

/** Build the consumer chart the engineer view requires (real structure graph +
 *  passthrough layout). Mirrors how the playground supplies `chart` to `<Lens>`. */
const passthroughLayout: TraceFlowLayout = (g) => g;
const chartFor = (runner: Parameters<typeof structureGraphFromRunner>[0]) => ({
  graph: structureGraphFromRunner(runner),
  layout: passthroughLayout,
});

function scripted(): LLMProvider {
  return {
    name: 'scripted',
    complete: async (req) => {
      const hadTool = req.messages.some((m) => m.role === 'tool');
      if (hadTool) {
        return {
          content: 'final answer: ship it',
          toolCalls: [],
          usage: { input: 30, output: 10 },
          stopReason: 'stop',
        };
      }
      return {
        content: '',
        toolCalls: [{ id: 't1', name: 'lookup', args: { q: 'x' } }],
        usage: { input: 20, output: 5 },
        stopReason: 'tool_use',
      };
    },
  };
}

function buildAgent() {
  return Agent.create({ provider: scripted(), model: 'mock' })
    .system('')
    .tool({
      schema: { name: 'lookup', description: '', inputSchema: { type: 'object' } },
      execute: () => 'found',
    })
    .build();
}

async function runAgent(): Promise<{
  recorder: ReturnType<typeof lensRecorder>;
  runner: ReturnType<typeof buildAgent>;
}> {
  const agent = buildAgent();
  const recorder = lensRecorder();
  recorder.observe(agent);
  await agent.run({ message: 'go' });
  return { recorder, runner: agent };
}

describe('<Lens> engineer view', () => {
  it('renders the chart, summary, and commentary when a runner is attached', async () => {
    const { recorder, runner } = await runAgent();
    const { container } = render(
      <Lens recorder={recorder} runner={runner} chart={chartFor(runner)} view="engineer" />,
    );

    // Summary card — operator metrics
    expect(container.textContent).toMatch(/LLM calls/i);
    expect(container.textContent).toMatch(/Tool calls/i);
    expect(container.textContent).toMatch(/Tokens in/i);
    expect(container.textContent).toMatch(/Tokens out/i);

    // L4: the chart is the single LensFlow xyflow renderer. Detect by
    // xyflow's root class — present whenever <ReactFlow> mounts.
    expect(container.querySelector('.react-flow')).toBeTruthy();

    // The "WHAT HAPPENED" timeline carries the humanized narration now (the
    // bottom commentary strip starts collapsed). It renders draggable moments
    // with humanized titles (Chatbot/LLM verb discipline).
    expect(container.textContent).toMatch(/What happened/i);
    expect(container.textContent).toMatch(/drag any dot to scrub/i);
    // The default reading is the COMMIT axis (0.39.0): one moment per
    // executed stage, labelled by the commit's own stage ("call-llm 1"),
    // not by milestones ("LLM turn" belongs to granularity="group").
    expect(container.textContent).toMatch(/call-llm 1/);
    expect(container.textContent).not.toMatch(/LLM turn/);
  });

  it('auto-derives the chart from the runner when no chart prop is passed', async () => {
    // DX: `<Lens recorder runner />` — no manual chart wiring. The Lens derives
    // graph + layout + node types from the runner itself (findings 3 + 5).
    const { recorder, runner } = await runAgent();
    const { container } = render(
      <Lens recorder={recorder} runner={runner} view="engineer" />,
    );
    // The chart still renders (xyflow root present)...
    expect(container.querySelector('.react-flow')).toBeTruthy();
    // ...and the misleading "No runner attached" empty-state is NOT shown.
    expect(container.textContent).not.toMatch(/No runner attached/);
  });

  it('shows an empty-state hint when no runner is attached', async () => {
    const { recorder } = await runAgent();
    const { container } = render(<Lens recorder={recorder} view="engineer" />);
    expect(container.textContent).toMatch(/No runner attached/);
    // No xyflow root in the empty-state branch.
    expect(container.querySelector('.react-flow')).toBeFalsy();
  });
});

describe('<Lens> analyst view', () => {
  it('renders humanized commentary lines', async () => {
    const { recorder } = await runAgent();
    const { container } = render(<Lens recorder={recorder} view="analyst" />);
    expect(container.textContent).toMatch(/Chatbot sent/);
    expect(container.textContent).toMatch(/User asked Chatbot/);
  });
});

describe('<Lens> user view', () => {
  it('does not expose the final turn while replaying an earlier stop', async () => {
    const { recorder, runner } = await runAgent();
    const { container, rerender } = render(<Lens recorder={recorder} runner={runner} view="user" step={0} />);
    expect(container.textContent).not.toMatch(/final answer: ship it/);
    rerender(<Lens recorder={recorder} runner={runner} view="user" step={Number.MAX_SAFE_INTEGER} />);
    expect(container.textContent).toMatch(/final answer: ship it/);
  });

  it('surfaces the final LLM content', async () => {
    const { recorder } = await runAgent();
    const { container } = render(<Lens recorder={recorder} view="user" />);
    expect(container.textContent).toMatch(/final answer: ship it/);
  });
});

/**
 * The status of a run that waited for a person — read from real AgentFootprint runs, live and from a saved
 * recording: "paused" while it waits, and how the run really ended once the person has answered.
 */
import { describe, expect, it } from 'vitest';
import {
  Agent,
  Parallel,
  allow,
  defineTool,
  deny,
  isPaused,
  pauseHere,
  type PermissionChecker,
  type Runner,
} from 'agentfootprint';
import { recordRun } from 'agentfootprint/observe';
import { mock } from 'agentfootprint/providers';

import { LensRecorder } from './LensRecorder.js';
import { observeRecording, type Recording } from './observeRecording.js';
import { replayStatusThrough } from './selectors/replayStatus.js';

const say = (content: string) => ({ content, stopReason: 'stop' as const, toolCalls: [] });

const answers = (text: string) =>
  Agent.create({ provider: mock({ respond: () => say(text) }), model: 'mock' }).system('ok').build();

/** Asks a person first. Then it answers, its model fails, its answer is refused, or its next call is halted. */
function asks(then: 'answers' | 'fails' | 'is refused' | 'is halted' = 'answers', modelCallsBefore = 0) {
  let calls = modelCallsBefore;
  const provider = mock({
    respond: () => {
      calls += 1;
      if (calls === 1) return { content: '', stopReason: 'tool_use', toolCalls: [{ id: 'c1', name: 'ask', args: {} }] };
      if (then === 'fails') throw new Error('the model is down');
      if (then === 'is halted')
        return { content: '', stopReason: 'tool_use', toolCalls: [{ id: 'c2', name: 'pay', args: {} }] };
      return say('answered');
    },
  });
  const permissionChecker: PermissionChecker = {
    name: 'policy',
    check: ({ target }) => ({ result: target === 'pay' ? 'halt' : 'allow' }),
  };
  const agent = Agent.create({ provider, model: 'mock', maxIterations: 3, permissionChecker })
    .system('ask')
    .tools([
      defineTool({
        name: 'ask',
        description: 'Ask a person.',
        inputSchema: { type: 'object', properties: {} },
        execute: async () => pauseHere({ question: 'Go on?' }),
      }),
      defineTool({
        name: 'pay',
        description: 'Pay.',
        inputSchema: { type: 'object', properties: {} },
        execute: async () => 'paid',
      }),
    ]);
  return then === 'is refused'
    ? agent
        .messageMiddleware({
          name: 'gate',
          onMessage: ({ phase }) => (phase === 'output' ? deny('not allowed') : allow()),
        })
        .build()
    : agent.build();
}

const both = (a: ReturnType<typeof asks>, b: ReturnType<typeof asks>) =>
  Parallel.create({ id: 'fan', name: 'Fan' })
    .branch('a', a)
    .branch('b', b)
    .mergeOutcomesWithFn((outcomes) => Object.entries(outcomes).map(([id, o]) => `${id}:${o.ok}`).join(' '))
    .build();

/** Run it, answer every question, and read the status after each part of the run — live and from the recording. */
async function statuses(runner: Runner<{ message: string }, string>) {
  const live = new LensRecorder();
  live.observe(runner);
  const recording = recordRun(runner);
  const seen: string[] = [];
  const read = () => {
    const saved = observeRecording(JSON.parse(JSON.stringify(recording.toRecording())) as Recording).recorder;
    const log = saved.selectEventLog();
    const all = {
      live: live.selectSummary().status,
      tree: live.selectRunTree().status,
      saved: saved.selectSummary().status,
      replay: replayStatusThrough(log, log[log.length - 1]!.seq),
    };
    expect(live.selectSummary().paused).toBe(all.live === 'paused');
    expect(new Set(Object.values(all)), JSON.stringify(all)).toHaveProperty('size', 1);
    seen.push(all.live);
  };
  let outcome: unknown = await runner.run({ message: 'hi' });
  read();
  while (isPaused(outcome)) {
    outcome = await runner
      .resume(JSON.parse(JSON.stringify(outcome.checkpoint)), 'yes')
      .catch((error: Error) => error.message);
    read();
  }
  live.detach();
  recording.stop();
  return { seen, outcome };
}

describe('the status after a person answered', () => {
  it('is ok when the run then ends well', async () => {
    expect(await statuses(asks())).toEqual({ seen: ['paused', 'ok'], outcome: 'answered' });
  });

  it('is an error when the run then fails', async () => {
    const { seen } = await statuses(asks('fails'));
    expect(seen).toEqual(['paused', 'err']);
  });

  it('is running, never ok, when the run then stops without saying so', async () => {
    // A policy halt goes to the caller as an error. The run has no event for it, so the record cannot say how it ended.
    const { seen, outcome } = await statuses(asks('is halted'));
    expect(outcome).toContain('halt');
    expect(seen).toEqual(['paused', 'running']);
  });

  it('is the same for a recorder that starts at the answer, and gone after clear()', async () => {
    for (const [then, ends] of [['is halted', 'running'], ['answers', 'ok']] as const) {
      const waiting = await asks(then).run({ message: 'hi' });
      if (!isPaused(waiting)) throw new Error('the run did not ask');
      const { checkpoint } = waiting;
      const elsewhere = asks(then, 1);
      const recorder = new LensRecorder();
      recorder.observe(elsewhere);
      await elsewhere.resume(JSON.parse(JSON.stringify(checkpoint)), 'yes').catch(() => undefined);
      expect([recorder.selectSummary().status, recorder.selectRunTree().status]).toEqual([ends, ends]);
      recorder.clear();
      expect(recorder.selectSummary().status).toBe('ok');
      recorder.detach();
    }
  });

  it('is running between the answer and the end of the run', async () => {
    const runner = asks();
    const recorder = new LensRecorder();
    recorder.observe(runner);
    const seen: string[] = [];
    runner.on('agentfootprint.stream.llm_start', () => seen.push(recorder.selectSummary().status));
    const waiting = await runner.run({ message: 'hi' });
    if (!isPaused(waiting)) throw new Error('the run did not ask');
    await runner.resume(waiting.checkpoint, 'yes');
    expect(seen[seen.length - 1]).toBe('running');
    expect(recorder.selectSummary().status).toBe('ok');
    recorder.detach();
  });

  it('stays paused while the second of two branches still waits', async () => {
    expect(await statuses(both(asks(), asks()))).toEqual({
      seen: ['paused', 'paused', 'ok'],
      outcome: 'a:true b:true',
    });
  });

  it('is ok when the merge accepts a branch that was refused after its answer', async () => {
    // That branch has no turn_end: only the exit of the whole Parallel says that the run ended.
    expect(await statuses(both(answers('good'), asks('is refused')))).toEqual({
      seen: ['paused', 'ok'],
      outcome: 'a:true b:false',
    });
  });
});

describe('the end of the run tree', () => {
  it('moves with the run, whenever a view first read it', async () => {
    const runner = asks();
    const recorder = new LensRecorder();
    recorder.observe(runner);
    const waiting = await runner.run({ message: 'hi' });
    if (!isPaused(waiting)) throw new Error('the run did not ask');
    expect(recorder.selectRunTree().status).toBe('paused');
    await runner.resume(waiting.checkpoint, 'yes');
    const log = recorder.selectEventLog();
    expect(recorder.selectRunTree()).toMatchObject({
      status: 'ok',
      durationMs: log[log.length - 1]!.runOffsetMs,
    });
    recorder.detach();
  });
});

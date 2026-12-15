import { expect, it, vi } from 'vitest';
import { projectHonestyTurn } from './projectHonestyTurn.js';
import { verifierRecording } from './verificationFixture.test-helper.js';

const project = ({ recording }: ReturnType<typeof verifierRecording>) =>
  projectHonestyTurn(recording, { startEventIndex: 0 }).verification;

it('binds each admitted decision to its exact local commit and retains only evidence ordinals', () => {
  const fixture = verifierRecording();
  const trace = project(fixture);
  expect(trace?.stages.map(v => [v.runtimeStageId, v.status, v.position.committedThroughIdx, v.evidence])).toEqual([
    ['final/stand-verifier-1#5', 'Supported', 1, [0]],
    ['final/stand-verifier-2#6', 'Contradicted', 2, []],
  ]);
  expect(trace?.assessment.position).toEqual(fixture.sourcePosition);
  expect(JSON.stringify(trace)).not.toContain('private-');
  expect(projectHonestyTurn(fixture.recording, { startEventIndex: 0, throughEventIndex: 0 }).verification).toBeUndefined();
});

it.each(['id', 'path', 'reason', 'disposition'])('refuses a masked %s', field => {
  const fixture = verifierRecording();
  Object.assign(fixture.first, { [field]: '[REDACTED]' });
  expect(project(fixture)).toBeUndefined();
});

it.each([
  { version: 2 }, { slot: 2 }, { checkIndex: 1 }, { checkIndex: 7 }, { checkIndex: null },
])('rejects an unsupported pointer %j', changes => {
  const fixture = verifierRecording();
  Object.assign(fixture.history[1].overwrite.standVerifierDecision as object, changes);
  expect(project(fixture)).toBeUndefined();
});

it('refuses a withheld, missing, ambiguous or unresolved source', () => {
  const cases: Array<(f: ReturnType<typeof verifierRecording>) => void> = [
    f => { f.history[0].overwrite.answerValidation = '[REDACTED]'; },
    f => { f.history[2].overwrite.standVerifierDecision = '[REDACTED]'; },
    f => { f.history[1].runtimeStageId = 'other#5'; },
    f => { f.history[1].idx = 4; },
    f => { f.sourcePosition.engineRunId = 'wrong'; },
    f => { f.sourcePosition.committedThroughIdx = 2; },
    f => { f.report.validatorVersion = 'b'.repeat(64); },
    f => { f.report.schemaAccepted = false; },
    f => { f.report.resolvedRefs = []; },
    f => { f.second.id = f.first.id; },
    f => { Object.assign(f.recording.snapshot, { stateValuesWithheld: true }); },
    f => { Object.assign(f.recording.events[2].payload, { refused: true }); },
    f => { f.report.checks.splice(1, 0, { ...f.second, id: 'other' }); f.report.failed++; f.report.checked++;
      Object.assign(f.history[2].overwrite.standVerifierDecision as object, { checkIndex: 2 }); },
  ];
  for (const change of cases) {
    const fixture = verifierRecording();
    change(fixture);
    expect(project(fixture), String(change)).toBeUndefined();
  }
});

it('leaves missing decisions unverified after schema refusal', () => {
  const fixture = verifierRecording();
  Object.assign(fixture.report, { checks: [], checked: 0, failed: 0, status: 'unverified', schemaAccepted: false });
  for (const c of fixture.history.slice(1, 3)) Object.assign(c.overwrite.standVerifierDecision as object, { checkIndex: null });
  expect(project(fixture)?.stages.map(stage => stage.status)).toEqual(['Unverified', 'Unverified']);
});

it('never invokes a descriptor or displays arbitrary diagnostic wording', () => {
  const fixture = verifierRecording();
  fixture.first.reason = 'private-diagnostic';
  expect(JSON.stringify(project(fixture))).not.toContain('private-');
  const getter = vi.fn();
  Object.defineProperty(fixture.first, 'reason', { get: getter });
  expect(project(fixture)).toBeUndefined();
  expect(getter).not.toHaveBeenCalled();
});

it.each(['evidence-invalid-input', 'tool-calls-incomplete', 'timeout', 'unknown-reason', '[REDACTED]'])(
  'does not admit retained host verdicts after %s', reason => {
    const f = verifierRecording();
    f.second.disposition = 'checked-pass';
    Object.assign(f.report, { reason, status: 'unverified', failed: 0 });
    expect(project(f)).toBeUndefined();
    Object.assign(f.report, { status: 'passed' });
    expect(project(f)).toBeUndefined();
    f.second.disposition = 'checked-fail';
    Object.assign(f.report, { status: 'failed', failed: 1 });
    expect(project(f)).toBeUndefined();
  },
);

it.each(['required-paths-incomplete', 'unreachable-checks'])('keeps eligible siblings after %s', reason => {
  const f = verifierRecording();
  Object.assign(f.second, { disposition: 'unreachable', reason: 'missing-evidence' });
  Object.assign(f.report, { reason, status: 'unverified', failed: 0, unreachable: 1, checked: 1 });
  if (reason === 'required-paths-incomplete') Object.assign(f.report, { unverifiedRequiredPaths: ['/delta'] });
  expect(project(f)?.stages.map(stage => stage.status)).toEqual(['Supported', 'Unverified']);
  f.report.status = 'passed';
  expect(project(f)).toBeUndefined();
  f.first.disposition = 'checked-fail';
  f.report.failed = 1;
  f.report.status = 'failed';
  expect(project(f)?.stages.map(stage => stage.status)).toEqual(['Contradicted', 'Unverified']);
});

it('joins Final by answer, assessed turn, local prefix and standing, independent of the turn index', () => {
  const cases: Array<(f: ReturnType<typeof verifierRecording>) => void> = [
    f => { f.history[0].overwrite.llmLatestContent = 'other'; },
    f => { f.history[0].overwrite.turnNumber = 29; },
    f => { f.history[3].overwrite.answerAssessment = { standing: 'consistent' }; },
    f => { Object.assign(f.recording.events[2].payload, { finalContent: '105' }); },
    f => { Object.assign(f.recording.events[2].payload, { answerAssessment: { standing: 'known', reasons: [], checked: [] } }); },
    f => { Object.assign(f.recording.events[1].payload, { turn: 4 }); },
    f => { Object.assign(f.recording.events[1].payload, { standing: 'known' }); },
    f => { Object.assign(f.recording.events[1].meta, { sourcePosition: f.sourcePosition }); },
    f => { f.recording.events.splice(1, 0, f.recording.events[1]); },
    f => { f.recording.events.splice(1, 1); },
  ];
  for (const change of cases) {
    const f = verifierRecording();
    change(f);
    expect(project(f), String(change)).toBeUndefined();
  }
});

it.each(['answerValidation\u001fchecks\u001f0\u001freason', 'standVerifierDecision', 'answerAssessment',
  'verificationPlanPin', 'llmLatestContent', 'turnNumber'])('respects a masked native path %s', path => {
  const f = verifierRecording();
  Object.assign(f.history[0], { redactedPaths: [path] });
  expect(project(f)).toBeUndefined();
  Object.assign(f.history[0], { redactedPaths: ['other'] });
  expect(project(f)?.stages).toHaveLength(2);
});

it('refuses a decision without a native write and a later rewrite of the checked report', () => {
  const f = verifierRecording();
  f.history[1].trace.length = 0;
  expect(project(f)).toBeUndefined();
  const g = verifierRecording();
  g.history[1].overwrite.answerValidation = g.report;
  g.history[1].trace.push({ path: 'answerValidation', verb: 'set' });
  expect(project(g)).toBeUndefined();
});

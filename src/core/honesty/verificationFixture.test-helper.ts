/** Minimal replay with two actual Final commit addresses and a withheld payload. */
export function verifierRecording() {
  const logAddress = { logRunId: 'run', drillPath: ['final#4'] };
  const first = { id: 'rate:match@1', path: '/rate', reason: 'agrees', disposition: 'checked-pass',
    evidenceRefs: ['private-reference'] };
  const second = { id: 'delta:difference@1', path: '/delta', reason: 'mismatch', disposition: 'checked-fail' };
  const pin = 'a'.repeat(64);
  const report = { validatorId: 'stand-verification', validatorVersion: pin, checks: [first, second],
    status: 'failed', checked: 2, failed: 1, notApplicable: 0, unreachable: 0, schemaAccepted: true,
    resolvedRefs: ['private-reference'] };
  const commit = (idx: number, stageId: string, overwrite: Record<string, unknown>) => ({
    idx, stageId, runtimeStageId: stageId + '#' + (4 + idx), overwrite, updates: {},
    trace: Object.keys(overwrite).map(path => ({ path, verb: 'set' })),
  });
  const assessment = { standing: 'not-sure', reasons: ['answer-check-failed'], checked: [] };
  const history = [
    commit(0, 'final', { verificationPlanPin: pin, answerValidation: report,
      llmLatestContent: 'private-claim', turnNumber: 7 }),
    commit(1, 'final/stand-verifier-1', { standVerifierDecision: { version: 1, slot: 1, checkIndex: 0 } }),
    commit(2, 'final/stand-verifier-2', { standVerifierDecision: { version: 1, slot: 2, checkIndex: 1 } }),
    commit(3, 'final/assess-answer', { answerAssessment: { ...assessment } }),
  ];
  const treeContext = { logAddress, initialState: {}, history };
  const snapshot = { runId: 'run', initialState: {}, commitLog: [], logAddress: { ...logAddress, drillPath: [] },
    subflowResults: { 'final#4': { treeContext } } };
  const meta = { runId: 'run', compositionPath: ['Agent:test'] };
  const sourcePosition = { engineRunId: 'run', ...logAddress, committedThroughIdx: 3 };
  const events = [
    { type: 'agentfootprint.agent.turn_start', meta, payload: { turnIndex: 0 } },
    { type: 'agentfootprint.answer.assessed',
      meta: { ...meta, sourcePosition: { ...sourcePosition, committedThroughIdx: 2 } },
      payload: { turn: 7, ...assessment } },
    { type: 'agentfootprint.agent.turn_end', meta: { ...meta, rootTurn: true, sourcePosition },
      payload: { turnIndex: 0, finalContent: 'private-claim', answerAssessment: assessment } },
  ];
  const structure = { id: 'final', type: 'stage', name: 'Final', isSubflowRoot: true,
    subflowId: 'final', subflowName: 'Final', subflowStructure: {
      name: 'Verifier 1', id: 'stand-verifier-1', type: 'stage', next: {
        name: 'Verifier 2', id: 'stand-verifier-2', type: 'stage', next: {
          name: 'AssessAnswer', id: 'assess-answer', type: 'stage',
        },
      },
    },
  };
  return { recording: { snapshot, events, structure }, sourcePosition, history, report, first, second };
}

// Run after registry verification and archive inspection. Both jobs use the one
// Node 22 Lens archive. The old renderer matrix has its own independent lock.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { copyFileSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { deriveCohort, sha256 } from '../compat/contract.mjs';
import { command, readJson, writeJson } from '../compat/process.mjs';
import { assertWhyIdentity } from '../compat/why-identity.mjs';
import { checkStage } from './check-stage.mjs';
import { profile } from './profile.mjs';

export function plan({ source, lock, contract, archive, head, run, attempt }) {
  const identity = assertWhyIdentity(contract);
  const cohort = deriveCohort(source, lock);
  assert.deepEqual(contract.source.cohort, cohort);
  assert.equal(contract.source.whyCommit, head);
  assert.equal(contract.source.workflowRun, run);
  assert.equal(contract.source.workflowAttempt, attempt);
  assert.equal(sha256(archive), contract.why.sha256);
  const agent = cohort.pins.agentfootprint;
  const root = profile(source, agent);
  const proof = { [identity.name]: 'sha512-' + createHash('sha512').update(archive).digest('base64') };
  for (const name of [...Object.keys(cohort.pins), 'footprint-explainable-ui']) {
    const entry = lock.packages['node_modules/' + name];
    assert.equal(root.devDependencies[name], entry.version, name + ' must match the source lock');
    proof[name] = entry.integrity;
  }
  return { agent, root, proof, cohort };
}

function verify() {
  assert.equal(process.env.GITHUB_ACTIONS, 'true');
  assert.equal(process.env.GITHUB_REPOSITORY, 'footprintjs/agentfootprint-lens');
  const contract = readJson('compat-artifacts/contract.json');
  const { filename } = assertWhyIdentity(contract);
  const archive = readFileSync(join('compat-artifacts', filename));
  const { agent, root, proof, cohort } = plan({
    source: readJson('package.json'), lock: readJson('package-lock.json'), contract, archive,
    head: process.env.GITHUB_SHA, run: process.env.GITHUB_RUN_ID, attempt: process.env.GITHUB_RUN_ATTEMPT,
  });
  const cwd = mkdtempSync(join(tmpdir(), 'lens-stable-'));
  const options = { cwd, env: { NODE_PATH: '' } };
  try {
    writeFileSync(join(cwd, filename), archive);
    writeJson(join(cwd, 'package.json'), root);
    writeJson(join(cwd, 'proof.json'), proof);
    const args = ['--strict-peer-deps', '--ignore-scripts', '--no-audit', '--no-fund', '--prefer-offline'];
    command('npm', ['install', '--package-lock-only', ...args], options);
    const file = join(cwd, 'package-lock.json');
    const bytes = readFileSync(file);
    assert.deepEqual(checkStage({ root, lock: JSON.parse(bytes), proof }, agent), cohort);
    command('npm', ['ci', ...args], options);
    assert.deepEqual(readFileSync(file), bytes);
    command('npm', ['ls', '--all'], options);
    const verified = command(process.execPath, [
      resolve('scripts/paired-consumer/check-stage.mjs'), agent, 'proof.json',
    ], options);
    assert.deepEqual(JSON.parse(verified), cohort);
    writeFileSync(join(cwd, 'expected-cohort.json'), verified);
    console.log(JSON.stringify({ pins: cohort.pins, archive: contract.why.sha256, lock: sha256(bytes) }));
    for (const file of ['check-packed-peers.mjs', 'check-native-recording.mjs']) {
      copyFileSync(join('scripts', file), join(cwd, file));
      console.log(command(process.execPath, [file], options));
    }
  } finally {
    rmSync(cwd, { recursive: true, force: true });
  }
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) verify();

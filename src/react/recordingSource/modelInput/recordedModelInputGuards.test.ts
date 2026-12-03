import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gunzipSync } from 'node:zlib';
import type { Receipt } from 'agentfootprint';
import { expect, it, vi } from 'vitest';
import type { CursorAddress } from '../../../core/cursor/sharedCursor.js';
import type { RecordedModelCallAddress } from '../../../core/recordedModelInput/address.js';
import { projectRecordingSource, readRecordingSubflow, type RecordedInvocation } from '../../../core/recordingSourceCodec/index.js';
import type { LensRecordedModelInput, LensRecordedModelInputReader } from '../types.js';
import { openLensRecordingSource } from '../open.js';

type Ready = Extract<LensRecordedModelInput, { status: 'ready' }> & { receipt: Receipt };
type FixtureCall = { address: RecordedModelCallAddress; result: Ready };
const fixture = JSON.parse(gunzipSync(readFileSync(join(
  dirname(fileURLToPath(import.meta.url)), '../../../../test/fixtures/recorded-model-input/grouped-child-reader-20.6.0.json.gz',
))).toString('utf8')) as { recording: unknown; calls: [FixtureCall, FixtureCall] };

async function openFixture() {
  const projected = projectRecordingSource(fixture.recording);
  if (projected.status !== 'ready') throw new Error('Saved root fixture unavailable');
  const root = projected.value;
  const readSubflow = vi.fn(async (request: RecordedInvocation) => {
    const reply = readRecordingSubflow(fixture.recording, request);
    return reply.status === 'ready'
      ? { status: 'ready', coverage: 'whole', value: reply.value } as const
      : { status: 'unavailable' } as const;
  });
  const readModelInput = vi.fn<LensRecordedModelInputReader>(async () => ({
    status: 'unavailable', reason: 'Unexpected model-input read',
  }));
  const opened = await openLensRecordingSource({ reader: {
    async readRoot() { return { status: 'ready', coverage: 'whole', value: root }; },
    readSubflow, readModelInput,
  } });
  if (opened.status !== 'ready') throw new Error('Saved recording source unavailable');
  const source = opened.source;
  const read = source.readModelInputAt!;
  function addressAt(stop: { runtimeStageId: string; commitIdx: number }, request: RecordedInvocation): CursorAddress {
    return { runtimeStageId: stop.runtimeStageId, commitIdx: stop.commitIdx, drillPath: request.invocationPath };
  }
  async function select(call: FixtureCall) {
    const { invocationPath } = call.address;
    const mount = invocationPath[invocationPath.length - 1];
    const request = root.invocations.find(entry => entry.mountRuntimeStageId === mount);
    if (!request) throw new Error('Saved call invocation not found');
    await source.load(request);
    const axis = source.getAxis(request.invocationPath);
    const stop = axis.find(entry => entry.kind === 'commit' && entry.runtimeStageId === call.address.runtimeStageId);
    if (!stop) throw new Error('Saved call is absent from its recorded axis');
    return { request, axis, stop, address: addressAt(stop, request) };
  }
  return { source, read, readModelInput, readSubflow, select, addressAt };
}

it('binds both grouped displays to their distinct exact saved calls', async () => {
  const opened = await openFixture();
  try {
    expect(opened.readSubflow).not.toHaveBeenCalled();
    const prompts: string[] = [];
    for (const call of fixture.calls) {
      const { address } = await opened.select(call);
      expect(address.commitIdx).toBe(15);
      expect(call.address.commitIdx).toBe(16);
      opened.readModelInput.mockResolvedValueOnce(call.result);
      const read = await opened.read(address);
      expect(opened.readModelInput).toHaveBeenLastCalledWith(call.address, {});
      expect(read?.row.view).toEqual(call.result.view);
      expect(read?.row.receipt).toEqual(call.result.receipt);
      expect(read?.checks.system.status).toBe('verified');
      prompts.push(read!.row.view.system.text);
    }
    expect(opened.readModelInput).toHaveBeenCalledTimes(2);
    expect(prompts[0]).toContain('Published package first child');
    expect(prompts[1]).toContain('Published package second child');
    expect(prompts[0]).not.toBe(prompts[1]);
  } finally { opened.source.dispose(); }
});

it('refuses foreign paths and a call paired with its sibling path', async () => {
  const opened = await openFixture();
  try {
    const [first, second] = fixture.calls;
    expect(await opened.read({ runtimeStageId: first.address.runtimeStageId, commitIdx: 15,
      drillPath: ['foreign#1'] })).toBeUndefined();
    expect(opened.readSubflow).not.toHaveBeenCalled();
    const selected = await opened.select(first);
    const sibling = await opened.select(second);
    expect(sibling.address.commitIdx).toBe(selected.address.commitIdx);
    opened.readSubflow.mockClear();
    expect(await opened.read({ ...selected.address, drillPath: sibling.request.invocationPath })).toBeUndefined();
    expect(opened.readSubflow).not.toHaveBeenCalled();
    expect(opened.readModelInput).not.toHaveBeenCalled();
  } finally { opened.source.dispose(); }
});

it('admits the neighboring native stop but refuses it as a model call without any reader request', async () => {
  const opened = await openFixture();
  try {
    const { request, axis, stop } = await opened.select(fixture.calls[0]);
    const adjacent = axis.find(entry => entry.kind === 'commit' && entry.commitIdx === stop.commitIdx - 1);
    if (!adjacent) throw new Error('Fixture lacks its neighboring native commit');
    const address = opened.addressAt(adjacent, request);
    expect(await opened.source.resolveAddress(address)).toEqual(address);
    expect(await opened.read(address)).toBeUndefined();
    expect(opened.readModelInput).not.toHaveBeenCalled();
  } finally { opened.source.dispose(); }
});

it('honors a non-ready read without inspecting its accompanying view', async () => {
  const opened = await openFixture();
  try {
    const call = fixture.calls[0];
    const { address } = await opened.select(call);
    const readView = vi.fn(() => call.result.view);
    const refused = { status: 'unavailable' as const, reason: 'read refused',
      get view() { return readView(); }, receipt: call.result.receipt };
    opened.readModelInput.mockResolvedValueOnce({ status: 'unavailable', reason: 'not-model-call' });
    opened.readModelInput.mockResolvedValueOnce(refused);
    expect(await opened.read(address)).toBeUndefined();
    expect(await opened.read(address)).toBeUndefined();
    expect(opened.readModelInput).toHaveBeenCalledTimes(2);
    expect(opened.readModelInput).toHaveBeenLastCalledWith(call.address, {});
    expect(readView).not.toHaveBeenCalled();
  } finally { opened.source.dispose(); }
});

it('refuses a shape-valid receipt bound to another recording', async () => {
  const opened = await openFixture();
  try {
    const call = fixture.calls[0];
    const { address } = await opened.select(call);
    const receipt = call.result.receipt;
    opened.readModelInput.mockResolvedValueOnce({ ...call.result, receipt: {
      ...receipt, basis: { ...receipt.basis, runId: 'different-recording' },
    } });
    expect(await opened.read(address)).toBeUndefined();
    expect(opened.readModelInput).toHaveBeenCalledExactlyOnceWith(call.address, {});
  } finally { opened.source.dispose(); }
});

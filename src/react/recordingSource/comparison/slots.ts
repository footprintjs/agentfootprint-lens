import { readPayloadMarks, stepPayloadReader, type PayloadHolder } from '../../../core/subflowPayloads/index.js';
import type { LensRecordingSource } from '../types.js';
import { object, own } from '../../../core/cursor/sourcePosition.js';
import { verifiedPayloads } from '../verifiedPayloads.js';
import { extendsPath } from './occurrence.js';
import type { ResponseWitness } from './response.js';

const names = ['systemPrompt', 'messages', 'tools'] as const;
export type SlotName = typeof names[number];
export type SlotValue = { readonly state: 'unavailable' | 'none' }
  | { readonly state: 'recorded'; readonly text: string };
export type SideSlots = Readonly<Record<SlotName, SlotValue>>;

const unavailable = { state: 'unavailable' } as const;

function textOf(name: SlotName, value: unknown): string | undefined {
  if (name === 'systemPrompt') {
    if (typeof value === 'string') return value;
    if (value !== null && typeof value === 'object' && 'text' in value && typeof value.text === 'string') return value.text;
    return undefined;
  }
  if (!Array.isArray(value)) return undefined;
  const heading = name === 'messages' ? 'role' : 'name';
  const body = name === 'messages' ? 'content' : 'description';
  const lines: string[] = [];
  for (const row of value) {
    if (row === null || typeof row !== 'object' || typeof row[heading] !== 'string' || typeof row[body] !== 'string')
      return undefined;
    lines.push(row[heading] + ': ' + row[body]);
  }
  return lines.join('\n');
}

async function readSlot(source: LensRecordingSource, witness: ResponseWitness, name: SlotName, holder: PayloadHolder | undefined, signal: AbortSignal): Promise<SlotValue> {
  const read = verifiedPayloads(source);
  if (holder?.runtimeStageId === undefined || read === undefined) return unavailable;
  const holders = source.getSnapshot().invocations.filter(row => row.runId === witness.request.runId &&
    row.mountRuntimeStageId === holder.runtimeStageId && extendsPath(row.invocationPath, witness.request.invocationPath) &&
    row.invocationPath.length === witness.request.invocationPath.length + 1);
  const [request, duplicate] = holders;
  if (request === undefined || duplicate !== undefined ||
      !source.getAxis(witness.request.invocationPath).some(stop => stop.runtimeStageId === request.mountRuntimeStageId &&
        stop.commitIdx < witness.address.commitIdx)) return unavailable;
  try {
    const payloads = await read(request, signal);
    if (payloads === undefined || signal.aborted || payloads?.exit?.status === 'unavailable') return unavailable;
    const loads = new Map([[request.mountRuntimeStageId, { status: 'ready' as const, payloads }]]);
    const recorders = own(object(source.getSnapshot().recording.snapshot), 'recorders');
    const marks = readPayloadMarks({ recorders });
    const value = stepPayloadReader({ marks, loads }).read(holder, 'exit');
    if (value.state !== 'recorded') return value.state === 'none' ? { state: 'none' } : unavailable;
    const text = textOf(name, value.value);
    return text === undefined ? unavailable : { state: 'recorded', text };
  } catch {
    return unavailable;
  }
}

export async function readSlots(source: LensRecordingSource, witness: ResponseWitness, signal: AbortSignal): Promise<SideSlots> {
  const [node, duplicate] = (source.observed.recorder.getStepGraph()?.nodes ?? [])
    .filter(value => value.runtimeStageId === witness.address.runtimeStageId && value.kind === 'llm->user');
  const holders = duplicate === undefined ? node?.slotBoundaries : undefined;
  const [systemPrompt, messages, tools] = await Promise.all(names.map(name =>
    readSlot(source, witness, name, holders?.[name], signal)));
  return { systemPrompt: systemPrompt!, messages: messages!, tools: tools! };
}

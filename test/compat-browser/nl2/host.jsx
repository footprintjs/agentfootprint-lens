import React from 'react';
import { createRoot } from 'react-dom/client';
import { Lens, useSharedCursor } from '../../../src/index.ts';
import { projectRecordingSource, readRecordingSubflow } from '../../../src/core/recordingSourceCodec/index.ts';
import { openLensRecordingSource } from '../../../src/react/recordingSource/open.ts';

const parameters = new URLSearchParams(location.search);
const file = { ordinary: 'single-branch', repeat: 'repeat' }[parameters.get('recording')] ?? 'two-branches';
const response = await fetch(`/test/recording/fixtures/nl2/${file}.json.gz`);
if (!response.ok || !response.body) throw new Error('The fixture could not be loaded.');
const full = await new Response(response.body.pipeThrough(new DecompressionStream('gzip'))).json();
const root = projectRecordingSource(full);
if (root.status !== 'ready') throw new Error('The fixture could not be admitted.');

const reads = [];
const opened = await openLensRecordingSource({ reader: {
  async readRoot() { reads.push({ scope: 'root' }); return { status: 'ready', coverage: 'whole', value: root.value }; },
  async readSubflow(request) {
    reads.push(request);
    if (request.subflowId === parameters.get('withhold')) return { status: 'unavailable' };
    const part = readRecordingSubflow(full, request);
    return part.status === 'ready' ? { status: 'ready', coverage: 'whole', value: part.value } : { status: 'unavailable' };
  },
} });
if (opened.status !== 'ready') throw new Error('The fixture source could not be opened.');
const source = opened.source;

function Host() {
  const shared = useSharedCursor(source.observed.recorder);
  return <>
    <div style={{ height: '85vh', minWidth: 0 }}>
      <Lens recorder={source.observed.recorder} recordingSource={source} shared={shared} />
    </div>
    <button type="button" onClick={() => document.querySelector('#reader-calls').textContent = JSON.stringify(reads)}>
      Read fixture call log
    </button>
    <output id="reader-calls" aria-label="Fixture calls" />
    <output aria-label="Shared cursor">{JSON.stringify(shared.address ?? null)}</output>
  </>;
}
createRoot(document.getElementById('root')).render(<Host />);

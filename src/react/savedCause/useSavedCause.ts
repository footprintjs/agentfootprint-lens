import { useEffect, useMemo, useState } from 'react';
import { readSavedCause, type SavedCauseView } from '../../core/savedCause/read.js';
import type { SavedCauseReader, SavedCauseRequest } from '../../core/savedCause/types.js';

interface Binding {
  readonly reader: SavedCauseReader;
  active?: AbortController;
}

/** Demand only. A different grant or answer cannot inherit a settled view, even for one render. */
export function useSavedCause(reader: SavedCauseReader, answer?: object) {
  const binding = useMemo<Binding>(() => ({ reader }), [reader, answer]);
  const [display, setDisplay] = useState<{ binding: Binding; view: SavedCauseView | 'loading' }>();
  const view = display?.binding === binding ? display.view : undefined;

  useEffect(() => () => binding.active?.abort(), [binding]);

  function close() {
    binding.active?.abort();
    setDisplay(undefined);
  }

  async function ask(request: SavedCauseRequest) {
    binding.active?.abort();
    const controller = new AbortController();
    binding.active = controller;
    setDisplay({ binding, view: 'loading' });
    const { signal } = controller;
    try {
      const reply = await reader(Object.freeze(request), signal);
      if (!signal.aborted) setDisplay({ binding, view: readSavedCause(request, reply) });
    } catch {
      if (!signal.aborted) setDisplay({ binding, view: { kind: 'unknown', reason: 'unavailable' } });
    }
  }

  return {
    view,
    close,
    discover: () => ask({ tool: 'attention_list' }),
    select: (nodeId: string) => ask({ tool: 'root_cause', nodeId }),
  };
}

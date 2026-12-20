import { useMemo } from 'react';
import { createDiagram, updateDiagram, type DiagramDefinition, type DiagramUpdate } from './model.js';
import { TriageDiagram, type TriageDiagramProps } from './TriageDiagram.js';

export interface TriageViewProps extends Omit<TriageDiagramProps, 'state' | 'mode'> {
  readonly topology: DiagramDefinition;
  /** Change this identifier when the investigation or access changes. */
  readonly scope: string;
  /** An immutable, ordered list of authorized observations for this scope. */
  readonly events: readonly DiagramUpdate[];
  readonly theme?: 'light' | 'dark';
}

/** Render a short event log. For long streams, fold events into state as they arrive
 * with updateDiagram and pass the current state directly to TriageDiagram. */
export function TriageView({ topology, scope, events, theme, ...panel }: TriageViewProps) {
  const state = useMemo(
    () => events.reduce(updateDiagram, createDiagram(topology, scope)),
    [topology, scope, events],
  );
  return <TriageDiagram {...panel} mode={theme} state={state} />;
}

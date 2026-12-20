/** A diagram describes possible connections. Only explicit observations confirm them. */
export type DiagramGroup = Readonly<{ id: string; label: string }>;
export type DiagramNode = Readonly<{ id: string; label: string; icon?: string; group?: string; role?: string }>;
export type DiagramEdge = Readonly<{ from: string; to: string }>;
export type DiagramDefinition = Readonly<{
  id: string;
  groups?: readonly DiagramGroup[];
  nodes: readonly DiagramNode[];
  edges: readonly DiagramEdge[];
}>;

export type NodeEvidence = Readonly<{ nodeId: string; source?: string; team?: string; detail?: string } & (
  | { status: 'measured'; value: number; unit: string }
  | { status: 'mapped' | 'refused' | 'failed' | 'checked' | 'attention'; label: string }
  | { status: 'missing'; label: string; mapped?: true }
)>;
export type DiagramReading = NodeEvidence | Readonly<{ status: 'pending' | 'checking'; nodeId: string }>;
export type DiagramUpdate = Readonly<{ scope: string; toolCallId: string } & (
  | { phase: 'start'; nodeIds: readonly string[] }
  | { phase: 'end'; nodes: readonly NodeEvidence[]; edges?: readonly DiagramEdge[] }
)>;
export type DiagramState = Readonly<{
  definition: DiagramDefinition;
  scope: string;
  nodes: ReadonlyMap<string, DiagramReading>;
  edges: readonly DiagramEdge[];
  /** Completed or superseded IDs stay retired until the host starts a fresh scope. */
  calls: ReadonlyMap<string, readonly string[] | null>;
}>;

const text = (s: unknown): s is string => typeof s === 'string' && s.trim().length > 0;
const optional = (s: unknown) => s === undefined || typeof s === 'string';
const connects = (node: DiagramReading | undefined) => node?.status === 'measured' || node?.status === 'mapped' ||
  (node?.status === 'missing' && node.mapped === true);
const sameEdge = (a: DiagramEdge, b: DiagramEdge) => a.from === b.from && a.to === b.to;

function validReading(row: NodeEvidence): boolean {
  if (!row || !optional(row.source) || !optional(row.team) || !optional(row.detail)) return false;
  const fields = ['nodeId', 'status', 'source', 'team', 'detail'];
  const only = (...specific: string[]) => Object.keys(row).every(k => fields.includes(k) || specific.includes(k));
  if (row.status === 'measured') return Number.isFinite(row.value) && text(row.unit) && only('value', 'unit');
  if (!text(row.label)) return false;
  if (row.status === 'missing') return (row.mapped === undefined || row.mapped === true) && only('label', 'mapped');
  return only('label') && (row.status === 'mapped' || row.status === 'refused' || row.status === 'failed'
    || row.status === 'checked' || row.status === 'attention');
}

/** Start one independent scope for each investigation. Never guess an ID from label or position. */
export function createDiagram(definition: DiagramDefinition, scope: string): DiagramState {
  if (!text(scope) || !text(definition?.id) || !Array.isArray(definition.nodes) ||
      !definition.nodes.length || definition.nodes.length > 32 || !Array.isArray(definition.edges)) {
    throw new TypeError('A diagram requires a scope, an ID, 1–32 nodes and an edge list.');
  }
  const groups = new Map<string, DiagramGroup>();
  if (definition.groups !== undefined && (!Array.isArray(definition.groups) || definition.groups.length > 32)) {
    throw new TypeError('A diagram accepts up to 32 groups.');
  }
  for (const group of definition.groups ?? []) {
    if (!text(group?.id) || !text(group.label) || groups.has(group.id)) {
      throw new TypeError('Every group needs a distinct ID and a label.');
    }
    groups.set(group.id, { id: group.id, label: group.label });
  }
  const nodes = new Map<string, DiagramReading>();
  for (const node of definition.nodes) {
    if (!text(node?.id) || !text(node.label) || !optional(node.icon) || !optional(node.role) || nodes.has(node.id)) {
      throw new TypeError('Every node needs a distinct ID and a label.');
    }
    if (node.group !== undefined && !groups.has(node.group)) {
      throw new TypeError('A grouped node must refer to a declared group.');
    }
    nodes.set(node.id, { nodeId: node.id, status: 'pending' });
  }
  const edges: DiagramEdge[] = [];
  for (const edge of definition.edges) {
    if (!edge || !nodes.has(edge.from) || !nodes.has(edge.to) || edge.from === edge.to || edges.some(e => sameEdge(e, edge))) {
      throw new TypeError('Expected unique edges between distinct declared nodes.');
    }
    edges.push({ from: edge.from, to: edge.to });
  }
  const snapshot = {
    id: definition.id, edges,
    ...(definition.groups !== undefined && { groups: [...groups.values()] }),
    nodes: definition.nodes.map(({ id, label, icon, group, role }) => ({
      id, label, ...(icon !== undefined && { icon }), ...(group !== undefined && { group }),
      ...(role !== undefined && { role }),
    })),
  };
  return { definition: snapshot, scope, nodes, edges: [], calls: new Map() };
}

function begin(state: DiagramState, id: string, ids: readonly string[]): DiagramState {
  if (state.calls.has(id) || !Array.isArray(ids) || !ids.length || ids.length > state.nodes.size) return state;
  const touched = new Set(ids);
  if (touched.size !== ids.length || [...touched].some(key => !state.nodes.has(key))) return state;
  const calls = new Map(state.calls);
  const nodes = new Map(state.nodes);
  // Overlap invalidates the older observation as a whole. Its other nodes stop spinning.
  for (const [prior, batch] of calls) {
    if (!batch?.some(key => touched.has(key))) continue;
    calls.set(prior, null);
    for (const nodeId of batch) nodes.set(nodeId, { nodeId, status: 'pending' });
  }
  calls.set(id, [...ids]);
  for (const nodeId of ids) nodes.set(nodeId, { nodeId, status: 'checking' });
  const edges = state.edges.filter(edge => !touched.has(edge.from) && !touched.has(edge.to));
  return { ...state, calls, nodes, edges };
}

/** No-op on stale or malformed input. Apply the entire batch, including edge confirmations, atomically. */
export function updateDiagram(state: DiagramState, update: DiagramUpdate): DiagramState {
  if (update?.scope !== state.scope || !text(update.toolCallId)) return state;
  const id = update.toolCallId;
  if (update.phase === 'start') return begin(state, id, update.nodeIds);
  const batch = state.calls.get(id);
  if (update.phase !== 'end' || !batch || !Array.isArray(update.nodes) || update.nodes.length !== batch.length) return state;
  const nodes = new Map(state.nodes);
  const remaining = new Set(batch);
  for (const row of update.nodes) {
    const reading: NodeEvidence = { ...row };
    if (!validReading(reading) || !remaining.delete(reading.nodeId)) return state;
    nodes.set(reading.nodeId, reading);
  }
  const edges = [...state.edges];
  const candidate = update.edges === undefined ? [] : update.edges;
  if (!Array.isArray(candidate) || candidate.length > state.definition.edges.length) return state;
  for (const edge of candidate) {
    if (!edge || !(batch.includes(edge.from) || batch.includes(edge.to)) ||
        !connects(nodes.get(edge.from)) || !connects(nodes.get(edge.to)) ||
        !state.definition.edges.some(e => sameEdge(e, edge)) || edges.some(e => sameEdge(e, edge))) return state;
    edges.push({ from: edge.from, to: edge.to });
  }
  return { ...state, nodes, edges, calls: new Map(state.calls).set(id, null) };
}

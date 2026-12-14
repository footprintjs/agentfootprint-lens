/** The host binds the reader to one authorized recording and revision. */
export type SavedCauseRequest =
  | { readonly tool: 'attention_list' }
  | { readonly tool: 'root_cause'; readonly nodeId: string };

export interface SavedCauseTarget {
  /** Exact opaque identity issued by the host or the cause tool. */
  readonly nodeId: string;
  /** Short display name for this node, never used as the query address. */
  readonly label: string;
}

export type SavedCauseReply =
  | {
      readonly status: 'ready';
      /** Parsed AgentFootprint trace tool JSON. For discovery, targets alone are sufficient. */
      readonly result?: unknown;
      /** Host-selected entry points or names for nodes in a returned trace. */
      readonly targets?: readonly SavedCauseTarget[];
    }
  | { readonly status: 'unknown'; readonly reason: string };

/** Use a new function when the recording, scope, or grant changes. */
export type SavedCauseReader = (
  request: SavedCauseRequest,
  signal: AbortSignal,
) => Promise<SavedCauseReply>;

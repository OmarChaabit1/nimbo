export type Remote = {
  /** Resolves the stored progress, null when nothing is stored. Rejects on timeout or error. */
  load(): Promise<unknown>;
  /** Queues a write; only one write is in flight at a time and only the latest value is sent. */
  save(p: unknown): void;
};

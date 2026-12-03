import type { RecordRow } from "./types";

export type PendingRow = {
  row: RecordRow;
  prepend: boolean;
};

export function applyPending(rows: readonly RecordRow[], pending: PendingRow | null): RecordRow[] {
  if (!pending) return rows.slice();

  const index = rows.findIndex((row) => row.id === pending.row.id);
  if (index >= 0) {
    const next = rows.slice();
    next[index] = pending.row;
    return next;
  }

  if (pending.prepend) return [pending.row, ...rows];
  return rows.slice();
}

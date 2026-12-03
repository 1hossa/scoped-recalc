import type { RecordFormValues } from "./schema";
import type { RecordRow } from "./types";

export type MutationResult =
  | { ok: true; row: RecordRow }
  | { ok: false; status: 404 | 409 | 422; message: string; current: RecordRow | null };

export function rejectionReason(row: Pick<RecordRow, "status" | "score">): string | null {
  if (row.status === "paused" && row.score > 90) {
    return "A paused account cannot hold a score above 90.";
  }
  return null;
}

export function applyUpdate(
  rows: RecordRow[],
  id: string,
  input: RecordFormValues & { baseVersion: number },
  today: string,
): MutationResult {
  const index = rows.findIndex((row) => row.id === id);
  if (index < 0) {
    return { ok: false, status: 404, message: "No record uses that id.", current: null };
  }

  const current = rows[index];
  if (!current) {
    return { ok: false, status: 404, message: "No record uses that id.", current: null };
  }
  if (current.version !== input.baseVersion) {
    return {
      ok: false,
      status: 409,
      message: "This record changed since you opened it. The edit was discarded.",
      current,
    };
  }

  const next: RecordRow = {
    ...current,
    name: input.name,
    team: input.team,
    status: input.status,
    region: input.region,
    score: input.score,
    updated: today,
    version: current.version + 1,
  };
  const reason = rejectionReason(next);
  if (reason) return { ok: false, status: 422, message: reason, current };

  rows[index] = next;
  return { ok: true, row: next };
}

export function applyInsert(
  rows: RecordRow[],
  id: string,
  input: RecordFormValues,
  today: string,
): MutationResult {
  const next: RecordRow = {
    id,
    name: input.name,
    team: input.team,
    status: input.status,
    region: input.region,
    score: input.score,
    updated: today,
    version: 1,
  };
  const reason = rejectionReason(next);
  if (reason) return { ok: false, status: 422, message: reason, current: null };

  rows.unshift(next);
  return { ok: true, row: next };
}

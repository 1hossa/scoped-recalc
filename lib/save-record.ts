import type { RecordFormValues } from "./schema";
import { useDashboard } from "./store";
import type { GridQuery, RecordRow } from "./types";
import { hrefWithQuery } from "./url-query";

type StartSaveInput = {
  previous: RecordRow | null;
  values: RecordFormValues;
  revision: number;
  query: GridQuery;
  push: (href: string) => void;
  refresh: () => void;
};

function isRecord(value: unknown): value is RecordRow {
  if (!value || typeof value !== "object") return false;
  const record = value as Partial<RecordRow>;
  return typeof record.id === "string" && typeof record.version === "number";
}

export function startSave(input: StartSaveInput): void {
  if (useDashboard.getState().save.phase === "pending") return;

  const today = new Date().toISOString().slice(0, 10);
  const optimistic: RecordRow = {
    id: input.previous?.id ?? `pending-${crypto.randomUUID().slice(0, 8)}`,
    name: input.values.name,
    team: input.values.team,
    status: input.values.status,
    region: input.values.region,
    score: input.values.score,
    updated: today,
    version: (input.previous?.version ?? 0) + 1,
  };

  useDashboard.getState().beginSave({
    row: optimistic,
    prepend: input.previous === null,
    revisionAtStart: input.revision,
  });
  input.push(hrefWithQuery("/records", input.query, input.previous?.id));

  const path = input.previous ? `/api/records/${input.previous.id}` : "/api/records";
  const method = input.previous ? "PUT" : "POST";
  const body = input.previous
    ? { ...input.values, baseVersion: input.previous.version }
    : input.values;

  void fetch(path, {
    method,
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  })
    .then(async (response) => {
      const payload = (await response.json().catch(() => null)) as {
        message?: string;
        record?: unknown;
      } | null;
      if (!response.ok || !isRecord(payload?.record)) {
        useDashboard
          .getState()
          .failSave(input.values.name, payload?.message ?? "The save was rejected.");
        return;
      }
      useDashboard.getState().confirmSave(payload.record);
      input.refresh();
      if (!input.previous) {
        input.push(hrefWithQuery("/records", input.query, payload.record.id));
      }
    })
    .catch(() => {
      useDashboard.getState().failSave(input.values.name, "The save request failed.");
    });
}

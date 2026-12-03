import { describe, expect, it } from "vitest";
import { applyInsert, applyUpdate, rejectionReason } from "./mutate";
import type { RecordFormValues } from "./schema";
import type { RecordRow } from "./types";

const today = "2026-12-03";

function row(overrides: Partial<RecordRow> = {}): RecordRow {
  return {
    id: "rec-00001",
    name: "Mina Keller",
    team: "Platform",
    status: "active",
    region: "EU",
    score: 10,
    updated: "2026-01-01",
    version: 1,
    ...overrides,
  };
}

const values: RecordFormValues = {
  name: "Mina Keller",
  team: "Platform",
  status: "paused",
  region: "EU",
  score: 95,
};

describe("rejectionReason", () => {
  it("rejects a paused account above 90 and allows the boundary", () => {
    expect(rejectionReason({ status: "paused", score: 91 })).toMatch(/paused account/);
    expect(rejectionReason({ status: "paused", score: 90 })).toBeNull();
    expect(rejectionReason({ status: "active", score: 99 })).toBeNull();
  });
});

describe("applyUpdate", () => {
  it("increments the version when the write is accepted", () => {
    const rows = [row()];
    const result = applyUpdate(
      rows,
      "rec-00001",
      { ...values, status: "active", score: 40, baseVersion: 1 },
      today,
    );

    expect(result.ok).toBe(true);
    expect(rows[0]?.version).toBe(2);
    expect(rows[0]?.score).toBe(40);
    expect(rows[0]?.updated).toBe(today);
  });

  it("leaves the row untouched when the paused-score rule fails", () => {
    const rows = [row()];
    const result = applyUpdate(rows, "rec-00001", { ...values, baseVersion: 1 }, today);

    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.status).toBe(422);
    expect(rows[0]).toEqual(row());
  });

  it("discards a write that used an old version", () => {
    const rows = [row({ version: 3, score: 20 })];
    const result = applyUpdate(
      rows,
      "rec-00001",
      { ...values, status: "active", score: 21, baseVersion: 2 },
      today,
    );

    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.status).toBe(409);
    expect(rows[0]?.score).toBe(20);
    expect(rows[0]?.version).toBe(3);
  });
});

describe("applyInsert", () => {
  it("does not append a row the rule rejects", () => {
    const rows = [row()];
    const result = applyInsert(rows, "rec-new", values, today);

    expect(result.ok).toBe(false);
    expect(rows).toHaveLength(1);
  });
});

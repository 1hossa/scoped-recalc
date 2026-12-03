import { describe, expect, it } from "vitest";
import { applyPending } from "./overlay";
import type { RecordRow } from "./types";

const current: RecordRow = {
  id: "rec-00001",
  name: "Mina Keller",
  team: "Platform",
  status: "active",
  region: "EU",
  score: 10,
  updated: "2026-01-01",
  version: 1,
};

describe("applyPending", () => {
  it("replaces the matching row in place", () => {
    const pending = { ...current, score: 95, version: 2 };
    const shown = applyPending([current], { row: pending, prepend: false });

    expect(shown.map((row) => row.score)).toEqual([95]);
    expect(current.score).toBe(10);
  });

  it("prepends a new row and leaves the list alone when pending is cleared", () => {
    const created = { ...current, id: "rec-new", name: "Ada Berg" };
    expect(applyPending([current], { row: created, prepend: true }).map((row) => row.id)).toEqual([
      "rec-new",
      "rec-00001",
    ]);
    expect(applyPending([current], null).map((row) => row.score)).toEqual([10]);
  });
});

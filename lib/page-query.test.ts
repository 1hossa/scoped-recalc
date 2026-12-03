import { describe, expect, it } from "vitest";
import { buildPage } from "./page-query";
import { applyQuery } from "./query";
import { createRows } from "./rows";
import { INITIAL_QUERY } from "./types";
import { rangeCovered, visibleRange, windowStart } from "./window";

const rows = [
  {
    id: "rec-00002",
    name: "Owen Novak",
    team: "Billing",
    status: "paused" as const,
    region: "US" as const,
    score: 40,
    updated: "2026-02-02",
    version: 1,
  },
  {
    id: "rec-00001",
    name: "Mina Keller",
    team: "Platform",
    status: "active" as const,
    region: "EU" as const,
    score: 10,
    updated: "2026-01-01",
    version: 1,
  },
  {
    id: "rec-00003",
    name: "Lea Rossi",
    team: "Platform",
    status: "active" as const,
    region: "APAC" as const,
    score: 90,
    updated: "2026-03-03",
    version: 1,
  },
];

describe("buildPage", () => {
  it("slices after the filter and still aggregates the full match", () => {
    const page = buildPage(rows, { ...INITIAL_QUERY, status: "active" }, 1, 1, 4);

    expect(page.total).toBe(2);
    expect(page.rows.map((row) => row.id)).toEqual(["rec-00001"]);
    expect(page.byStatus.find((item) => item.status === "active")?.count).toBe(2);
    expect(page.revision).toBe(4);
    expect(page.datasetSize).toBe(3);
  });

  it("clamps a limit above the maximum and a non-finite offset", () => {
    const page = buildPage(createRows(120), INITIAL_QUERY, Number.NaN, 500);
    expect(page.rows).toHaveLength(100);
    expect(page.offset).toBe(0);
  });

  it("opens the window on a focused row", () => {
    const source = createRows(40);
    const focus = source[30]?.id ?? "";
    const page = buildPage(source, INITIAL_QUERY, 0, 10, 0, focus);
    const index = applyQuery(source, INITIAL_QUERY).findIndex((row) => row.id === focus);

    expect(page.offset).toBe(windowStart(index));
    expect(page.rows.some((row) => row.id === focus)).toBe(true);
  });
});

describe("rangeCovered", () => {
  it("accepts a window that contains the requested range", () => {
    expect(rangeCovered(0, 64, 8, 40)).toBe(true);
    expect(rangeCovered(20, 64, 8, 40)).toBe(false);
    expect(rangeCovered(0, 10, 4, 4)).toBe(true);
  });
});

describe("visibleRange", () => {
  it("starts before the first visible row by the overscan", () => {
    expect(visibleRange(400, 40, 1000).startIndex).toBe(2);
  });
});

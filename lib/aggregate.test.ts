import { describe, expect, it } from "vitest";
import { averageScoreByRegion, countByStatus } from "./aggregate";
import type { RecordRow } from "./types";

const rows: RecordRow[] = [
  {
    id: "a",
    name: "A",
    team: "Platform",
    status: "active",
    region: "EU",
    score: 10,
    updated: "2026-01-01",
    version: 1,
  },
  {
    id: "b",
    name: "B",
    team: "Platform",
    status: "active",
    region: "EU",
    score: 30,
    updated: "2026-01-02",
    version: 1,
  },
  {
    id: "c",
    name: "C",
    team: "Data",
    status: "paused",
    region: "US",
    score: 40,
    updated: "2026-01-03",
    version: 1,
  },
];

describe("countByStatus", () => {
  it("counts every status, including zeroes", () => {
    expect(countByStatus(rows)).toEqual([
      { status: "active", count: 2 },
      { status: "paused", count: 1 },
      { status: "archived", count: 0 },
    ]);
  });
});

describe("averageScoreByRegion", () => {
  it("averages score per region and rounds to an integer", () => {
    expect(averageScoreByRegion(rows)).toEqual([
      { region: "EU", score: 20 },
      { region: "US", score: 40 },
      { region: "APAC", score: 0 },
    ]);
  });
});

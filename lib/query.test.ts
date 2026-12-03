import { describe, expect, it } from "vitest";
import { applyQuery, filterRows, nextSort, sortRows } from "./query";
import { createRows } from "./rows";
import { INITIAL_QUERY, type RecordRow } from "./types";

const sample: RecordRow[] = [
  {
    id: "rec-00002",
    name: "Owen Novak",
    team: "Billing",
    status: "paused",
    region: "US",
    score: 40,
    updated: "2026-02-02",
  },
  {
    id: "rec-00001",
    name: "Mina Keller",
    team: "Platform",
    status: "active",
    region: "EU",
    score: 10,
    updated: "2026-01-01",
  },
  {
    id: "rec-00003",
    name: "Lea Rossi",
    team: "Platform",
    status: "active",
    region: "APAC",
    score: 90,
    updated: "2026-03-03",
  },
];

describe("filterRows", () => {
  it("matches name, team, and id without case sensitivity", () => {
    expect(filterRows(sample, { ...INITIAL_QUERY, text: "platform" }).map((row) => row.id)).toEqual(
      ["rec-00001", "rec-00003"],
    );
    expect(
      filterRows(sample, { ...INITIAL_QUERY, text: "REC-00002" }).map((row) => row.id),
    ).toEqual(["rec-00002"]);
  });

  it("combines status and region with the text query", () => {
    const matched = filterRows(sample, {
      ...INITIAL_QUERY,
      text: "a",
      status: "active",
      region: "EU",
    });

    expect(matched.map((row) => row.id)).toEqual(["rec-00001"]);
  });

  it("returns every row when the text is blank and both selects are all", () => {
    expect(filterRows(sample, INITIAL_QUERY)).toHaveLength(sample.length);
  });
});

describe("sortRows", () => {
  it("sorts score descending and breaks ties by id", () => {
    const tied: RecordRow[] = [
      { ...sample[0], id: "rec-00020", score: 50 },
      { ...sample[1], id: "rec-00010", score: 50 },
    ];

    expect(sortRows(tied, "score", "desc").map((row) => row.id)).toEqual([
      "rec-00010",
      "rec-00020",
    ]);
  });

  it("sorts names ascending", () => {
    expect(sortRows(sample, "name", "asc").map((row) => row.name)).toEqual([
      "Lea Rossi",
      "Mina Keller",
      "Owen Novak",
    ]);
  });
});

describe("applyQuery", () => {
  it("filters and then sorts", () => {
    const result = applyQuery(sample, {
      ...INITIAL_QUERY,
      status: "active",
      sortKey: "score",
      sortDirection: "desc",
    });

    expect(result.map((row) => row.id)).toEqual(["rec-00003", "rec-00001"]);
  });
});

describe("nextSort", () => {
  it("toggles direction when the same column is chosen again", () => {
    expect(nextSort({ ...INITIAL_QUERY, sortKey: "name", sortDirection: "asc" }, "name")).toEqual({
      sortKey: "name",
      sortDirection: "desc",
    });
  });

  it("starts a new column at ascending", () => {
    expect(nextSort(INITIAL_QUERY, "score")).toEqual({
      sortKey: "score",
      sortDirection: "asc",
    });
  });
});

describe("createRows", () => {
  it("builds 12,000 records with unique ids", () => {
    const rows = createRows();
    const ids = new Set(rows.map((row) => row.id));

    expect(rows).toHaveLength(12_000);
    expect(ids.size).toBe(12_000);
  });
});

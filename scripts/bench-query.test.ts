import { performance } from "node:perf_hooks";
import { describe, expect, it } from "vitest";
import { applyQuery } from "../lib/query";
import { createRows } from "../lib/rows";
import { INITIAL_QUERY } from "../lib/types";

describe("query bench", () => {
  it("prints the median cost of scanning 12,000 rows", () => {
    const rows = createRows();
    const query = {
      ...INITIAL_QUERY,
      text: "mina",
      status: "active" as const,
      sortKey: "score" as const,
      sortDirection: "desc" as const,
    };

    applyQuery(rows, query);

    const samples: number[] = [];
    for (let index = 0; index < 21; index += 1) {
      const started = performance.now();
      applyQuery(rows, query);
      samples.push(performance.now() - started);
    }

    samples.sort((left, right) => left - right);
    const median = samples[10] ?? 0;
    const bytes = Buffer.byteLength(JSON.stringify(rows));
    const result = {
      rows: rows.length,
      medianMs: Number(median.toFixed(2)),
      jsonBytes: bytes,
    };

    console.log(JSON.stringify(result));
    expect(result.rows).toBe(12_000);
    expect(result.medianMs).toBeGreaterThan(0);
  });
});

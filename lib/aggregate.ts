import type { RecordRow, Region, Status } from "./types";
import { REGIONS, STATUSES } from "./types";

export type StatusCount = { status: Status; count: number };
export type RegionScore = { region: Region; score: number };

export function countByStatus(rows: readonly RecordRow[]): StatusCount[] {
  const counts = new Map<Status, number>(STATUSES.map((status) => [status, 0]));

  for (const row of rows) {
    counts.set(row.status, (counts.get(row.status) ?? 0) + 1);
  }

  return STATUSES.map((status) => ({ status, count: counts.get(status) ?? 0 }));
}

export function averageScoreByRegion(rows: readonly RecordRow[]): RegionScore[] {
  const totals = new Map<Region, { sum: number; count: number }>(
    REGIONS.map((region) => [region, { sum: 0, count: 0 }]),
  );

  for (const row of rows) {
    const bucket = totals.get(row.region);
    if (!bucket) continue;
    bucket.sum += row.score;
    bucket.count += 1;
  }

  return REGIONS.map((region) => {
    const bucket = totals.get(region) ?? { sum: 0, count: 0 };
    const score = bucket.count === 0 ? 0 : Math.round(bucket.sum / bucket.count);
    return { region, score };
  });
}

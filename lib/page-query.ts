import {
  averageScoreByRegion,
  countByStatus,
  type RegionScore,
  type StatusCount,
} from "./aggregate";
import { applyQuery } from "./query";
import type { GridQuery, RecordRow } from "./types";
import { clampInt, MAX_PAGE, windowStart } from "./window";

export { PAGE_SIZE } from "./window";

export type RecordPage = {
  total: number;
  datasetSize: number;
  revision: number;
  offset: number;
  rows: RecordRow[];
  byStatus: StatusCount[];
  byRegion: RegionScore[];
  queryMs: number;
};

export function pageMatched(
  matched: readonly RecordRow[],
  datasetSize: number,
  offset: number,
  limit: number,
  revision = 0,
  focusId?: string,
): Omit<RecordPage, "queryMs"> {
  const safeLimit = clampInt(limit, 0, MAX_PAGE);
  const focusIndex = focusId ? matched.findIndex((row) => row.id === focusId) : -1;
  const requested = focusIndex >= 0 ? windowStart(focusIndex) : offset;
  const safeOffset = clampInt(requested, 0, matched.length);

  return {
    total: matched.length,
    datasetSize,
    revision,
    offset: safeOffset,
    rows: matched.slice(safeOffset, safeOffset + safeLimit),
    byStatus: countByStatus(matched),
    byRegion: averageScoreByRegion(matched),
  };
}

export function buildPage(
  rows: readonly RecordRow[],
  query: GridQuery,
  offset: number,
  limit: number,
  revision = 0,
  focusId?: string,
): Omit<RecordPage, "queryMs"> {
  return pageMatched(applyQuery(rows, query), rows.length, offset, limit, revision, focusId);
}

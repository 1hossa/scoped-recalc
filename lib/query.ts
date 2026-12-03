import type { GridQuery, RecordRow, SortDirection, SortKey } from "./types";

export function filterRows(
  rows: readonly RecordRow[],
  query: Pick<GridQuery, "text" | "status" | "region">,
): RecordRow[] {
  const needle = query.text.trim().toLowerCase();

  return rows.filter((row) => {
    if (query.status !== "all" && row.status !== query.status) return false;
    if (query.region !== "all" && row.region !== query.region) return false;
    if (needle.length === 0) return true;

    return (
      row.name.toLowerCase().includes(needle) ||
      row.team.toLowerCase().includes(needle) ||
      row.id.toLowerCase().includes(needle)
    );
  });
}

function compareValues(
  left: string | number,
  right: string | number,
  direction: SortDirection,
): number {
  const factor = direction === "asc" ? 1 : -1;
  if (left < right) return -1 * factor;
  if (left > right) return 1 * factor;
  return 0;
}

export function sortRows(
  rows: readonly RecordRow[],
  key: SortKey,
  direction: SortDirection,
): RecordRow[] {
  return [...rows].sort((left, right) => {
    const byColumn = compareValues(left[key], right[key], direction);
    if (byColumn !== 0) return byColumn;
    return left.id < right.id ? -1 : left.id > right.id ? 1 : 0;
  });
}

export function applyQuery(rows: readonly RecordRow[], query: GridQuery): RecordRow[] {
  return sortRows(filterRows(rows, query), query.sortKey, query.sortDirection);
}

export function nextSort(
  current: GridQuery,
  key: SortKey,
): Pick<GridQuery, "sortKey" | "sortDirection"> {
  if (current.sortKey === key) {
    return {
      sortKey: key,
      sortDirection: current.sortDirection === "asc" ? "desc" : "asc",
    };
  }

  return { sortKey: key, sortDirection: "asc" };
}

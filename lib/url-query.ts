import {
  INITIAL_QUERY,
  REGIONS,
  SORT_KEYS,
  STATUSES,
  type GridQuery,
  type Region,
  type SortDirection,
  type SortKey,
  type Status,
} from "./types";

type SearchRecord = Record<string, string | string[] | undefined>;
export type SearchInput = URLSearchParams | SearchRecord;

function read(input: SearchInput, key: string): string {
  if (input instanceof URLSearchParams) return input.get(key) ?? "";
  const value = input[key];
  if (Array.isArray(value)) return value[0] ?? "";
  return value ?? "";
}

function isStatus(value: string): value is Status | "all" {
  return value === "all" || (STATUSES as readonly string[]).includes(value);
}

function isRegion(value: string): value is Region | "all" {
  return value === "all" || (REGIONS as readonly string[]).includes(value);
}

function isSortKey(value: string): value is SortKey {
  return (SORT_KEYS as readonly string[]).includes(value);
}

export function parseQuery(input: SearchInput): GridQuery {
  const status = read(input, "status");
  const region = read(input, "region");
  const sort = read(input, "sort");
  const direction = read(input, "dir");

  return {
    text: read(input, "q"),
    status: isStatus(status) ? status : "all",
    region: isRegion(region) ? region : "all",
    sortKey: isSortKey(sort) ? sort : INITIAL_QUERY.sortKey,
    sortDirection: direction === "desc" ? "desc" : "asc",
  };
}

export function readParam(input: SearchInput, key: string): string {
  return read(input, key);
}

export function serialize(query: GridQuery): string {
  const params = new URLSearchParams();
  if (query.text) params.set("q", query.text);
  if (query.status !== "all") params.set("status", query.status);
  if (query.region !== "all") params.set("region", query.region);
  if (
    query.sortKey !== INITIAL_QUERY.sortKey ||
    query.sortDirection !== INITIAL_QUERY.sortDirection
  ) {
    params.set("sort", query.sortKey);
    params.set("dir", query.sortDirection);
  }
  return params.toString();
}

export function queryKey(query: GridQuery): string {
  return serialize(query);
}

export function hrefWithQuery(pathname: string, query: GridQuery, focusId?: string): string {
  const params = new URLSearchParams(serialize(query));
  if (focusId) params.set("focus", focusId);
  const search = params.toString();
  return search ? `${pathname}?${search}` : pathname;
}

export function nextSort(
  current: GridQuery,
  key: SortKey,
): Pick<GridQuery, "sortKey" | "sortDirection"> {
  if (current.sortKey === key) {
    const sortDirection: SortDirection = current.sortDirection === "asc" ? "desc" : "asc";
    return { sortKey: key, sortDirection };
  }

  return { sortKey: key, sortDirection: "asc" };
}

export const STATUSES = ["active", "paused", "archived"] as const;
export const REGIONS = ["EU", "US", "APAC"] as const;
export const TEAMS = ["Platform", "Billing", "Growth", "Support", "Data"] as const;
export const SORT_KEYS = ["name", "team", "status", "region", "score", "updated"] as const;

export type Status = (typeof STATUSES)[number];
export type Region = (typeof REGIONS)[number];
export type Team = (typeof TEAMS)[number];
export type SortKey = (typeof SORT_KEYS)[number];
export type SortDirection = "asc" | "desc";

export type RecordRow = {
  id: string;
  name: string;
  team: string;
  status: Status;
  region: Region;
  score: number;
  updated: string;
  version: number;
};

export type GridQuery = {
  text: string;
  status: Status | "all";
  region: Region | "all";
  sortKey: SortKey;
  sortDirection: SortDirection;
};

export const INITIAL_QUERY: GridQuery = {
  text: "",
  status: "all",
  region: "all",
  sortKey: "name",
  sortDirection: "asc",
};

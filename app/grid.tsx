"use client";

import { useMemo, useState, useTransition } from "react";
import { applyQuery, nextSort } from "@/lib/query";
import { ROW_COUNT, ROWS } from "@/lib/rows";
import {
  INITIAL_QUERY,
  REGIONS,
  SORT_KEYS,
  STATUSES,
  type GridQuery,
  type SortKey,
} from "@/lib/types";

const ROW_HEIGHT = 40;
const VIEWPORT_HEIGHT = 520;
const OVERSCAN = 8;

const COLUMN_LABELS: Record<SortKey, string> = {
  name: "Name",
  team: "Team",
  status: "Status",
  region: "Region",
  score: "Score",
  updated: "Updated",
};

export function RecordGrid() {
  const [draftText, setDraftText] = useState(INITIAL_QUERY.text);
  const [query, setQuery] = useState<GridQuery>(INITIAL_QUERY);
  const [scrollTop, setScrollTop] = useState(0);
  const [isPending, startTransition] = useTransition();
  const rows = useMemo(() => applyQuery(ROWS, query), [query]);

  function updateQuery(patch: Partial<GridQuery>) {
    startTransition(() => {
      setQuery((current) => ({ ...current, ...patch }));
      setScrollTop(0);
    });
  }

  function onSort(key: SortKey) {
    startTransition(() => {
      setQuery((current) => ({ ...current, ...nextSort(current, key) }));
    });
  }

  const startIndex = Math.max(0, Math.floor(scrollTop / ROW_HEIGHT) - OVERSCAN);
  const endIndex = Math.min(
    rows.length,
    startIndex + Math.ceil(VIEWPORT_HEIGHT / ROW_HEIGHT) + OVERSCAN * 2,
  );
  const visibleRows = rows.slice(startIndex, endIndex);
  const paddingTop = startIndex * ROW_HEIGHT;
  const paddingBottom = Math.max(0, (rows.length - endIndex) * ROW_HEIGHT);

  return (
    <main>
      <header className="page-header">
        <h1>Records</h1>
        <p>
          {ROW_COUNT.toLocaleString()} account records. Filters and sorting run in a transition, so
          the search field stays current while the grid catches up.
        </p>
      </header>

      <form
        className="filters"
        onSubmit={(event) => {
          event.preventDefault();
        }}
      >
        <label>
          Search
          <input
            value={draftText}
            onChange={(event) => {
              const value = event.target.value;
              setDraftText(value);
              updateQuery({ text: value });
            }}
            placeholder="Name, team, or id"
            autoComplete="off"
          />
        </label>
        <label>
          Status
          <select
            value={query.status}
            onChange={(event) => {
              updateQuery({ status: event.target.value as GridQuery["status"] });
            }}
          >
            <option value="all">All statuses</option>
            {STATUSES.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
        </label>
        <label>
          Region
          <select
            value={query.region}
            onChange={(event) => {
              updateQuery({ region: event.target.value as GridQuery["region"] });
            }}
          >
            <option value="all">All regions</option>
            {REGIONS.map((region) => (
              <option key={region} value={region}>
                {region}
              </option>
            ))}
          </select>
        </label>
      </form>

      <p className="summary" aria-live="polite">
        Showing {rows.length.toLocaleString()} of {ROW_COUNT.toLocaleString()}
        {isPending || draftText !== query.text ? " · updating" : ""}
      </p>

      <div className="grid">
        <table className="columns">
          <thead>
            <tr>
              {SORT_KEYS.map((key) => {
                const active = query.sortKey === key;
                const direction = active ? query.sortDirection : "none";
                return (
                  <th
                    key={key}
                    aria-sort={
                      direction === "asc"
                        ? "ascending"
                        : direction === "desc"
                          ? "descending"
                          : "none"
                    }
                  >
                    <button type="button" onClick={() => onSort(key)}>
                      {COLUMN_LABELS[key]}
                      {active ? (query.sortDirection === "asc" ? " ↑" : " ↓") : ""}
                    </button>
                  </th>
                );
              })}
            </tr>
          </thead>
        </table>
        <div
          className="viewport"
          style={{ height: VIEWPORT_HEIGHT }}
          onScroll={(event) => {
            setScrollTop(event.currentTarget.scrollTop);
          }}
        >
          <table className="columns">
            <tbody>
              {paddingTop > 0 ? (
                <tr aria-hidden="true" style={{ height: paddingTop }}>
                  <td colSpan={SORT_KEYS.length} />
                </tr>
              ) : null}
              {visibleRows.map((row) => (
                <tr key={row.id} style={{ height: ROW_HEIGHT }}>
                  <td>{row.name}</td>
                  <td>{row.team}</td>
                  <td>{row.status}</td>
                  <td>{row.region}</td>
                  <td className="num">{row.score}</td>
                  <td>{row.updated}</td>
                </tr>
              ))}
              {rows.length === 0 ? (
                <tr>
                  <td colSpan={SORT_KEYS.length}>No records match these filters.</td>
                </tr>
              ) : null}
              {paddingBottom > 0 ? (
                <tr aria-hidden="true" style={{ height: paddingBottom }}>
                  <td colSpan={SORT_KEYS.length} />
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </div>
    </main>
  );
}

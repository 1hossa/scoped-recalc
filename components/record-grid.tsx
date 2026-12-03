"use client";

import { useMemo, useState, useTransition } from "react";
import Link from "next/link";
import { applyQuery, nextSort } from "@/lib/query";
import { useDashboard } from "@/lib/store";
import { SORT_KEYS, type SortKey } from "@/lib/types";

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
  const records = useDashboard((state) => state.records);
  const query = useDashboard((state) => state.query);
  const draftText = useDashboard((state) => state.draftText);
  const density = useDashboard((state) => state.density);
  const applyQueryPatch = useDashboard((state) => state.applyQueryPatch);
  const [scrollTop, setScrollTop] = useState(0);
  const [isPending, startTransition] = useTransition();
  const rowHeight = density === "compact" ? 32 : 40;
  const rows = useMemo(() => applyQuery(records, query), [records, query]);

  function onSort(key: SortKey) {
    startTransition(() => {
      applyQueryPatch(nextSort(query, key));
    });
  }

  const startIndex = Math.max(0, Math.floor(scrollTop / rowHeight) - OVERSCAN);
  const endIndex = Math.min(
    rows.length,
    startIndex + Math.ceil(VIEWPORT_HEIGHT / rowHeight) + OVERSCAN * 2,
  );
  const visibleRows = rows.slice(startIndex, endIndex);
  const paddingTop = startIndex * rowHeight;
  const paddingBottom = Math.max(0, (rows.length - endIndex) * rowHeight);

  return (
    <section>
      <p className="summary" aria-live="polite">
        Showing {rows.length.toLocaleString()} of {records.length.toLocaleString()}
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
                <tr key={row.id} style={{ height: rowHeight }}>
                  <td>
                    <Link href={`/records/${row.id}/edit`}>{row.name}</Link>
                  </td>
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
    </section>
  );
}

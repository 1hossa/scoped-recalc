"use client";

import { startTransition, useEffect, useRef, useState, type KeyboardEvent } from "react";
import Link from "next/link";
import { shouldApplyResponse } from "@/lib/generation";
import { applyPending } from "@/lib/overlay";
import type { RecordPage } from "@/lib/page-query";
import { useDashboard } from "@/lib/store";
import { SORT_KEYS, type GridQuery, type SortKey } from "@/lib/types";
import { hrefWithQuery, nextSort, serialize } from "@/lib/url-query";
import { OVERSCAN, PAGE_SIZE, rangeCovered, VIEWPORT_HEIGHT, visibleRange } from "@/lib/window";

const COLUMN_LABELS: Record<SortKey, string> = {
  name: "Name",
  team: "Team",
  status: "Status",
  region: "Region",
  score: "Score",
  updated: "Updated",
};

const COLUMN_WIDTHS = ["22%", "14%", "14%", "14%", "12%", "24%"];

export function RecordGrid({
  initial,
  query,
  onSort,
}: {
  initial: RecordPage;
  query: GridQuery;
  onSort: (patch: ReturnType<typeof nextSort>) => void;
}) {
  const density = useDashboard((state) => state.density);
  const rowHeight = density === "compact" ? 32 : 40;
  const queryKey = serialize(query);
  const anchor = initial.offset === 0 ? 0 : initial.offset + OVERSCAN;

  return (
    <RecordWindow
      key={`${queryKey}:${initial.offset}:${rowHeight}`}
      initial={initial}
      query={query}
      onSort={onSort}
      rowHeight={rowHeight}
      queryKey={queryKey}
      initialScroll={anchor * rowHeight}
    />
  );
}

function RecordWindow({
  initial,
  query,
  onSort,
  rowHeight,
  queryKey,
  initialScroll,
}: {
  initial: RecordPage;
  query: GridQuery;
  onSort: (patch: ReturnType<typeof nextSort>) => void;
  rowHeight: number;
  queryKey: string;
  initialScroll: number;
}) {
  const save = useDashboard((state) => state.save);
  const viewportRef = useRef<HTMLDivElement>(null);
  const headerRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const requestId = useRef(0);
  const [scrollTop, setScrollTop] = useState(initialScroll);
  const [fetched, setFetched] = useState<{ key: string; page: RecordPage } | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [retry, setRetry] = useState(0);
  const { startIndex, endIndex } = visibleRange(scrollTop, rowHeight, initial.total);

  useEffect(() => {
    const node = viewportRef.current;
    if (!node || node.scrollTop === initialScroll) return;
    node.scrollTop = initialScroll;
  }, [initialScroll]);

  const freshFetch =
    fetched && fetched.key === queryKey && fetched.page.revision === initial.revision
      ? fetched.page
      : null;
  const loaded =
    freshFetch && rangeCovered(freshFetch.offset, freshFetch.rows.length, startIndex, endIndex)
      ? freshFetch
      : rangeCovered(initial.offset, initial.rows.length, startIndex, endIndex)
        ? initial
        : null;

  useEffect(() => {
    if (initial.total === 0 || loaded) return;
    const id = ++requestId.current;
    const controller = new AbortController();
    const timer = window.setTimeout(() => {
      const params = new URLSearchParams(serialize(query));
      params.set("offset", String(startIndex));
      params.set("limit", String(PAGE_SIZE));
      void fetch(`/api/records?${params}`, { signal: controller.signal })
        .then(async (response) => {
          if (!response.ok) throw new Error("The record query failed.");
          return (await response.json()) as RecordPage;
        })
        .then((page) => {
          if (!shouldApplyResponse(id, requestId.current)) return;
          startTransition(() => {
            setFetched({ key: queryKey, page });
            setLoadError(null);
          });
        })
        .catch((error: unknown) => {
          if (error instanceof DOMException && error.name === "AbortError") return;
          if (!shouldApplyResponse(id, requestId.current)) return;
          setLoadError(error instanceof Error ? error.message : "The record query failed.");
        });
    }, 80);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [endIndex, initial, loaded, query, queryKey, retry, startIndex]);

  const pending =
    save.phase === "pending" ? { row: save.row, prepend: save.prepend && startIndex === 0 } : null;
  const localStart = loaded ? Math.max(0, startIndex - loaded.offset) : 0;
  const localEnd = loaded ? Math.max(localStart, endIndex - loaded.offset) : 0;
  const shown = applyPending(loaded ? loaded.rows.slice(localStart, localEnd) : [], pending);
  const paddingTop = startIndex * rowHeight;
  const paddingBottom = Math.max(0, (initial.total - endIndex) * rowHeight);

  function onHeaderKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const delta = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
    if (delta === 0) return;
    event.preventDefault();
    const next = (index + delta + SORT_KEYS.length) % SORT_KEYS.length;
    headerRefs.current[next]?.focus();
  }

  return (
    <section>
      {loadError ? (
        <p className="save-banner" data-tone="error" role="alert">
          {loadError}{" "}
          <button type="button" onClick={() => setRetry((value) => value + 1)}>
            Retry
          </button>
        </p>
      ) : null}
      <div className="grid">
        <table className="columns">
          <ColGroup />
          <thead>
            <tr>
              {SORT_KEYS.map((key, index) => {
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
                    <button
                      type="button"
                      ref={(node) => {
                        headerRefs.current[index] = node;
                      }}
                      onKeyDown={(event) => onHeaderKeyDown(event, index)}
                      onClick={() => onSort(nextSort(query, key))}
                    >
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
          ref={viewportRef}
          style={{ height: VIEWPORT_HEIGHT }}
          onScroll={(event) => setScrollTop(event.currentTarget.scrollTop)}
        >
          <table className="columns">
            <ColGroup />
            <tbody>
              {paddingTop > 0 ? (
                <tr aria-hidden="true" style={{ height: paddingTop }}>
                  <td colSpan={SORT_KEYS.length} />
                </tr>
              ) : null}
              {shown.map((row) => (
                <tr
                  key={row.id}
                  data-saving={pending?.row.id === row.id ? "true" : undefined}
                  style={{ height: rowHeight }}
                >
                  <td>
                    <Link href={hrefWithQuery(`/records/${row.id}/edit`, query, row.id)}>
                      {row.name}
                    </Link>
                  </td>
                  <td>{row.team}</td>
                  <td>{row.status}</td>
                  <td>{row.region}</td>
                  <td className="num">{row.score}</td>
                  <td>{row.updated}</td>
                </tr>
              ))}
              {shown.length === 0 ? (
                <tr>
                  <td colSpan={SORT_KEYS.length}>
                    {initial.total === 0
                      ? "No records match these filters."
                      : "Loading this range…"}
                  </td>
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

function ColGroup() {
  return (
    <colgroup>
      {COLUMN_WIDTHS.map((width, index) => (
        <col key={index} style={{ width }} />
      ))}
    </colgroup>
  );
}

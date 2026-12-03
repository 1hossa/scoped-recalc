import "server-only";

import { pageMatched, type RecordPage } from "./page-query";
import { applyInsert, applyUpdate, type MutationResult } from "./mutate";
import { applyQuery } from "./query";
import { createRows } from "./rows";
import type { RecordFormValues } from "./schema";
import type { GridQuery, RecordRow } from "./types";
import { queryKey } from "./url-query";

type Cache = {
  key: string;
  matched: RecordRow[];
};

type Catalog = {
  rows: RecordRow[];
  revision: number;
  cache: Cache | null;
};

const globalCatalog = globalThis as typeof globalThis & { __scopedRecalc?: Catalog };

function catalog(): Catalog {
  if (!globalCatalog.__scopedRecalc) {
    globalCatalog.__scopedRecalc = { rows: createRows(), revision: 0, cache: null };
  }
  return globalCatalog.__scopedRecalc;
}

function matchedRows(query: GridQuery): RecordRow[] {
  const state = catalog();
  const key = queryKey(query);
  if (!state.cache || state.cache.key !== key) {
    state.cache = { key, matched: applyQuery(state.rows, query) };
  }
  return state.cache.matched;
}

export function getRevision(): number {
  return catalog().revision;
}

export function getRecord(id: string): RecordRow | undefined {
  return catalog().rows.find((row) => row.id === id);
}

export function readPage(
  query: GridQuery,
  offset: number,
  limit: number,
  focusId?: string,
): RecordPage {
  const started = performance.now();
  const state = catalog();
  const page = pageMatched(
    matchedRows(query),
    state.rows.length,
    offset,
    limit,
    state.revision,
    focusId,
  );
  return { ...page, queryMs: Math.round(performance.now() - started) };
}

export function writeUpdate(
  id: string,
  input: RecordFormValues & { baseVersion: number },
  today: string,
): MutationResult {
  const state = catalog();
  const result = applyUpdate(state.rows, id, input, today);
  if (result.ok) {
    state.revision += 1;
    state.cache = null;
  }
  return result;
}

export function writeInsert(id: string, input: RecordFormValues, today: string): MutationResult {
  const state = catalog();
  const result = applyInsert(state.rows, id, input, today);
  if (result.ok) {
    state.revision += 1;
    state.cache = null;
  }
  return result;
}

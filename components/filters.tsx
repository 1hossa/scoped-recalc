"use client";

import { startTransition } from "react";
import { useDashboard } from "@/lib/store";
import { REGIONS, STATUSES, type GridQuery } from "@/lib/types";

export function Filters() {
  const draftText = useDashboard((state) => state.draftText);
  const status = useDashboard((state) => state.query.status);
  const region = useDashboard((state) => state.query.region);
  const setDraftText = useDashboard((state) => state.setDraftText);
  const applyQueryPatch = useDashboard((state) => state.applyQueryPatch);

  function commit(patch: Partial<GridQuery>) {
    startTransition(() => {
      applyQueryPatch(patch);
    });
  }

  return (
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
            commit({ text: value });
          }}
          placeholder="Name, team, or id"
          autoComplete="off"
        />
      </label>
      <label>
        Status
        <select
          value={status}
          onChange={(event) => {
            commit({ status: event.target.value as GridQuery["status"] });
          }}
        >
          <option value="all">All statuses</option>
          {STATUSES.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>
      </label>
      <label>
        Region
        <select
          value={region}
          onChange={(event) => {
            commit({ region: event.target.value as GridQuery["region"] });
          }}
        >
          <option value="all">All regions</option>
          {REGIONS.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>
      </label>
    </form>
  );
}

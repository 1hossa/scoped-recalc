"use client";

import { REGIONS, STATUSES, type GridQuery } from "@/lib/types";

export function Filters({
  draft,
  status,
  region,
  onDraft,
  onFocus,
  onBlur,
  onCommit,
}: {
  draft: string;
  status: GridQuery["status"];
  region: GridQuery["region"];
  onDraft: (value: string) => void;
  onFocus: () => void;
  onBlur: () => void;
  onCommit: (patch: Partial<GridQuery>) => void;
}) {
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
          value={draft}
          onFocus={onFocus}
          onBlur={onBlur}
          onChange={(event) => onDraft(event.target.value)}
          placeholder="Name, team, or id"
          autoComplete="off"
        />
      </label>
      <label>
        Status
        <select
          value={status}
          onChange={(event) => onCommit({ status: event.target.value as GridQuery["status"] })}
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
          onChange={(event) => onCommit({ region: event.target.value as GridQuery["region"] })}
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

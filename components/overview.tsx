"use client";

import dynamic from "next/dynamic";
import { useMemo, useState } from "react";
import { averageScoreByRegion, countByStatus } from "@/lib/aggregate";
import { applyQuery } from "@/lib/query";
import { useDashboard } from "@/lib/store";
import { Filters } from "./filters";
import { PanelBoundary, PreviewBody } from "./panel-boundary";
import { SyncPanel } from "./sync-panel";

const Charts = dynamic(() => import("./charts").then((mod) => mod.Charts), {
  loading: () => <p>Loading charts…</p>,
});

export function Overview() {
  const records = useDashboard((state) => state.records);
  const query = useDashboard((state) => state.query);
  const [armed, setArmed] = useState(false);
  const [boundaryKey, setBoundaryKey] = useState(0);
  const rows = useMemo(() => applyQuery(records, query), [records, query]);
  const byStatus = useMemo(() => countByStatus(rows), [rows]);
  const byRegion = useMemo(() => averageScoreByRegion(rows), [rows]);

  return (
    <main>
      <header className="page-header">
        <h1>Overview</h1>
        <p>
          Charts follow the same filters as the table. The chart bundle loads only on this page.
        </p>
      </header>
      <Filters />
      <p className="summary">
        {rows.length.toLocaleString()} records in the current query, out of{" "}
        {records.length.toLocaleString()}.
      </p>
      <Charts byStatus={byStatus} byRegion={byRegion} />
      <div className="split">
        <SyncPanel />
        <section className="panel">
          <h2>Preview</h2>
          <PanelBoundary key={boundaryKey}>
            <PreviewBody armed={armed} />
          </PanelBoundary>
          <button type="button" onClick={() => setArmed(true)}>
            Simulate render error
          </button>
          <button
            type="button"
            onClick={() => {
              setArmed(false);
              setBoundaryKey((value) => value + 1);
            }}
          >
            Reset preview
          </button>
        </section>
      </div>
    </main>
  );
}

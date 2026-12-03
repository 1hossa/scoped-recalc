"use client";

import dynamic from "next/dynamic";
import type { RecordPage } from "@/lib/page-query";
import { Filters } from "./filters";
import { ResultSummary } from "./result-summary";
import { useRecordSearch } from "./use-record-search";

const Charts = dynamic(() => import("./charts").then((mod) => mod.Charts), {
  loading: () => <p>Loading charts…</p>,
});

export function Overview({ page }: { page: RecordPage }) {
  const search = useRecordSearch();

  return (
    <main>
      <header className="page-header">
        <h1>Overview</h1>
        <p>Charts follow the same address as the table. Recharts loads only on this page.</p>
      </header>
      <Filters
        draft={search.draft}
        status={search.query.status}
        region={search.query.region}
        onDraft={search.onDraft}
        onFocus={search.onFocus}
        onBlur={search.onBlur}
        onCommit={search.commit}
      />
      <ResultSummary
        total={page.total}
        datasetSize={page.datasetSize}
        updating={search.isPending || search.draft !== search.query.text}
        inputMs={search.inputMs}
        commitMs={search.commitMs}
      />
      <Charts byStatus={page.byStatus} byRegion={page.byRegion} />
    </main>
  );
}

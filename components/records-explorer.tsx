"use client";

import { useEffect } from "react";
import type { RecordPage } from "@/lib/page-query";
import { useDashboard } from "@/lib/store";
import { Filters } from "./filters";
import { RecordGrid } from "./record-grid";
import { ResultSummary } from "./result-summary";
import { SaveBanner } from "./save-banner";
import { useRecordSearch } from "./use-record-search";

export function RecordsExplorer({ initial }: { initial: RecordPage }) {
  const search = useRecordSearch();

  useEffect(() => {
    const current = useDashboard.getState().save;
    if (
      current.phase === "pending" &&
      current.confirmed &&
      initial.revision > current.revisionAtStart
    ) {
      useDashboard.getState().clearSave();
    }
  }, [initial.revision]);

  return (
    <main>
      <header className="page-header">
        <h1>Records</h1>
        <p>
          The address holds the filter. The scan runs on the server. The field updates on the
          keystroke.
        </p>
      </header>
      <SaveBanner />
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
        total={initial.total}
        datasetSize={initial.datasetSize}
        updating={search.isPending || search.draft !== search.query.text}
        inputMs={search.inputMs}
        commitMs={search.commitMs}
      />
      <RecordGrid initial={initial} query={search.query} onSort={search.commit} />
    </main>
  );
}

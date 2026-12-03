"use client";

import { useDashboard } from "@/lib/store";

export function SaveBanner() {
  const save = useDashboard((state) => state.save);
  const clearSave = useDashboard((state) => state.clearSave);

  if (save.phase === "idle") return null;

  if (save.phase === "pending") {
    return (
      <p className="save-banner" role="status">
        Saving {save.row.name}, score {save.row.score}.
      </p>
    );
  }

  return (
    <p className="save-banner" data-tone="error" role="alert">
      Discarded the edit to {save.name}. {save.message}{" "}
      <button type="button" onClick={clearSave}>
        Dismiss
      </button>
    </p>
  );
}

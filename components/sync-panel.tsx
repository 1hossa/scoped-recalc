"use client";

import { useState } from "react";
import { loadSyncReport } from "@/lib/feed";

export function SyncPanel() {
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function run() {
    setPending(true);
    setError(null);
    try {
      const report = await loadSyncReport();
      setMessage(`Synced ${report.updated} changes`);
    } catch (caught) {
      const text = caught instanceof Error ? caught.message : "Sync failed";
      setMessage(null);
      setError(text);
    } finally {
      setPending(false);
    }
  }

  return (
    <section className="panel">
      <h2>Sync</h2>
      <p>The first request fails on purpose. Retry uses the same call and then succeeds.</p>
      <button type="button" onClick={() => void run()} disabled={pending}>
        {error ? "Retry sync" : "Sync now"}
      </button>
      {error ? (
        <p className="alert" role="alert">
          {error}
        </p>
      ) : null}
      {message ? <p>{message}</p> : null}
    </section>
  );
}

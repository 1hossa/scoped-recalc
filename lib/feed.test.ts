import { describe, expect, it } from "vitest";
import { loadSyncReport, resetSync } from "./feed";

describe("loadSyncReport", () => {
  it("fails once, then returns the sync count on retry", async () => {
    resetSync();

    await expect(loadSyncReport()).rejects.toThrow("Sync service timed out");
    await expect(loadSyncReport()).resolves.toEqual({ updated: 128 });
  });
});

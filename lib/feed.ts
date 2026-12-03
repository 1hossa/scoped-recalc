const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

let failuresRemaining = 1;

export function resetSync() {
  failuresRemaining = 1;
}

export async function loadSyncReport(): Promise<{ updated: number }> {
  await delay(30);

  if (failuresRemaining > 0) {
    failuresRemaining -= 1;
    throw new Error("Sync service timed out");
  }

  return { updated: 128 };
}

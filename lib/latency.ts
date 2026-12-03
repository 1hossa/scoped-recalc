let keystrokeAt = 0;

export function markKeystroke(now = performance.now()): void {
  keystrokeAt = now;
}

export function inputDelay(now = performance.now()): number | null {
  if (keystrokeAt === 0) return null;
  return Math.round(now - keystrokeAt);
}

export function commitDelay(now = performance.now()): number | null {
  if (keystrokeAt === 0) return null;
  const delay = Math.round(now - keystrokeAt);
  keystrokeAt = 0;
  return delay;
}

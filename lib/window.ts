export const PAGE_SIZE = 64;
export const MAX_PAGE = 100;
export const OVERSCAN = 8;
export const VIEWPORT_HEIGHT = 520;

export function clampInt(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(Math.max(Math.floor(value), min), max);
}

export function windowStart(index: number): number {
  if (index < 0) return 0;
  return Math.max(0, index - OVERSCAN);
}

export function rangeCovered(offset: number, length: number, start: number, end: number): boolean {
  if (end <= start) return true;
  return offset <= start && offset + length >= end;
}

export function visibleRange(
  scrollTop: number,
  rowHeight: number,
  total: number,
): { startIndex: number; endIndex: number } {
  const firstVisible = Math.floor(scrollTop / rowHeight);
  const visibleCount = Math.ceil(VIEWPORT_HEIGHT / rowHeight);
  const startIndex = Math.max(0, firstVisible - OVERSCAN);
  const endIndex = Math.min(total, firstVisible + visibleCount + OVERSCAN);
  return { startIndex, endIndex };
}

import { REGIONS, STATUSES, type RecordRow } from "./types";

export const TEAMS = ["Platform", "Billing", "Growth", "Support", "Data"] as const;
const FIRST_NAMES = ["Mina", "Owen", "Lea", "Noah", "Iris", "Hugo", "Ava", "Leo"] as const;
const LAST_NAMES = [
  "Keller",
  "Novak",
  "Rossi",
  "Berg",
  "Costa",
  "Nguyen",
  "Adler",
  "Silva",
] as const;

export const ROW_COUNT = 12_000;

export function createRows(count = ROW_COUNT): RecordRow[] {
  const rows: RecordRow[] = [];

  for (let index = 0; index < count; index += 1) {
    const first = FIRST_NAMES[index % FIRST_NAMES.length];
    const last = LAST_NAMES[(index * 3) % LAST_NAMES.length];
    const month = String((index % 12) + 1).padStart(2, "0");
    const day = String((index % 27) + 1).padStart(2, "0");

    rows.push({
      id: `rec-${String(index + 1).padStart(5, "0")}`,
      name: `${first} ${last}`,
      team: TEAMS[index % TEAMS.length],
      status: STATUSES[index % STATUSES.length],
      region: REGIONS[index % REGIONS.length],
      score: (index * 17) % 100,
      updated: `2026-${month}-${day}`,
    });
  }

  return rows;
}

export const ROWS = createRows();

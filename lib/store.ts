import { create } from "zustand";
import { persist } from "zustand/middleware";
import { ROWS } from "./rows";
import { INITIAL_QUERY, type GridQuery, type RecordRow } from "./types";

export type Theme = "light" | "dark";
export type Density = "comfortable" | "compact";

type DashboardState = {
  draftText: string;
  query: GridQuery;
  theme: Theme;
  density: Density;
  records: RecordRow[];
  setDraftText: (text: string) => void;
  applyQueryPatch: (patch: Partial<GridQuery>) => void;
  setTheme: (theme: Theme) => void;
  setDensity: (density: Density) => void;
  upsertRecord: (row: RecordRow) => void;
};

export const useDashboard = create<DashboardState>()(
  persist(
    (set) => ({
      draftText: "",
      query: INITIAL_QUERY,
      theme: "light",
      density: "comfortable",
      records: ROWS,
      setDraftText: (draftText) => set({ draftText }),
      applyQueryPatch: (patch) => set((state) => ({ query: { ...state.query, ...patch } })),
      setTheme: (theme) => set({ theme }),
      setDensity: (density) => set({ density }),
      upsertRecord: (row) =>
        set((state) => {
          const index = state.records.findIndex((item) => item.id === row.id);
          if (index === -1) return { records: [row, ...state.records] };
          const records = state.records.slice();
          records[index] = row;
          return { records };
        }),
    }),
    {
      name: "scoped-recalc",
      skipHydration: true,
      partialize: (state) => ({ theme: state.theme, density: state.density }),
    },
  ),
);

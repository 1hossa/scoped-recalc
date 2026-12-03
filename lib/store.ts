import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { RecordRow } from "./types";

export type Theme = "light" | "dark";
export type Density = "comfortable" | "compact";

export type SaveState =
  | { phase: "idle" }
  | {
      phase: "pending";
      row: RecordRow;
      prepend: boolean;
      revisionAtStart: number;
      confirmed: boolean;
    }
  | { phase: "error"; name: string; message: string };

type DashboardState = {
  theme: Theme;
  density: Density;
  save: SaveState;
  setTheme: (theme: Theme) => void;
  setDensity: (density: Density) => void;
  beginSave: (pending: { row: RecordRow; prepend: boolean; revisionAtStart: number }) => void;
  confirmSave: (row: RecordRow) => void;
  failSave: (name: string, message: string) => void;
  clearSave: () => void;
};

export const useDashboard = create<DashboardState>()(
  persist(
    (set) => ({
      theme: "light",
      density: "comfortable",
      save: { phase: "idle" },
      setTheme: (theme) => set({ theme }),
      setDensity: (density) => set({ density }),
      beginSave: (pending) => set({ save: { phase: "pending", confirmed: false, ...pending } }),
      confirmSave: (row) =>
        set((state) => {
          if (state.save.phase !== "pending") return state;
          return { save: { ...state.save, row, confirmed: true } };
        }),
      failSave: (name, message) => set({ save: { phase: "error", name, message } }),
      clearSave: () => set({ save: { phase: "idle" } }),
    }),
    {
      name: "scoped-recalc",
      skipHydration: true,
      partialize: (state) => ({ theme: state.theme, density: state.density }),
    },
  ),
);

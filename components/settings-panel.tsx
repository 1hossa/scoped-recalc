"use client";

import { useDashboard, type Density, type Theme } from "@/lib/store";

export function SettingsPanel() {
  const theme = useDashboard((state) => state.theme);
  const density = useDashboard((state) => state.density);
  const setTheme = useDashboard((state) => state.setTheme);
  const setDensity = useDashboard((state) => state.setDensity);

  return (
    <main>
      <header className="page-header">
        <h1>Settings</h1>
        <p>Theme and row density stay in this browser. The filter lives in the address.</p>
      </header>
      <fieldset>
        <legend>Theme</legend>
        {(["light", "dark"] as Theme[]).map((value) => (
          <label key={value}>
            <input
              type="radio"
              name="theme"
              checked={theme === value}
              onChange={() => setTheme(value)}
            />
            {value}
          </label>
        ))}
      </fieldset>
      <fieldset>
        <legend>Row density</legend>
        {(["comfortable", "compact"] as Density[]).map((value) => (
          <label key={value}>
            <input
              type="radio"
              name="density"
              checked={density === value}
              onChange={() => setDensity(value)}
            />
            {value}
          </label>
        ))}
      </fieldset>
    </main>
  );
}

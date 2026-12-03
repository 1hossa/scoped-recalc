"use client";

import { useMemo, useState, useTransition } from "react";

const ROW_COUNT = 12_000;

const ROWS = Array.from({ length: ROW_COUNT }, (_, index) => {
  const kind = index % 17 === 0 ? "priority" : "standard";
  return `row ${index} ${kind}`;
});

function recalculate(query: string) {
  const needle = query.trim().toLowerCase();
  let total = 0;
  const preview: string[] = [];

  for (let index = 0; index < ROWS.length; index += 1) {
    const label = ROWS[index];
    let score = index;
    for (let step = 0; step < 30; step += 1) {
      score =
        (score + label.charCodeAt(step % label.length) * (step + 3)) % 10007;
    }
    const matches =
      needle.length === 0 ||
      label.includes(needle) ||
      String(score).includes(needle);
    if (matches) {
      total += 1;
      if (preview.length < 8) preview.push(`${label} · score ${score}`);
    }
  }

  return { total, preview };
}

type Mode = "immediate" | "responsive";

export function RecalcDemo() {
  const [input, setInput] = useState("");
  const [query, setQuery] = useState("");
  const [mode, setMode] = useState<Mode>("responsive");
  const [isPending, startTransition] = useTransition();
  const result = useMemo(() => recalculate(query), [query]);
  const inputIsAhead = input !== query;

  function onInput(value: string) {
    if (mode === "immediate") {
      setInput(value);
      setQuery(value);
      return;
    }

    setInput(value);
    startTransition(() => {
      setQuery(value);
    });
  }

  function onMode(next: Mode) {
    setMode(next);
    setQuery(input);
  }

  return (
    <main>
      <h1>Scoped recalculation</h1>
      <p className="lede">
        Type a filter. Each change scores {ROW_COUNT.toLocaleString()} rows.
        Responsive mode keeps the field current while that work runs.
      </p>

      <fieldset>
        <legend>When the total updates</legend>
        <label>
          <input
            type="radio"
            name="mode"
            checked={mode === "immediate"}
            onChange={() => onMode("immediate")}
          />
          Immediate. The field waits for the total.
        </label>
        <label>
          <input
            type="radio"
            name="mode"
            checked={mode === "responsive"}
            onChange={() => onMode("responsive")}
          />
          Responsive. The field stays current.
        </label>
      </fieldset>

      <label className="query" htmlFor="filter">
        Filter
      </label>
      <input
        id="filter"
        value={input}
        onChange={(event) => onInput(event.target.value)}
        placeholder="Try priority or a number"
        autoComplete="off"
      />

      <section aria-busy={isPending || inputIsAhead} className="results">
        <p>
          Input <strong>{input || "empty"}</strong>
        </p>
        <p>
          Results for <strong>{query || "empty"}</strong>
          {inputIsAhead ? " · catching up" : ""}
        </p>
        <p>
          Matched total <strong>{result.total.toLocaleString()}</strong>
        </p>
        <ul>
          {result.preview.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
      </section>
    </main>
  );
}

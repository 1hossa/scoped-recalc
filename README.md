# scoped-recalc

Analytics dashboard over 12,000 account records. Overview charts, a windowed table, a validated record form, and settings that remember theme and density.

## Problem

A dashboard that recomputes on every keystroke stalls the search field once the query or the chart work grows. This app keeps the field on the urgent update and moves filter, sort, and chart inputs onto a transition.

## Architecture

```mermaid
flowchart LR
  filters[Filter controls] --> draft[Urgent draft text]
  filters --> transition[startTransition]
  transition --> store[Zustand query]
  store --> queryLib[lib/query.ts]
  queryLib --> table[Windowed table]
  queryLib --> aggregate[lib/aggregate.ts]
  aggregate --> charts[Recharts, lazy]
  form[React Hook Form + Zod] --> store
  settings[Theme and density] --> persist[localStorage via Zustand]
```

`lib/query.ts` filters and sorts. `lib/aggregate.ts` turns that result into chart rows. `lib/store.ts` holds the query, the record list, and the preferences. Only theme and density are persisted. The 12,000 records stay in memory so a refresh does not write them to disk.

Zustand is enough because the state is a few fields and a list, shared by the overview and the table. Redux would add actions and a provider for no extra constraint. Jotai would split the same fields into atoms without making the transition boundary clearer.

Routes:

- `/` overview, charts, sync retry, and a render-error preview
- `/records` the table
- `/records/new` and `/records/[id]/edit` the form
- `/settings` theme and density

The chart module is loaded with `next/dynamic`, so Recharts is not in the first JavaScript for the table or settings. A class error boundary catches the preview panel. The sync panel is a failed promise with a retry button, because error boundaries do not catch event-handler failures.

`AGENTS.md` is the working agreement. `.cursor/rules/conventions.mdc` is the short rule Cursor loads. `skills/grid/SKILL.md` is the procedure for changing the grid.

## Performance

The search input writes `draftText` immediately. `applyQueryPatch` runs inside `startTransition`, and the table and charts memoize `applyQuery` on the committed query. The table paints a fixed-height window plus overscan instead of 12,000 nodes. Header and body are separate tables so the header stays put.

## Lighthouse

Measured on 3 December 2026 with headless Lighthouse against `next start` on the overview route. Mobile defaults. These are the scores from that run, not a target.

| Metric         | Score |
| -------------- | ----- |
| Performance    | 62    |
| Accessibility  | 100   |
| Best practices | 96    |
| SEO            | 100   |

## Scripts

```bash
npm run dev
npm run format:check
npm run lint
npm run typecheck
npm test
```

GitHub Actions runs the four checks on push and on pull requests. This repo is not deployed from CI.

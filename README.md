# scoped-recalc

A records dashboard over 12,000 accounts. The search field updates on the keystroke. The filter, the sort, and the chart totals are a server query, and the query is the address.

## Problem

A dashboard that filters a large list on every keystroke has two costs. One is the scan. The other is painting the new result, and shipping the whole list to the browser in the first place. Putting both on the keystroke makes the field wait. This app keeps the field on the urgent update. The committed query is the URL. The scan runs in the server process, and the table paints a window of that result.

## Architecture

```mermaid
flowchart LR
  field[Search field] --> draft[Urgent draft]
  field --> transition[startTransition]
  transition --> url[URL query]
  url --> server[Server catalog]
  server --> cache[Sorted match, cached per query]
  cache --> window[Row window]
  cache --> totals[Chart totals]
  window --> table[Windowed table]
  totals --> charts[Recharts, lazy]
  form[React Hook Form + Zod] --> write[PUT or POST]
  write --> rule[Version and paused-score rule]
  rule --> table
```

`lib/rows.ts` can build the 12,000 records. Only the server catalog imports it. The catalog lives on `globalThis` for the life of the Node process, so an edit survives the next request and disappears when the process restarts. `lib/query.ts` filters and sorts. `lib/page-query.ts` slices a window and aggregates the full match, not the slice. Scroll requests reuse the sorted match for that query instead of sorting again.

The client never imports the catalog. A production client bundle does not contain the generated names.

Routes:

- `/` overview. Charts use the same query as the table. Recharts loads only here.
- `/records` the windowed table.
- `/records/new` and `/records/[id]/edit` the form.
- `/settings` theme and density.

`focus` on a records URL opens the window on that row. It is not part of the filter.

`AGENTS.md` is the working agreement. `.cursor/rules/conventions.mdc` is the short rule Cursor loads. `skills/grid/SKILL.md` is the procedure for changing the grid.

## State

The address is the source of truth for the query: `q`, `status`, `region`, `sort`, and `dir`. Defaults are omitted. Overview and Records keep that query when you move between them, so a filtered view is a link.

Zustand holds what should not be in the address: theme, row density, and the save that is in flight. Theme and density are the only fields written to `localStorage`. Redux would add actions and a provider for three fields. Jotai would split the same fields into atoms without making the URL boundary clearer.

The search field writes its draft immediately. `router.replace` runs inside `startTransition`, so a fast typist keeps the latest address and an older response cannot replace it. A response is applied only when its id is still the latest request.

## Performance

On the machine that produced this README, 3 December 2026:

| What                                         | Result          | How to repeat                      |
| -------------------------------------------- | --------------- | ---------------------------------- |
| Filter and sort of all 12,000 rows           | median 0.95 ms  | `npm run bench`                    |
| JSON size of those rows                      | 1,612,601 bytes | same command                       |
| Search field paint, production, query `mina` | 3 ms            | the summary line under the filters |
| Results caught up with that keystroke        | 248 ms          | the same line, `results`           |

The scan is cheap. The 1.6 MB payload and a full table render are not. The field does not wait for the round trip. The summary line is the contract: `input` is the time from the keystroke to the next paint of the draft, and `results` is the time until the server render for that query lands. The numbers move with the machine and the query.

The table keeps a fixed-height window plus overscan. Header and body are separate tables with the same column widths. Arrow keys move between the sort buttons.

## Writes

The form validates with Zod before the request. The server validates the same schema. A row has a version. A write with an old version is discarded. A paused account cannot hold a score above 90. Either rejection leaves the stored row unchanged.

The table paints the edited values immediately, then the route waits 450 ms so that paint is visible. On success the server row replaces it. On rejection the optimistic row is removed and the page says the edit was discarded. Render errors still fall through to `app/error.tsx`. A rejected write is not one of them: the route returns 422 or 409, and the client rolls the row back.

## Lighthouse

Measured on 3 December 2026 with headless Lighthouse against `next start` on the overview route. Mobile defaults. These are the scores from that run, not a target.

| Metric         | Score |
| -------------- | ----- |
| Performance    | 87    |
| Accessibility  | 100   |
| Best practices | 96    |
| SEO            | 100   |

## Scripts

```bash
npm run dev
npm run bench
npm run format:check
npm run lint
npm run typecheck
npm test
```

GitHub Actions runs format, lint, types, and Vitest on push and on pull requests. This repo is not deployed from CI.

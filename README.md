# scoped-recalc

Account records grid: 12,000 rows, text search, status and region filters, column sorting, and a windowed table. Built with the Next.js App Router and TypeScript.

## Problem

A grid that filters on every keystroke feels broken when the work shares the render with the input. The field drops characters, then the rows arrive late. This demo keeps the field on the urgent update and moves the query onto a transition.

## Architecture

`lib/rows.ts` builds a deterministic set of records. `lib/query.ts` is the only place that filters and sorts. `app/grid.tsx` owns the field state and calls `startTransition` before it commits the query. `app/page.tsx` stays a server component and renders the client grid.

The window draws a fixed-height slice plus overscan. Header and body are separate tables with the same column widths, so the header stays put while the body scrolls. A virtualizer library is unnecessary while every row is one line.

Vitest covers filter, sort, tie-breaks, and the 12,000-row generator. Those rules are pure, so the tests do not need a browser. Playwright is the right tool for a later click-through, not for this logic.

Agent instructions sit next to the code on purpose. `AGENTS.md` is the working agreement. `.cursor/rules/conventions.mdc` is the short rule a Cursor session loads. `skills/grid/SKILL.md` is the procedure for changing the grid. A person and an agent then follow the same path: change `lib/query.ts`, add a test, then touch the component.

## Performance

Search text is React state that updates on the keystroke. Filter, selects, and sort go through `startTransition`, and the visible rows are a `useMemo` of `applyQuery`. The DOM stays near the viewport height instead of 12,000 nodes. The in-memory query is cheap at this size. The transition is the seam for when the query gets heavier.

## Lighthouse

Not measured yet. Run a mobile Lighthouse pass against a production build, then fill the table. Do not estimate the scores.

| Metric         | Score |
| -------------- | ----- |
| Performance    | —     |
| Accessibility  | —     |
| Best practices | —     |
| SEO            | —     |

## Scripts

```bash
npm run dev
npm run format:check
npm run lint
npm run typecheck
npm test
```

GitHub Actions runs the four checks on push and on pull requests. This repo is not deployed.

# Agent contract

This repository is a small records dashboard. An agent changes it the same way a reviewer would.

## Coding standards

- TypeScript is strict. Do not silence errors with `any`.
- Filter and sort rules live in `lib/query.ts`. Chart totals live in `lib/aggregate.ts`. The components render those results.
- Shared UI state lives in `lib/store.ts`. The search field updates `draftText` immediately. Filter, select, and sort updates go through `applyQueryPatch` inside `startTransition`.
- Persist only theme and density. Do not persist the 12,000 records.
- Format with Prettier. ESLint is the Next.js flat config plus Prettier.

## Component patterns

- Pages under `app/` stay server components when they can. Interactive UI goes in `components/`.
- A new column is a `SortKey`, a header, a cell, a sort test, and a width rule.
- The grid window is fixed-height. Do not map all rows into the DOM.
- New record fields go through `lib/schema.ts` and `components/record-form.tsx` together.
- Recharts stays in `components/charts.tsx` and is loaded with `next/dynamic`.

## Testing rules

- Filter, sort, aggregation, the Zod schema, and the sync retry are Vitest tests under `lib/`.
- Do not assert on chart pixels or on scroll math unless that math is the bug.

## PR checklist

- `npm run format:check`, `npm run lint`, `npm run typecheck`, and `npm test` pass.
- The README still matches the data flow if it changed.
- Lighthouse numbers stay blank until someone measures a production build.
- Do not add a Vercel deploy in this pass.

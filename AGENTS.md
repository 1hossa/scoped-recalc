# Agent contract

This repository is a records dashboard. An agent changes it the same way a reviewer would.

## Coding standards

- TypeScript is strict. Do not silence errors with `any`.
- Filter and sort rules live in `lib/query.ts`. Windows and totals live in `lib/page-query.ts`. The 12,000 records are created in `lib/rows.ts` and owned by `lib/dataset.ts`, which is server-only.
- The URL is the committed query. The search field keeps a draft and calls the commit inside `startTransition`.
- Zustand stores theme, density, and the in-flight save. Persist only theme and density.
- A write goes through `lib/mutate.ts`. The paused-score rule and the version check stay there, with a Vitest case.
- Format with Prettier. ESLint is the Next.js flat config plus Prettier.

## Component patterns

- Pages under `app/` read the catalog on the server. Interactive UI goes in `components/`.
- Do not import `lib/dataset.ts` or `lib/rows.ts` from a client component.
- A new column is a `SortKey`, a header, a cell, a sort test, and a width in both column groups.
- The grid paints a fixed-height window. Do not map the match into the DOM.
- New record fields go through `lib/schema.ts` and `components/record-form.tsx` together.
- Recharts stays in `components/charts.tsx` and is loaded with `next/dynamic`.

## Testing rules

- Query parsing, paging, the version and paused-score rules, and the optimistic overlay are Vitest tests under `lib/`.
- `npm run bench` prints the scan cost. Do not assert a millisecond target.
- Do not assert on chart pixels.

## PR checklist

- `npm run format:check`, `npm run lint`, `npm run typecheck`, and `npm test` pass.
- The README still matches the data flow if it changed.
- Lighthouse numbers are replaced only after a production measurement. Do not invent them.
- Do not add a Vercel deploy.

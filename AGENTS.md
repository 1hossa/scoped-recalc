# Agent contract

This repository is a small product grid, not a scratch pad. An agent changes it the same way a reviewer would.

## Coding standards

- TypeScript is strict. Do not silence errors with `any` or a blanket `ts-expect-error`.
- Filter and sort rules live in `lib/query.ts`. The grid renders the result. It does not reimplement the rules.
- Row data is deterministic and created in `lib/rows.ts`. Tests and the page share that generator.
- Keep the search field on urgent state. Put filter, select, and sort updates inside `startTransition`.
- Format with Prettier before finishing. ESLint uses the Next.js flat config plus Prettier, so formatting and lint are separate checks.

## Component patterns

- `app/page.tsx` stays a server component. Interactive UI goes in a client component under `app/`.
- Columns, statuses, and regions come from the lists in `lib/types.ts`. A new column is a `SortKey`, a header, a cell, and a sort test.
- The grid window is fixed-height. Do not map all 12,000 rows into the DOM.
- Empty results are a row in the table, not a second screen.

## Testing rules

- Behavior of filter, sort, and the sort toggle is tested in `lib/query.test.ts` with Vitest.
- A UI change that does not change those rules does not need a new test. A change that does needs one.
- Do not assert on pixels or on the virtual window's scroll math unless that math is the bug.

## PR checklist

- `npm run format:check`, `npm run lint`, `npm run typecheck`, and `npm test` pass.
- The README still matches the architecture if the data flow changed.
- Lighthouse numbers stay blank until someone measures a production build. Do not invent a score.
- Do not add a deploy workflow in this pass.

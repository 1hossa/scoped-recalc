---
name: grid
description: Change dashboard filters, the records grid, or charts without breaking the transition boundary.
---

# Grid changes

1. Read `lib/store.ts`, `lib/query.ts`, and `lib/aggregate.ts` before editing a component.
2. Put a new filter or sort rule in `lib/query.ts` and a Vitest case in `lib/query.test.ts`.
3. If the overview numbers change, update `lib/aggregate.ts` and its test.
4. Keep keystrokes on `setDraftText`. Call `applyQueryPatch` inside `startTransition`.
5. If the column set changes, update the width rules in `app/globals.css` so the header and body stay aligned.
6. Run `npm test` and `npm run typecheck`.

---
name: grid
description: Change the records grid, its filters, or its sort without breaking the transition boundary.
---

# Grid changes

1. Read `lib/types.ts` and `lib/query.ts` before editing `app/grid.tsx`.
2. Put a new filter or sort rule in `lib/query.ts`.
3. Add a Vitest case in `lib/query.test.ts` that fails on the old behavior.
4. Render the new field in `app/grid.tsx`. Keep keystrokes on urgent state and the query update inside `startTransition`.
5. If the column set changes, update the width rules in `app/globals.css` so the header table and the body table stay aligned.
6. Run `npm test` and `npm run typecheck`.

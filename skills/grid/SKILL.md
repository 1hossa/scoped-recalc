---
name: grid
description: Change dashboard filters, the records grid, or charts without pulling the catalog into the client.
---

# Grid changes

1. Read `lib/url-query.ts`, `lib/page-query.ts`, and `lib/dataset.ts` before editing a component.
2. Put a new filter or sort rule in `lib/query.ts` and a Vitest case in `lib/query.test.ts`.
3. If the window or the totals change, update `lib/page-query.ts` and its test.
4. Keep keystrokes on the draft. Commit the URL inside `startTransition`.
5. If the column set changes, update both column groups so the header and body stay aligned.
6. Run `npm test` and `npm run typecheck`.

# scoped-recalc

Next.js App Router demo. A filter scores 12,000 rows on each change.

**Immediate** runs that work on the same update as the keystroke, so the field waits.

**Responsive** puts the same work in `startTransition`. The field stays current. The total and the preview catch up when the result is ready.

Lighthouse numbers are not in this commit. They will be added after the next measurement.

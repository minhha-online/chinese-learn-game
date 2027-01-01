# E06B handoff: what each mode may show

E06B, Claude, 2027-01-01. Delivered with the commit that adds this file. [Brief](../../learning-efficiency.md#e06).

**A matrix and a checker. Nothing here is in the game.**

## Files

| File | What it does |
|---|---|
| [matrix.json](../../../tools/efficiency/e06b/matrix.json) | 54 cases: nine situations, three modes, Vietnamese and English |
| [check.ts](../../../src/efficiency/e06b/check.ts), [check.mjs](../../../tools/efficiency/e06b/check.mjs) | Every combination is there, no answer shown, automatic unchanged, language changes nothing |
| [check.test.ts](../../../tests/unit/efficiency/e06b/check.test.ts) | |

Run: `npm ci && node tools/efficiency/e06b/check.mjs`. It prints `OK: 54 cases`.

## Note

The same session wrote E06A and this matrix, so it is a second statement of the rules, not an outside review.

## Checks

On 2027-01-01: `node tools/efficiency/e06b/check.mjs` OK; its unit tests pass.

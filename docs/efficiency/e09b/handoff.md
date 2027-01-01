# E09B handoff: rematch rosters

E09B, Claude, 2027-01-01. Delivered with the commit that adds this file. [Brief](../../learning-efficiency.md#e09).

**Rosters and a checker. Nothing here is in the game.**

## Files

| File | What it does |
|---|---|
| [rosters.json](../../../tools/efficiency/e09b/rosters.json), [kinds.json](../../../tools/efficiency/e09b/kinds.json) | Six rosters: first visit, strong reading and weak writing, no sound, one word, all mastered, repeated misses |
| [check.ts](../../../src/efficiency/e09b/check.ts), [check.mjs](../../../tools/efficiency/e09b/check.mjs) | Known words, enough wrong choices, feasible round counts |
| [check.test.ts](../../../tests/unit/efficiency/e09b/check.test.ts) | |

Run: `npm ci && node tools/efficiency/e09b/check.mjs`. It prints `OK: 6 rosters`.

## Note

The kinds table is a copy of what the rosters need to state; the game's `askable()` stays the judge of what is legal. The same session wrote E09A, so this is not an outside review.

## Checks

On 2027-01-01: `node tools/efficiency/e09b/check.mjs` OK; its unit tests pass.

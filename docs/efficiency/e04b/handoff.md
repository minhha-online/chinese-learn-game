# E04B handoff: two Night Market talks

E04B, Claude, 2027-01-01. Delivered with the commit that adds this file. [Brief](../../learning-efficiency.md#e04).

**Talk data and a checker. Nothing here is in the game.**

## Files

| File | What it does |
|---|---|
| [talks.json](../../../tools/efficiency/e04b/talks.json) | `night-meal`: eight coins buy a bun at seven, or an egg bargained from nine to eight. `night-stall`: the player is the seller |
| [check.ts](../../../src/efficiency/e04b/check.ts), [check.mjs](../../../tools/efficiency/e04b/check.mjs) | Checks ends, loops, unreachable places, affordability, recordings and words; lists every path |
| [check.test.ts](../../../tests/unit/efficiency/e04b/check.test.ts) | |

Run: `npm ci && node tools/efficiency/e04b/check.mjs`. It prints every path, then `OK: 2 talks`.

## Lines

Recorded lines keep their key from `data/stages/market_lines.json` in `voice` (多少钱？, 太贵了！八块。, the prices and the two "I buy" lines). The others say `new: true`: they have no recording yet, and their words are all in the HSK 1-4 lists.

## For review

All new lines and their Vietnamese are drafts for a Chinese and a Vietnamese reader. `ask_eight` and `haggle` are two ways to the same bargain, so neither is marked down.

## Checks

On 2027-01-01: `node tools/efficiency/e04b/check.mjs` OK; its unit tests pass.

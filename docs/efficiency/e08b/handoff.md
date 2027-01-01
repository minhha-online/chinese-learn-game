# E08B handoff: two little books

E08B, Claude, 2027-01-01. Delivered with the commit that adds this file. [Brief](../../learning-efficiency.md#e08).

**Page data, six drawings and a checker. Nothing here is in the game.**

## Files

| File | What it does |
|---|---|
| [books.json](../../../tools/efficiency/e08b/books.json) | Three pages for Stage 1 (opening with 人很小，天很大。) and three for Stage 4 |
| [art](../../../tools/efficiency/e08b/art/) | Six original sketches with no writing in them |
| [check.ts](../../../src/efficiency/e08b/check.ts), [check.mjs](../../../tools/efficiency/e08b/check.mjs) | Order, word ids, lines and recordings, word boundaries, spoilers |
| [check.test.ts](../../../tests/unit/efficiency/e08b/check.test.ts) | |

Run: `npm ci && node tools/efficiency/e08b/check.mjs`. It prints `OK: 2 books, 6 pages`.

## For review

山很高。 and 我看天。 are new lines (`new: true`, no recording) and need a Chinese and Vietnamese reader. The other four reuse recorded lines. The drawings are plain sketches.

## For I02

E08B's page has more fields than E08A needs; each word also needs `py` and `meaning`, which I02 fills from the word lists by id.

## Checks

On 2027-01-01: `node tools/efficiency/e08b/check.mjs` OK; its unit tests pass.

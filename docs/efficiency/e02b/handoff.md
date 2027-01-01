# E02B handoff: six component puzzles

E02B, Claude, 2027-01-01. Delivered with the commit that adds this file. [Brief](../../learning-efficiency.md#e02).

**Puzzle data and a checker. Nothing here is in the game.**

## Files

| File | What it does |
|---|---|
| [puzzles.json](../../../tools/efficiency/e02b/puzzles.json) | 留 and 男 (top and bottom), 国 and 回 (inside and outside), 林 and 朋 (left and right, equal parts may trade places) |
| [check.ts](../../../src/efficiency/e02b/check.ts), [check.mjs](../../../tools/efficiency/e02b/check.mjs) | Checks strokes, overlaps, coverage, solutions, swaps and labels |
| [check.test.ts](../../../tests/unit/efficiency/e02b/check.test.ts) | The six pass, and seven broken ones are caught |

Run: `npm ci && node tools/efficiency/e02b/check.mjs`. It prints `OK: 6 puzzles`.

## Sources and claims

- Stroke numbers are from `hanzi-writer-data` (the game's stroke source), counted from 0. Each puzzle names a word of the game's lists.
- Every explanation is labelled a **visual mnemonic**: a picture to remember the shape by. None says where a character comes from, what a part means as a radical, or how it sounds.

## For review

The Vietnamese and English of the slot names and mnemonics are drafts. A Vietnamese reader should check the six lines.

## Checks

On 2027-01-01: `node tools/efficiency/e02b/check.mjs` OK; its 9 unit tests pass.

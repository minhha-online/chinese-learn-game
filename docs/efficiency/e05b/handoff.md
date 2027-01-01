# E05B handoff: three new places for each of four words

E05B, Claude, 2027-01-01. Delivered with the commit that adds this file. [Brief](../../learning-efficiency.md#e05).

**Sentences and a checker. Nothing here is in the game.**

## Files

| File | What it does |
|---|---|
| [contexts.json](../../../tools/efficiency/e05b/contexts.json) | 12 sentences with a gap: 买, 喝, 看, 坐 |
| [near-duplicate.json](../../../tools/efficiency/e05b/near-duplicate.json) | A changed noun in the same sentence: the checker must refuse it |
| [check.ts](../../../src/efficiency/e05b/check.ts), [check.mjs](../../../tools/efficiency/e05b/check.mjs) | Checks gaps, leaks, repeated scenes and patterns, near-duplicates, wrong answers and required words |
| [check.test.ts](../../../tests/unit/efficiency/e05b/check.test.ts) | |

Run: `npm ci && node tools/efficiency/e05b/check.mjs`. It prints `OK: 12 sentences for 4 words`.

## For review

The sentences, both translations and the explanations are written here and are drafts. **That each wrong answer makes no sense in its sentence is a judgement a reader should confirm**; the checker cannot know it. All words are from the HSK 1-4 lists (read only). Some sentences need a word of a later level than their target: the picker shows those only once the player knows it (`requires`).

## Checks

On 2027-01-01: `node tools/efficiency/e05b/check.mjs` OK; its unit tests pass.

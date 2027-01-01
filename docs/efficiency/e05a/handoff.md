# E05A handoff: pick a fresh sentence for a due word

E05A, Claude, 2027-01-01. Delivered with the commit that adds this file. [Brief](../../learning-efficiency.md#e05).

**A module on its own. Nothing here is in the game.**

## Files

| File | What it does |
|---|---|
| [pick.ts](../../../src/efficiency/e05a/pick.ts), [settings.json](../../../src/efficiency/e05a/settings.json) | `pickContext(input)`; it remembers the last 5 contexts it is given |
| [cases.json](../../../tools/efficiency/e05a/cases.json), [run.mjs](../../../tools/efficiency/e05a/run.mjs) | An example |
| [pick.test.ts](../../../tests/unit/efficiency/e05a/pick.test.ts) | |

Run: `npm ci && node tools/efficiency/e05a/run.mjs`.

## Input and output

In: `{wordId, pinyin, skill, variants, knownIds, recentContextIds, capabilities: {sound, writing}, seed}`. A variant is `{variantId, contextId, wordId, pinyin, skill, scene, pattern, requires, needs?}`.

Out: `{variantId, contextId, reason}` with reason `new-setting`, `new-pattern`, `longest-ago` or `only-one`, or `{variantId: null, contextId: null, reason: 'default'}`: keep the host's question.

## Rules

- Only the exact reading and skill, only words the player knows, only media the device has.
- A context not seen this session beats a seen one; then a new scene, then a new sentence pattern; ties by the seed.
- It chooses content, never the word or the day. It adds no review and writes nothing.

## Checks

On 2027-01-01: the example and its unit tests pass. E05B's twelve sentences are tried with it at I01.

## Left

The E05 pair of I01 connects it. The host maps E05B's `id` to both `variantId` and `contextId`.

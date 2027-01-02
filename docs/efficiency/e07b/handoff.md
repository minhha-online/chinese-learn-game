# E07B handoff: two clue chains

E07B, Claude, 2027-01-01. Delivered with the commit that adds this file. [Brief](../../learning-efficiency.md#e07).

**Integration update.** [I03](../i03/handoff.md) now uses both chains in the village lantern. The checker remains a development tool. [P3](../../word-review-plan.md#p3-beginner-exploration-and-larger-maps) covers walking to the landmarks.

## Files

| File | What it does |
|---|---|
| [quests.json](../../../tools/efficiency/e07b/quests.json) | Well and tea stall; bench and old tree. Two clues each, hints, a way without walking, an ending |
| [check.ts](../../../src/efficiency/e07b/check.ts), [check.mjs](../../../tools/efficiency/e07b/check.mjs) | Walks a small map with locked paths and missing places |
| [check.test.ts](../../../tests/unit/efficiency/e07b/check.test.ts) | |

Run: `npm ci && node tools/efficiency/e07b/check.mjs`. It prints `OK: 2 chains`.

## Notes

- [I03](../../../src/efficiency/i03/data.ts) checks paths on the authored graph and displays place buttons. Reaching a physical prop still needs a scene check.
- I03 maps saved word IDs to the characters in `needsWords`. The graph requires Stage 1 for both paths, then Stage 4 for the tea stall or Stage 3 for the old tree. Each chain also needs all its clue words.
- The clues and Vietnamese still need a reader.

## Checks

On 2027-01-01: `node tools/efficiency/e07b/check.mjs` OK; its unit tests pass.

# E07B handoff: two clue chains

E07B, Claude, 2027-01-01. Delivered with the commit that adds this file. [Brief](../../learning-efficiency.md#e07).

**Clue data and a checker. Nothing here is in the game.**

## Files

| File | What it does |
|---|---|
| [quests.json](../../../tools/efficiency/e07b/quests.json) | Well and tea stall; bench and old tree. Two clues each, hints, a way without walking, an ending |
| [check.ts](../../../src/efficiency/e07b/check.ts), [check.mjs](../../../tools/efficiency/e07b/check.mjs) | Walks a small map with locked paths and missing places |
| [check.test.ts](../../../tests/unit/efficiency/e07b/check.test.ts) | |

Run: `npm ci && node tools/efficiency/e07b/check.mjs`. It prints `OK: 2 chains`.

## Notes

- The place names are made up ids. I03 maps them to real places and checks what stands there.
- `needsWords` holds characters here; I03 turns them into word ids.
- The clues and Vietnamese are drafts for a reader. The stage numbers that open each chain are a proposal.

## Checks

On 2027-01-01: `node tools/efficiency/e07b/check.mjs` OK; its unit tests pass.

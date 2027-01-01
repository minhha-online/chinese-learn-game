# E03B handoff: twelve Hán Việt examples

E03B, Claude, 2027-01-01. Delivered with the commit that adds this file. [Brief](../../learning-efficiency.md#e03).

**Example data and a checker. Nothing here is in the game.**

## Files

| File | What it does |
|---|---|
| [examples.json](../../../tools/efficiency/e03b/examples.json) | 12 words: 7 where the reading is the meaning, 1 near (紧张), 4 that mislead (博士, 方便, 大家, 小心) |
| [negative.json](../../../tools/efficiency/e03b/negative.json) | 困难 (no Hán Việt in the game) and 长 (read two ways): neither may be asked |
| [check.ts](../../../src/efficiency/e03b/check.ts), [check.mjs](../../../tools/efficiency/e03b/check.mjs) | Checks ids, pinyin and meanings against the word lists, readings against `data/han_viet.json`, Vietnamese letters, duplicate options and one right answer |
| [check.test.ts](../../../tests/unit/efficiency/e03b/check.test.ts) | |

Run: `npm ci && node tools/efficiency/e03b/check.mjs`. It prints `OK: 12 examples`.

## Sources

Pinyin and everyday meanings are from `assets/data/chinese/` (read only). Hán Việt readings are from `data/han_viet.json`. The wrong options and the notes are written here.

## For Vietnamese review

- All twelve notes and wrong options are drafts.
- 博士: the game reads it "bác sĩ" and the word list says "tiến sĩ". Please confirm the note.
- 紧张: "khẩn trương" is also a meaning in the word list, so it is marked near, not misleading.

## Checks

On 2027-01-01: `node tools/efficiency/e03b/check.mjs` OK; its unit tests pass.

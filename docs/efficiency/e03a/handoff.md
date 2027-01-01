# E03A handoff: guess the Hán Việt reading, then compare meanings

E03A, Claude, 2027-01-01. Delivered with the commit that adds this file. [Brief](../../learning-efficiency.md#e03).

**A module on its own. Nothing here is in the game.**

## Files

| File | What it does |
|---|---|
| [hanviet.ts](../../../src/efficiency/e03a/hanviet.ts) | The steps: guess, reveal, meaning check, done. Saves nothing |
| [view.ts](../../../src/efficiency/e03a/view.ts), [hanviet.css](../../../src/efficiency/e03a/hanviet.css) | The screen, buttons only |
| [tools/efficiency/e03a](../../../tools/efficiency/e03a/) | Preview page with two words |
| [unit](../../../tests/unit/efficiency/e03a/hanviet.test.ts) and [browser](../../../tests/integration/efficiency_e03a.spec.ts) tests | |

Run: `npx vite --host 127.0.0.1`, then open `/tools/efficiency/e03a/index.html`.

## Input and output

In: an item `{wordId, hanzi, pinyin, hanViet, meaning: {vi, en}, relation, choices: {match, meaning}}`, as in the preview's `items.json` (E03B's packs have this shape). `showHanViet(root, item, {locale, done})`.

Out: `{step, selectedId, feedback, assisted, locale}`.

## Rules

- Nothing is made up: a word with no `hanViet` is not shown. `available(item, readings)` also says no when the characters are read two ways.
- A guess, right or wrong, leads to the reveal. "Not sure" and a wrong meaning mark the run as helped.
- English shows the readings with no Vietnamese test.
- A match earns no credit for pronunciation or recall. The caller writes nothing to the learning history for it.
- Skip ends it at once, and the word's ordinary review stays.

## Checks

On 2027-01-01: its unit tests and 2 browser tests pass (a 360×640 phone in Vietnamese, and English). The twelve E03B examples are tried with it at I02.

## Left

The Vietnamese of the screen's lines needs a Vietnamese reader. I02 connects it.

# E06A handoff: how much help a line shows

E06A, Claude, 2027-01-01. Delivered with the commit that adds this file. [Brief](../../learning-efficiency.md#e06).

**A module on its own. Nothing here is in the game.**

## Files

| File | What it does |
|---|---|
| [help.ts](../../../src/efficiency/e06a/help.ts) | `help(input)`: automatic, Chinese with pinyin, Chinese only |
| [view.ts](../../../src/efficiency/e06a/view.ts), [help.css](../../../src/efficiency/e06a/help.css) | A line with its help, a reveal button and one button back to automatic (in both languages) |
| [tools/efficiency/e06a](../../../tools/efficiency/e06a/) | Preview page |
| [unit](../../../tests/unit/efficiency/e06a/help.test.ts) and [browser](../../../tests/integration/efficiency_e06a.spec.ts) tests | |

Run: `npx vite --host 127.0.0.1`, then open `/tools/efficiency/e06a/index.html`.

## Input and output

In: `{mode, baseHelp: {pinyin, meaning}, lineType, testRestrictions: {noPinyin?, noMeaning?}, revealed, locale}`. Line types: `teach`, `talk`, `question`, `muted`, `system`.

Out: `{showPinyin, showMeaning, canReveal, assisted}`.

## Rules

- Automatic is the host's `baseHelp`, cut by the restrictions.
- A restriction always wins. A hidden part is not put in the page, so it is in no label.
- First teaching, a lost-sound line and system lines keep the host's help in every mode.
- A reveal that shows something marks the line `assisted`. It does not carry to another line or another player. Another player starts in automatic.
- The choice lives in memory only.

## Checks

On 2027-01-01: its unit tests and 2 browser tests pass. All 54 E06B cases give the expected result (run once by hand; I04 keeps that as its adapter test).

## Left

I04 connects it. The host says which line type each line is.

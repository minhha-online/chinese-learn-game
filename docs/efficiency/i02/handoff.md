# I02 handoff: three activities inside My Words

I02, Claude, 2027-01-01. Baseline: the E02, E03 and E08 commits on `main`. [Brief](../../learning-efficiency.md#i02).

**Connected to the game, switched off.** No player meets them until the person says so.

## Try it

Add `?build=on&hanviet=on&read=on` to the game's address (one of them is enough for its own activity), then open My Words.

| Activity | Where | Which words or chapters |
|---|---|---|
| Build a character from its parts (E02) | A word's page | 男, 国, 朋友 words, 回, 留, 树林 (the six E02B puzzles) |
| Guess the Hán Việt reading (E03) | A word's page, Vietnamese only | The twelve E03B words |
| Read a finished chapter (E08) | Journey, beside a finished stage | Stages 1 and 4 |

A word shows an activity only once the player has met it, and a puzzle only when its strokes are loaded.

## Files

| Own | Shared, edited |
|---|---|
| `src/efficiency/i02/` (switches, data, host), its unit and browser tests | `src/book/book.ts` (buttons on a word; the journey's head takes a Back button), `src/book/journey.ts` (the Read button), `src/audio.ts` (`hush` is now public) |

## Checks

On 2027-01-01: every E02B puzzle, E03B example and E08B book is read by its module in the unit tests; 4 browser tests pass (desktop and a 360×640 phone), with the save compared before and after. A run on 2027-01-01 of the book, journey, square, market, boss, story, old-save, upgrade X and all I tests: 523 passed (3 account tests once the account version was built).

## Safe fallback

Set all three in `src/efficiency/i02/settings.json` to `false` (they are): the book looks and behaves as before.

## Left

- A Vietnamese reader for the examples, mnemonics and pages (see the E02B, E03B and E08B handoffs).
- Not checked on a real phone, and the chapter's sound not listened to.
- X04 also works on these screens; it should know of the two edits.

# I04 handoff: Chinese only, and quick travel

I04, Claude, 2027-01-01. Baseline: the E06 and E10 commits on `main`. [Brief](../../learning-efficiency.md#i04).

**In the game for everyone** since 2027-01-01 (the person: "open all"). `?name=off` in the address turns one off for a visit.

## Try it

The switches are `help` and `speed`. Both controls start at the game's own behaviour, and the choice lasts while the page is open.

| Control | Where | What it does |
|---|---|---|
| Help (E06) | A small button on the top edge of the text panel, with the way back beside it once used | Usual help, Chinese and pinyin, Chinese only. One press goes back to usual |
| Quick travel (E10) | A small button in the same place at rest in the village | A walk to a place already walked to is over at once. The wait before a written word's card is shortened after the first |

## Rules kept

- An answer, a word shown for the first time, a lost-sound line and a film line look as they always did.
- Help asked for while a mode hides it counts that answer as helped, not as unaided.
- No clock is changed, no sound is cut and no question, answer window or reward moves. Only a walk at rest and one pause end early.

## What is simpler than the brief

- The game waits for the player after its how-to lines, so there is no repeated line to dismiss (E10's "direction" case).
- Quick travel works at rest in the village only, not inside a stage, where walking to a thing is how it is answered.

## Files

| Own | Shared, edited |
|---|---|
| `src/efficiency/i04/`, its unit and browser tests | `src/play/panel.ts` (`helpFilter`, `addButtons`, `onLook`, and the row on the panel's edge, styled in `src/play/aside.css`), `src/book/book.ts` (one import line), `src/upgrades/integration/x03/friends.ts` (the companion and greeting stand above that row) |

## Checks

On 2027-01-01: the 54 E06B cases and 4 E10B pairs run through their modules in the unit tests; 7 browser tests pass: all four switch combinations, the modes on desktop and a 360×640 phone, and quick travel. A run on 2027-01-01 of the book, journey, square, market, boss, story, old-save, upgrade X and all I tests: 523 passed (3 account tests once the account version was built).

## Safe fallback

Set both to `false` in `src/efficiency/i04/settings.json`.

## Left

- X04 (screens) and X05 (drawing) own the look of the game: nothing in the drawing changes.
- Not checked on a real phone.
- The shortened card wait is checked by a unit test only.

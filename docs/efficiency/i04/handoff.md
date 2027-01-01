# I04 handoff: Chinese only, and quick travel

I04, Claude, 2027-01-01. Baseline: the E06 and E10 commits on `main`. [Brief](../../learning-efficiency.md#i04).

**Connected to the game, switched off.** No player meets them until the person says so.

## Try it

Add `?help=on&speed=on` to the game's address. Both start at the game's own behaviour, and the choice lasts while the page is open.

| Control | Where | What it does |
|---|---|---|
| Help (E06) | Two more buttons under a line of talk | Usual help, Chinese and pinyin, Chinese only. One press goes back to usual |
| Quick travel (E10) | One more button at rest in the village | A walk to a place already walked to is over at once. The wait before a written word's card is shortened after the first |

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
| `src/efficiency/i04/`, its unit and browser tests | `src/play/panel.ts` (three places to plug into: `helpFilter`, `addButtons`, `onLook`; they do nothing when unused), `src/book/book.ts` (one import line) |

## Checks

On 2027-01-01: the 54 E06B cases and 4 E10B pairs run through their modules in the unit tests; 7 browser tests pass: all four switch combinations, the modes on desktop and a 360×640 phone, and quick travel. A run on 2027-01-01 of the book, journey, square, market, boss, story, old-save, upgrade X and all I tests: 523 passed (3 account tests once the account version was built).

## Safe fallback

Both are `false` in `src/efficiency/i04/settings.json`.

## Left

- X04 (screens) and X05 (drawing) own the look of the game: the buttons use the panel's own style and nothing in the drawing changes.
- Not checked on a real phone.
- The shortened card wait is checked by a unit test only.

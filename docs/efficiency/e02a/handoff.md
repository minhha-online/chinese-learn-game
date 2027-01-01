# E02A handoff: put a character together by tapping

E02A, Claude, 2027-01-01. Delivered with the commit that adds this file. [Brief](../../learning-efficiency.md#e02).

**An isolated, tested module. It is not in the game.** It saves nothing and grades no handwriting. Gameplay waits for [I02](../../learning-efficiency.md#i02).

## Files

| File | What it does |
|---|---|
| [puzzle.ts](../../../src/efficiency/e02a/puzzle.ts) | Pick a part, place it, undo, start over, hint. Returns `layout`, `solved`, `assisted` |
| [view.ts](../../../src/efficiency/e02a/view.ts), [puzzle.css](../../../src/efficiency/e02a/puzzle.css) | The page: every part and place is a button, styles inside `.e02` |
| [tools/efficiency/e02a/](../../../tools/efficiency/e02a/index.html) | A preview with 林, 男 and 国 |
| [puzzle.test.ts](../../../tests/unit/efficiency/e02a/puzzle.test.ts), [efficiency_e02a.spec.ts](../../../tests/integration/efficiency_e02a.spec.ts) | The checks |

Try it: `npm ci`, `npx vite --host 127.0.0.1`, then open `/tools/efficiency/e02a/index.html`.

## Input and output

Input is a puzzle (`glyph`, `pieces`, `slots`, `acceptedLayouts`) and the stroke data of the characters its pieces come from (`strokes`, as `HZ` has them). Output is `{ "layout": { "left": "b", "right": "a" }, "solved": true, "assisted": false }`.

- Tap a part, then a place. Tap a filled place with nothing picked to take its part back.
- Tab and Enter do the same. Number keys pick a part, Backspace undoes.
- A hint places one right part and marks the result `assisted`, also after "Start over".
- A missing character or stroke hides the puzzle (`showPuzzle` returns `false`).
- A part is drawn cut to its own size, so its picture does not say where it goes.
- In an enclosure the inner place lies over the middle of the outer one: the outer one is tapped on its rim.

## For I02

Give it the puzzles of [E02B](../e02b/handoff.md) and the game's stroke data. Their `pieces`, `slots` and `acceptedLayouts` fit as they are. The follow-up question (`again`) is data only: this page does not ask it yet.

**Safe fallback:** do not show the puzzle. Nothing depends on it.

## Checks

On 2027-01-01: its 9 unit tests and 3 browser tests pass (taps on a desktop and a 360×640 phone for 林, 男 and 国, then the keyboard and the hint). All six E02B layouts are tried with it at I02.

Not checked: the Vietnamese by a person, a real phone, a screen reader.

# U07 · The growing companion: handoff to X03

Built on its own. The running game does not load it.

![On a phone: the sleeper and the six forms, with the live spirit below](phone.png)

## What there is

`src/upgrades/companion/`: `evolution.ts` (`evolve`, `suppressed`, the thresholds), `art.ts` (one rig of SVG parts, `icon` with a text name), `view.ts` (`mountCompanion`). Preview: `tools/upgrades/companion/`. No sound, and no borrowed art.

| Form | From | Adds |
|---|---|---|
| Asleep | before the first word | a still puddle, nothing to press |
| Ink seed | the first verified word | |
| Small creature | 20 retained words | eyes and feet |
| Companion | 100 | brush tail |
| Guardian | 300 | paper collar |
| Flying guardian | 500 | folding wings |
| Ink spirit | 1,000 | halo |

Accents (`neutral`, `listening`, `reading`, `writing`) only change a colour. Pass `neutral` unless a strength is confirmed or the player chose one.

## What X03 has to do

1. Save the `awards` that `evolve(saved, { encountered, retained })` returns, per learner. Celebrate `fresh` once, after saving. A form is never taken away.
2. `retained` is the count the journal already shows; `encountered` is any verified word.
3. `mountCompanion(parent, { form, lang, accent, reducedMotion, onAction })`. `hint`: open the game's existing help, which marks the attempt assisted. It is sent once until `newAttempt()`. `hide`: save the choice and offer a way back in the settings. `dismiss` only closes the buttons.
4. Call `context({ activity, width, height, hidden })` on every change. It is away while writing, narration, answering, timed missions, the book and cinematics, and under 320 × 500 px.
5. `bubble` is the empty place for U12's short explanation. Fill it with plain text nodes.
6. `dispose()` on leaving the scene and on changing learner.

Place it in a corner that covers no target or answer; the module sets no position.

## Checked

- `tests/unit/upgrades/companion/`: one below, at and above each threshold; zero, jumps, falling totals, repeats, unknown awards, a new account.
- `tests/integration/upgrade_companion.spec.ts`: on a 390 px phone and 320 × 520; one hint a question; close by button and Escape; hide; away while busy; no motion with reduced motion.

Not checked: its place in the real scenes, a real phone, and a person's view of the art.

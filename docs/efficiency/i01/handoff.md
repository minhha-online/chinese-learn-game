# I01 handoff: practice selection

I01, Claude, 2027-01-01. Baseline `7d60633e`, delivered with the commit that adds this file. [Brief](../../learning-efficiency.md#i01).

**In the game, switched off.** The book's flashcard page gets one more exercise, "Mixed, to suit each word". A player sees it only with `?fit=on` in the address, until the person says to show it.

Pairs connected: **E01**, and **E05** (fresh sentences, its own switch `?fresh=on`). None left.

![The book's page with the new exercise, on a phone](phone.jpg)

## How it works

- The skills take turns: reading, writing, listening. A word keeps its turn, so a missed word comes back in the same skill.
- [pick.ts](../../../src/efficiency/i01/pick.ts) gives the book's exercises to [E01A](../e01a/handoff.md): reading is "Finish the sentence" or "Lookalike characters", writing is "Write from memory", listening is "Tones".
- For a new player it keeps the book's own choice. A weak reader gets the lookalikes, a strong one the sentence.
- With the sound off no tones are asked.
- Each answer is graded and recorded exactly as in the exercise it is ([drills.ts](../../../src/book/drills.ts)). No new event, count or review day.

## Fresh sentences (E05)

With `?fresh=on`, "Finish the sentence" (also inside the mixed round) asks a word one of [E05B's](../e05b/handoff.md) new sentences instead of its own example. Only 买, 喝, 看 and 坐 have any, and only once every word of the sentence is met; otherwise the example is asked as before. Grading, record and review days are those of the exercise. Which sentences were shown is kept for the visit only. Code: [fresh.ts](../../../src/efficiency/i01/fresh.ts). Switch: `"fresh"` in settings.json.

The sentences and translations are drafts that need a reader.

## A fault fixed on the way

The card's style made the span that keeps a word on one row into a small label on its own row, so gap sentences with a two-character word broke apart. Fixed in `src/book/book.css`, for every player, with a test.

## Shared files touched

| File | Change |
|---|---|
| `src/book/drills.ts` | A round can ask a different exercise for each word |
| `src/book/practice.ts` | The one button, behind the switch |
| `src/book/book.css` | The fault above |

## The switch

`"on"` in [settings.json](../../../src/efficiency/i01/settings.json). `true` shows it to everyone. **Rollback:** set `false`. Earned progress stays; it saves nothing of its own.

## What it knows about the player

The game keeps sums, not old events, so the chooser gets the newest tries done alone and the last days. It does not know which test a miss was in: after two misses it takes the easiest. A guest's tries have no day of their own and are dated with the newest day the sums know.

Writing has one exercise in the book, so there is nothing to choose there. The sheet's own "Show the stroke" button stays the help.

## Checks

On 2027-01-01:

- The 21 [E01B](../e01b/handoff.md) cases agree with E01A over 40 seeds ([pick.test.ts](../../../tests/unit/efficiency/i01/pick.test.ts)).
- [efficiency_i01.spec.ts](../../../tests/integration/efficiency_i01.spec.ts): 6 pass: off and on, desktop and phone, both languages, weak and strong reader, sound off. After a mixed round the words, skills, gate counts and story step are as before.
- A run on 2027-01-01 of the book, journey, square, market, boss, story, old-save, upgrade X and all I tests: 523 passed (3 account tests once the account version was built).

Not checked: the Vietnamese name by a person, a real phone, whether it helps anyone learn (I05).

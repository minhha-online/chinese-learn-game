# I01 handoff: practice selection

I01, Claude, 2027-01-01. Baseline `7d60633e`, delivered with the commit that adds this file. [Brief](../../learning-efficiency.md#i01).

**In the game, switched off.** The book's flashcard page gets one more exercise, "Mixed, to suit each word". A player sees it only with `?fit=on` in the address, until the person says to show it.

Pairs connected: **E01**. Left: **E05** (fresh sentences), which is not built yet.

![The book's page with the new exercise, on a phone](phone.jpg)

## How it works

- The skills take turns: reading, writing, listening. A word keeps its turn, so a missed word comes back in the same skill.
- [pick.ts](../../../src/efficiency/i01/pick.ts) gives the book's exercises to [E01A](../e01a/handoff.md): reading is "Finish the sentence" or "Lookalike characters", writing is "Write from memory", listening is "Tones".
- For a new player it keeps the book's own choice. A weak reader gets the lookalikes, a strong one the sentence.
- With the sound off no tones are asked.
- Each answer is graded and recorded exactly as in the exercise it is ([drills.ts](../../../src/book/drills.ts)). No new event, count or review day.

## Shared files touched

| File | Change |
|---|---|
| `src/book/drills.ts` | A round can ask a different exercise for each word |
| `src/book/practice.ts` | The one button, behind the switch |

## The switch

`"on"` in [settings.json](../../../src/efficiency/i01/settings.json). `true` shows it to everyone. **Rollback:** set `false`. Earned progress stays; it saves nothing of its own.

## What it knows about the player

The game keeps sums, not old events, so the chooser gets the newest tries done alone and the last days. It does not know which test a miss was in: after two misses it takes the easiest. A guest's tries have no day of their own and are dated with the newest day the sums know.

Writing has one exercise in the book, so there is nothing to choose there. The sheet's own "Show the stroke" button stays the help.

## Checks

On 2027-01-01:

- The 21 [E01B](../e01b/handoff.md) cases agree with E01A over 40 seeds ([pick.test.ts](../../../tests/unit/efficiency/i01/pick.test.ts)).
- [efficiency_i01.spec.ts](../../../tests/integration/efficiency_i01.spec.ts): 6 pass: off and on, desktop and phone, both languages, weak and strong reader, sound off. After a mixed round the words, skills, gate counts and story step are as before.
- BROWSER_RESULT

Not checked: the Vietnamese name by a person, a real phone, whether it helps anyone learn (I05).

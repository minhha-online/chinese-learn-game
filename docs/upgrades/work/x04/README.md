# X04 handoff: weekly report and mix-ups

X04 (the report part), Claude, 2027-01-01. Baseline `ae514c95`, delivered with the commit that adds this file. [Brief](../../release.md#x04).

**In the game:** the journal (My Words → Journey) has "Bảy ngày vừa qua" / "Your last seven days": active days, words retained now, how often each skill was right at once, and the pairs of words the player keeps mixing up, each with flashcards for the two.

![On a small phone](report-phone.jpg)

## The list in the save

The person chose on 2027-01-01 to keep 30 days of recent answers. One flag, `at.recent` ([recent.ts](../../../../src/upgrades/integration/x04/recent.ts)):

- One line for the first answer of a question and word: which word, which skill, right or not, helped or not, the day, and for a choice among words what was chosen and offered. IDs only: no text, strokes or audio.
- At most 600 lines (about 25 KB at most) and 30 days. Older lines are dropped at the next answer, and are never read.
- It goes with the save, so an account's device uploads it, and it is in the account's download and deletion like the rest of the save. No database change.
- Where two devices conflict, the save that is kept brings its own list. Nothing else is affected.

## Not in the report

Time played, new words, grammar and "you can now…" lines: nothing records them. Flashcard ratings are not answers, so a day of flashcards alone is not an active day.

## Mix-ups

Only where the options are words ([X01](../x01/README.md)): the book's sentence and look-alike exercises and a caught runaway word. U01's rule: twice in the same direction makes a pair, and two later right answers elsewhere retire it. Both words are shown as the word list gives them; U01's draft explanations are not used.

## Not done

- The market errand for a mix-up (U01) is an X02 activity and needs approval of its content.
- The story card for today's route (X04a) would show only once suggestions are switched on.
- The explanations (X04c) need a person who reads Chinese and Vietnamese.
- Nobody has read the report's wording on a real phone.

## Checked

On 2027-01-01: 6 unit tests; `upgrade_x04.spec.ts` (an answer in the book is kept and counted; a mix-up with its flashcards on a desktop and a small phone); other browser tests: see `STATUS.md`.

## Switching it off

`KEEP_RECENT = false` in [recent.ts](../../../../src/upgrades/integration/x04/recent.ts): nothing more is kept or read. Removing the button in `src/book/journey.ts` hides the report. No progress depends on either.

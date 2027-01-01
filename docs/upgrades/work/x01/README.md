# X01 handoff: learning integration

X01, Claude, 2027-01-01. Baseline `b6879ec2`, delivered with the commit that adds this file. [Brief](../../release.md#x01).

**In the game:** where a question is a choice among words, the first answer now notes which word was chosen. Nothing a player sees has changed, and no grade, counter, ribbon or review day has changed.

## What is noted

Three optional fields on a `first` event ([events.ts](../../../../src/learning/events.ts)): `selected`, `offered`, `context`. Content IDs only. The server keeps the whole event already, so the database needs no change.

| Place | `context` | Noted when |
|---|---|---|
| The book, "Finish the sentence" | `book.sentence` | Always |
| The book, look-alike characters | `book.lookalike` | Only when the chosen character is a word by itself |
| A caught runaway word (Morning Gate, escaped words) | `gate.T4`, `story.T4` | The words that are one character |

Nothing is noted for tones (the options are not words), for listening rounds, signs or order puzzles (the options are not words, or several words are asked at once), or for stage-specific choices. Those give U01 ordinary practice only.

## The views, for later tasks

[views.ts](../../../../src/upgrades/integration/x01/views.ts) only reads, and the game does not import it: `confusions` (U01), `skills` (hearing, reading, writing, as U02 shows them), `grammar` (always unknown: no grammar activity is in the game), and `read`, which drops events that arrive after the learner has changed.

## What is still missing, for X02

- **The game cannot read back its old events.** An account's device drops them once the server has them, and loads only sums. A guest keeps only sums. So `confusions` has nothing to look at in the running game. It needs either a function on the server that returns the last 30 days of an account's `first` events (owner: accounts/L1), or a short list in the save for guests, which changes the save and was not done here.
- U03's puzzles are not in the game, so there is no grammar evidence.
- U04 found no failure in the pilot lines. Nobody has listened to them yet.

## Checked

On 2027-01-01, in a cloud container:

- 8 unit tests: the three learners of the dispatch file, with a repeated and a reordered event; the same sums and the same save with and without the new fields; a choice that was not offered makes no pair; a changed learner.
- `upgrade_x01.spec.ts` on the accounts build with the stand-in server: the sentence exercise (a miss and a right answer) and a runaway word at the gate.
- Browser tests of the book, the gate, learning records, old saves and the story: see `STATUS.md`.

Not checked: a real server project, a real account.

## Switching it off

`CAPTURE = false` in [choice.ts](../../../../src/upgrades/integration/x01/choice.ts). Events already noted stay and do no harm.

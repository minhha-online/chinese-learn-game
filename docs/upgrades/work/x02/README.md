# X02 handoff: optional activities in Today's practice

X02, Claude, 2027-01-01. Baseline `a73cd5ff`, delivered with the commit that adds this file. [Brief](../../release.md#x02). The person approved both as drafts on 2027-01-01 ([proposal](proposal.md)).

![On a small phone](activities-phone.jpg)

## The two

| | Buy or sell? (`village.market.buysell`) | Listen and say what it means (`village.listen.recall`) |
|---|---|---|
| Offered | When the mistake finder sees 买 and 卖 taken for each other ([U01's rule](../mistakes/README.md)) | To a player with 水, with the sound on. Suggested after the village's water listening; listed at any time |
| Needs | The village's first story. Words of the sentences not yet met are shown first | The word of the sentence: 水, or 咖啡 once it is the player's |
| Input | Taps or keys | Typing, or "Choose from answers" |
| Recordings | None, it is read | The word list's example sentences |
| Time | About 2 minutes | About 1 minute |
| Later | On a later day than the practice, one question about milk or books | The same sentence again the same day counts as helped |
| Leaving | "Not now" puts it off; closing the window leaves it "begun" and it starts again | The same |
| If it cannot run | It is put off and nothing is recorded | The same |

## The other word pairs and the reading

Added the same day, after the person chose "Only more exercises" over also showing the explanation cards.

| Activity | Offered | Notes |
|---|---|---|
| `village.pair.drink` 喝 or 渴 | When the mistake finder sees the two taken for each other | One sentence on the first day. The second sentence, on a later day, only if it asks for the missed word; otherwise the first again |
| `village.pair.again` 在 or 再 | The same | The same |
| `village.pair.person` 人 or 入 | The same | The same |
| `village.pair.please` 请 or 清 | The same | **Not reachable yet:** 清 is an HSK 6 word and the game loads levels 1 to 4 |
| `village.read.recall` Read and say what it means | To a player with 茶 or 卖; suggested after the village signs | Two sentences, typed or chosen, recorded for reading |

A pair shows only after a player has taken one of its words for the other twice, and the game rarely offers these words side by side, so few players will meet them. `MORE_ACTIVITIES = false` in `catalogue.ts` takes all five away.

## What is recorded

One practice answer for each first answer, as a book exercise is: skill, right or not, helped or not, and for the errand the two words. No word counter, story flag or reward changes. A second answer after the explanation the same day is marked helped (`at.x02_seen`).

## Code

[catalogue.ts](../../../../src/missions/catalogue.ts) holds the two entries (`CATALOGUE_VERSION` is now 2, so a kept route is chosen again). [rules.ts](../../../../src/upgrades/integration/x02/rules.ts) and [activity.ts](../../../../src/upgrades/integration/x02/activity.ts) do the rest; [panel.ts](../../../../src/missions/panel.ts) opens them in its own window, so the game waits. U02's view got the game's drawn characters.

Existing expectations changed because there is one more activity in the list: `tests/unit/missions.test.ts`, `tests/integration/route.spec.ts` and `tests/integration/missions.spec.ts`.

## Checked

Unit tests in [x02.test.ts](../../../../tests/unit/upgrades/x02/x02.test.ts); the built game in [upgrade_x02.spec.ts](../../../../tests/integration/upgrade_x02.spec.ts) on a desktop and a small phone, in both languages.

## Not checked

No person who reads both Chinese and Vietnamese has read the wording; the accepted typed answers are a short list. No real phone or real input method. The grammar puzzles and the explanation cards are not added.

## Switching it off

`ACTIVITIES = false` in `catalogue.ts`: neither is offered. A route that holds one drops it. Answers kept stay.

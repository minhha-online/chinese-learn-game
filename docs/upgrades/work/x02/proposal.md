# X02 proposal: two optional activities

Claude, 2027-01-01. **Approved by the person on 2027-01-01 and built: see the [handoff](README.md).** [Brief](../../release.md#x02).

Both are optional, can be skipped, give no story progress and never block the way on.

## 1. The market errand (from U01)

- **Who sees it:** only a player whom the game has seen mix up 买 (buy) and 卖 (sell) twice.
- **Where:** "Today's practice" in the village.
- **What happens:** your basket is empty and you want apples, so you pick 买 or 卖 in 我要＿苹果. Then you keep the stall and pick again. A wrong pick shows what it leads to ("But you have no apples to sell!") and you try again. On a later day one question about milk or books.
- **Time:** about 2 minutes. No sound needed.
- **Text:** [briefs.json](../../../../src/upgrades/mistakes/briefs.json), `buy-sell`.

## 2. Listen and say what it means (from U02)

- **Who sees it:** a player who has met the word.
- **Where:** "Today's practice" in the village.
- **What happens:** you hear a short sentence, such as 请给我一杯水, and type what is asked for in Vietnamese or English. An answer the game does not know is never marked wrong.
- **Time:** about 2 minutes. With the sound off the line is written out.
- **Text:** [items.ts](../../../../src/upgrades/recall/items.ts). The sentences are the word lists' examples, with their recordings.

## Held back

- **Grammar puzzles (U03):** they need levels from the grammar data of issue #2, whose source is for non-commercial use only.
- **请/清 and the other three pairs:** later, once the first is tried.

## Not checked

No person who reads both Chinese and Vietnamese has read this wording. The lists of accepted typed answers are short.

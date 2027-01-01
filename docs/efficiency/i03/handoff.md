# I03 handoff: optional things while resting in the village

I03, Claude, 2027-01-01. Baseline: the E04, E07 and E09 commits on `main`. [Brief](../../learning-efficiency.md#i03).

**In the game for everyone** since 2027-01-01 (the person: "open all"). `?name=off` in the address turns one off for a visit.

## Try it

Rest in the village and press the lantern, on the top edge of the text panel. The switches are `talk`, `quest` and `rematch`.

| Activity | Offered when |
|---|---|
| Two Night Market talks (E04) | The market is done |
| Two secrets to find (E07): the well, the old tree | Their stages are done and the clue words met |
| A rematch of three questions (E09) | The Word-Eater is beaten |

The lantern shows only at rest in the village, and only if at least one thing is on offer.

## What is simpler than the brief

- They open **in a window** over the village, as My Words does, so the story stands still and nothing has to be put back. The player does not walk to the clue places; the places are buttons. Walking there needs the village stage's code and its owner.
- The rematch asks with the book's own exercises (gap sentence, lookalikes, tones, writing), not the fight's scenes in the world. The words and their ranking are the fight's.

## Files

| Own | Shared, edited |
|---|---|
| `src/efficiency/i03/`, its unit and browser tests | `src/book/book.ts` (one import line that loads the lantern) |

## Checks

On 2027-01-01: every E04B path, E07B chain and E09B roster is run through its module in the unit tests; 5 browser tests pass (desktop and a 360×640 phone), with the place and the save compared before and after. A rematch writes only what any book exercise writes. A run on 2027-01-01 of the book, journey, square, market, boss, story, old-save, upgrade X and all I tests: 523 passed (3 account tests once the account version was built).

## Safe fallback

Set all three in `src/efficiency/i03/settings.json` to `false`: no lantern.

## Left

- A reader for the new Chinese and Vietnamese lines.
- Not checked on a real phone.
- The old tree's secret needs 树, which is taught late: most players will see only the well's at first.

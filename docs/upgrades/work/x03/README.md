# X03 handoff: world integration

X03, Claude, 2027-01-01. Baseline `43f89342`, delivered with the commit that adds this file. [Brief](../../release.md#x03).

**In the game:** the village shows flowers by the well once the well's story is done, and an awning with a lantern over the bun stall once the market is done.

![The village with both](village.jpg)

## How it decides

Both are read from flags the save already has; nothing is written and nothing new is earned ([village.ts](../../../../src/upgrades/integration/x03/village.ts)).

| Shows | When |
|---|---|
| Well flowers | The player is walking about the village, with no question asked |
| Awning | The same, and `market` is `done` or the boss is beaten |

At every other moment of the village neither is there, so the tutorial's dry well, its tests, the tree's question and the title look as before. Playing the village's story again takes them away until it ends. They add no click target and no collision.

## The companion and the villager (added 2027-01-01)

![The companion and the greeting on a small phone and a desktop](friends.jpg)

While the player walks about the village, with no question asked and no window open ([friends.ts](../../../../src/upgrades/integration/x03/friends.ts)):

- **The ink companion** (U07) sits just above the panel. It starts as a seed at the first word and grows with retained words. A form once earned is never taken back. Its hint button is not shown, since there is no question there. It can be put away, and Today's practice has the way back.
- **A villager's greeting** (U06), once a visit, closed by its button, Escape, or by itself after about 12 seconds. It is text only, and its lines are **drafts nobody has reviewed**.

Both are kept as flags of the save ([memory.ts](../../../../src/upgrades/integration/x03/memory.ts)): `at.companion` (forms earned), `at.companion_hidden`, `at.greet_met` and `at.greet_said` (the last 12 line keys). They go with the save into an account. No name, chat or text is kept.

## Not done, and why

- The merchant's and the guide's lines: the market has no safe walking moment, and one speaker is enough to try.
- The other six milestones have no model or no clear flag. No arrival animation: which ones were seen is not kept.
- Not checked on two real devices or a real phone. A short landscape screen shows no companion.

## Checked

On 2027-01-01, in a cloud container: 2 unit tests; `upgrade_x03.spec.ts` (a new player, a returning one on desktop and phone, playing again); browser tests of the square, story, old saves, missions, route and lost words: see `STATUS.md`.

## Switching it off

`RESTORE = false` in [village.ts](../../../../src/upgrades/integration/x03/village.ts) for the flowers and awning, `FRIENDS = false` in [memory.ts](../../../../src/upgrades/integration/x03/memory.ts) for the companion and greeting. The save is not touched either way.

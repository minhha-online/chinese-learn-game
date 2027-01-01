# X03 handoff: world integration, first part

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

## Not done, and why

- **Companion (U07) and greetings (U06)** stay out. A form once earned must never be taken back, and a greeting rests on facts about the player; the save has no place for either yet (the brief keeps them dormant until it does).
- The other six milestones have no model or no clear flag. No arrival animation: which ones were seen is not kept.
- Not checked on two real devices or a real phone.

## Checked

On 2027-01-01, in a cloud container: 2 unit tests; `upgrade_x03.spec.ts` (a new player, a returning one on desktop and phone, playing again); browser tests of the square, story, old saves, missions, route and lost words: see `STATUS.md`.

## Switching it off

`RESTORE = false` in [village.ts](../../../../src/upgrades/integration/x03/village.ts). The save is not touched either way.

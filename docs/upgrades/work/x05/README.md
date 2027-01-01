# X05 handoff: lighter graphics

X05, Claude, 2027-01-01. Baseline `dc58d764`, delivered with the commit that adds this file. [Brief](../../release.md#x05).

**In the game:** the title screen has one more button, "Đồ họa nhẹ" / "Lighter graphics". Off is the game as it was. On draws fewer pixels, without smoothed edges or shadows. Timing, answers and the story are the same. The choice is kept on the device (`stolen-words-graphics`), not in the save, and pressing it loads the title again.

Code: [graphics.ts](../../../../src/upgrades/integration/x05/graphics.ts), a few lines in `src/world/scene.ts` and `src/main.ts`.

## Measured

A cloud machine with software drawing, CPU slowed four times, a phone-sized screen, median of three cold runs. **Not a real phone**: the figures compare the two settings, and are not what a player would see.

| Walking, ms per frame (median) | Off | On |
|---|---|---|
| By the well | 83 | 33 |
| In the market | 100 | 17 |

Full tables: [off](phone-cpu4-standard.md), [on](phone-cpu4-lite.md).

## Not done

- **Installing and offline play (U11)** stay out: a worker that keeps files on a player's device needs the account pilot first, as the brief says.
- `high` is not offered: it was not measured.
- Fewer particles (U10's `effects`) is not connected.
- No real phone was tried, and nobody has read the button's two languages on one.

## Checked

On 2027-01-01: 3 unit tests; `upgrade_x05.spec.ts` (the button, the canvas before and after, a lesson's first answer); other browser tests: see `STATUS.md`.

## Switching it off

`LIGHT_GRAPHICS = false` in [graphics.ts](../../../../src/upgrades/integration/x05/graphics.ts): no button, and a kept choice is ignored. No save is touched.

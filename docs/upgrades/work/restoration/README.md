# U05 · A world that remembers: handoff to X03

Built on its own. The running game does not load it.

![On a phone: nothing earned, both earned, both at night](phone.png)

The picture uses stand-ins for the well and the stall (`tools/upgrades/restoration/`). It has not been tried in the real square.

## What there is

- `src/upgrades/restoration/milestones.ts`: the eight milestones (ID, earned ID, region, anchor, labels, hidden modes, budget, reduced form, limit), `remember`, `fromRetained` (mural at 100 retained words) and `project`, which turns earned IDs and the scene into the props to show. Pure and without dates.
- `src/upgrades/restoration/props.ts`: Three.js models for `well_flowers` and `market_awning`, and `restorer(parent, anchors)` with `show`, `run`, `owned` and `dispose`.

The other six milestones are catalogue entries without a model. `restorer` skips them.

## Anchors

`restorer` takes each anchor as `[x, z, turn]`.

| Anchor | In the game today (`src/world/scene.ts`) | Note |
|---|---|---|
| `square.well` | `things.well`, `[0, 0]` | Beds at the sides, 2.25 to 2.53 m out. The front is clear. Check them against the walk to the well and the cast who stand by it. |
| `square.bunStall` | `things.buns`, `[-5.6, 4.4, .7]` | Poles at 1.2 m from the middle, cloth at 2.55 m. No collision is added. |
| `restaurant.door`, `park.path`, `station.platform`, `fair.pole`, `dock.desk`, `square.wall` | not chosen | Choose when each area and its model exist. |

## What X03 has to do

1. Keep the earned IDs and the seen IDs in the learner's own save. Save `remember(before, now)`, so nothing is lost when a word is later forgotten. A new learner starts with both empty.
2. Decide what earns each ID. Only verified achievements, never a passing estimate.
3. On entering a scene call `show(project(earned, { region, mode, seen, reducedDetail, reducedMotion }))`, and again when the mode changes.
4. Call `run(seconds)` every frame and add what it returns to `seen` (as `earned.<id>`). Only one arrival is asked for at a time.
5. Call `dispose()` on leaving the scene and on changing learner.
6. Use `answer` while the player answers, `puzzle` while a puzzle is set up, `flashback` for story flashbacks.

The awning is hidden in puzzles and answers, and the flowers in replays, so the dry well of the tutorial stays as it was. The models use plain toon materials and have no dark outline or the village's shared colour ramp; add them when attaching if they look out of place.

## Checked

- `tests/unit/upgrades/restoration/`: same input gives the same scene, also 90 days later; duplicates give one prop; mounting and leaving ten times frees everything; mesh and triangle budgets.
- `tests/integration/upgrade_restoration.spec.ts`: locked, new, earned, replay, night and reduced detail on desktop and phone; nothing left on the graphics card after switching back and forth.

Not checked: frame rate on a real phone, and the props in the real square.

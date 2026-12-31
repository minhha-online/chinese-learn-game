# Chinese Learn Game • Stage guide
`npm run index:stages` writes the table below from the code, and **Check stages** on GitHub fails when it is old. Check [current status](../STATUS.md) for claims and verification. See the [migration plan](stage-migration-plan.md) for planned changes.

## Find a stage

Open **Logic** and **Browser test** first. For a spoken line, follow **Dialogue** and search its key in the logic. For a prop, follow **World**. The title opens the design plan. Stages 1–8 share a land plan. The world column points to the first place to look, including shared scenes. It does not list every dependency.

From Stage 9 on, append `_intro` or `_end` to a chapter prefix to locate a boundary in code or a saved game.

<!-- stages: written by npm run index:stages, do not edit by hand -->
| # | Plan | Logic | World | Dialogue | Browser test | Chapter prefixes |
|---|---|---|---|---|---|---|
| 1 | [72 Transformations](../design/land-1-plan.md) | [mountain](../src/stages/mountain.ts) | [mountain](../src/world/mountain.ts) | [mountain](../data/stages/mountain_lines.json) | [mountain](../tests/integration/mountain.spec.ts) | — |
| 2 | [Cloud Road](../design/land-1-plan.md) | [cloud](../src/stages/cloud.ts) | [cloud](../src/world/cloud.ts) | [cloud](../data/stages/cloud_lines.json) | [cloud](../tests/integration/cloud.spec.ts) | — |
| 3 | [Pigsy's House](../design/land-1-plan.md) | [house](../src/stages/house.ts) | [house](../src/world/house.ts) | [house](../data/stages/house_lines.json) | [house](../tests/integration/house.spec.ts) | — |
| 4 | [Night Market](../design/land-1-plan.md) | [market](../src/stages/market.ts) | [market](../src/world/market.ts) | [market](../data/stages/market_lines.json) | [market](../tests/integration/market.spec.ts) | — |
| 5 | [Lightning Workshop](../design/land-1-plan.md) | [workshop](../src/stages/workshop.ts) | [workshop](../src/world/workshop.ts) | [workshop](../data/stages/workshop_lines.json) | [workshop](../tests/integration/workshop.spec.ts) | — |
| 6 | [The Stuck Day](../design/land-1-plan.md) | [day](../src/stages/day.ts), [day_says](../src/stages/day_says.ts) | [day](../src/world/day.ts) | [day](../data/stages/day_lines.json) | [day](../tests/integration/day.spec.ts) | — |
| 7 | [Who Ate the Egg?](../design/land-1-plan.md) | [egg](../src/stages/egg.ts) | [egg](../src/world/egg.ts) | [egg](../data/stages/egg_lines.json) | [egg](../tests/integration/egg.spec.ts) | — |
| 8 | [Boss and the shadow movie](../design/land-1-plan.md) | [boss](../src/stages/boss.ts), [ending](../src/stages/ending.ts) | [boss](../src/world/boss.ts), [shadow](../src/world/shadow.ts) | [boss](../data/stages/boss_lines.json) | [boss](../tests/integration/boss.spec.ts) | — |
| 9 | [The Festival of Returning Lanterns](../design/stage-9-plan.md) | [picnic](../src/stages/picnic.ts), [feast](../src/stages/feast.ts) | [picnic](../src/world/picnic.ts) | [picnic](../data/stages/picnic_lines.json), [feast](../data/stages/feast_lines.json) | [picnic](../tests/integration/picnic.spec.ts), [feast](../tests/integration/feast.spec.ts) | pc, ft, fm |
| 10 | [The Child With No Name](../design/stage-10-plan.md) | [name](../src/stages/name.ts) | [picnic](../src/world/picnic.ts) | [name](../data/stages/name_lines.json) | [name](../tests/integration/name.spec.ts) | na, nb, nc |
| 11 | [Lost at the Festival](../design/stage-11-plan.md) | [lost](../src/stages/lost.ts) | [fair](../src/world/fair.ts) | [lost](../data/stages/lost_lines.json) | [lost](../tests/integration/lost.spec.ts) | la, lb, lc |
| 12 | [The Costume Shop](../design/stage-12-plan.md) | [shop](../src/stages/shop.ts) | [shop](../src/world/shop.ts) | [shop](../data/stages/shop_lines.json) | [shop](../tests/integration/shop.spec.ts) | sa, sb, sc |
| 13 | [The Night School](../design/stage-13-plan.md) | [school](../src/stages/school.ts) | [school](../src/world/school.ts) | [school](../data/stages/school_lines.json) | [school](../tests/integration/school.spec.ts) | ta, tb, tc |
| 14 | [Who will you become?](../design/stage-14-plan.md) | [grow](../src/stages/grow.ts) | [picnic](../src/world/picnic.ts) | [grow](../data/stages/grow_lines.json) | [grow](../tests/integration/grow.spec.ts) | ua, ub, uc |
| 15 | [The sick dragon](../design/stage-15-plan.md) | [dragon](../src/stages/dragon.ts) | [clinic](../src/world/clinic.ts) | [dragon](../data/stages/dragon_lines.json) | [dragon](../tests/integration/dragon.spec.ts) | da, db, dc |
| 16 | [The broken clock](../design/stage-16-plan.md) | [clock](../src/stages/clock.ts) | [clock](../src/world/clock.ts) | [clock](../data/stages/clock_lines.json) | [clock](../tests/integration/clock.spec.ts) | ka, kb, kc |
| 17 | [The phone call home](../design/stage-17-plan.md) | [phone](../src/stages/phone.ts) | [phone](../src/world/phone.ts) | [phone](../data/stages/phone_lines.json) | [phone](../tests/integration/phone.spec.ts) | ha, hb, hc |
| 18 | [The lanterns return](../design/stage-18-plan.md) | [river](../src/stages/river.ts) | [river](../src/world/river.ts) | [river](../data/stages/river_lines.json) | [river](../tests/integration/river.spec.ts) | va, vb, vc |
| 19 | [The stop that ran away](../design/stage-19-plan.md) | [stop](../src/stages/stop.ts) | [stop](../src/world/stop.ts) | [stop](../data/stages/stop_lines.json) | [stop](../tests/integration/stop.spec.ts) | ra, rb, rc |
| 20 | [A door with two outsides](../design/stage-20-plan.md) | [door](../src/stages/door.ts) | [door](../src/world/door.ts) | [door](../data/stages/door_lines.json) | [door](../tests/integration/door.spec.ts) | oa, ob, oc |
| 21 | [The hotel in the luggage rack](../design/stage-21-plan.md) | [hotel](../src/stages/hotel.ts) | [hotel](../src/world/hotel.ts) | [hotel](../data/stages/hotel_lines.json) | [hotel](../tests/integration/hotel.spec.ts) | ia, ib, ic |
| 22 | [The pupil too big for the photograph](../design/stage-22-plan.md) | [classphoto](../src/stages/classphoto.ts) | [classphoto](../src/world/classphoto.ts) | [classphoto](../data/stages/classphoto_lines.json) | [classphoto](../tests/integration/classphoto.spec.ts) | ya, yb, yc |
| 23 | [First place, empty seats](../design/stage-23-plan.md) | [race](../src/stages/race.ts) | [race](../src/world/race.ts) | [race](../data/stages/race_lines.json) | [race](../tests/integration/race.spec.ts) | xa, xb, xc |
| 24 | [Noodles as long as the road](../design/stage-24-plan.md) | [noodle](../src/stages/noodle.ts) | [noodle](../src/world/noodle.ts) | [noodle](../data/stages/noodle_lines.json) | [noodle](../tests/integration/noodle.spec.ts) | qa, qb, qc |
| 25 | [The minute that went missing](../design/stage-25-plan.md) | [minute](../src/stages/minute.ts) | [minute](../src/world/minute.ts) | [minute](../data/stages/minute_lines.json) | [minute](../tests/integration/minute.spec.ts) | ma, mb, mc |
| 26 | [The first driver's kitchen](../design/stage-26-plan.md) | [kitchen](../src/stages/kitchen.ts) | [kitchen](../src/world/kitchen.ts) | [kitchen](../data/stages/kitchen_lines.json) | [kitchen](../tests/integration/kitchen.spec.ts) | ga, gb, gc |
| 27 | [Ten thousand journeys](../design/stage-27-plan.md) | [journey](../src/stages/journey.ts) | [journey](../src/world/journey.ts) | [journey](../data/stages/journey_lines.json) | [journey](../tests/integration/journey.spec.ts) | ja, jb, jc |
| 28 | [One more minute](../design/stage-28-plan.md) | [onemore](../src/stages/onemore.ts) | [onemore](../src/world/onemore.ts) | [onemore](../data/stages/onemore_lines.json) | [onemore](../tests/integration/onemore.spec.ts) | za, zb, zc |
| 29 | [The letter that came back](../design/stage-29-plan.md) | [land3stage29](../src/stages/land3stage29.ts) | [letter](../src/world/letter.ts) | [letter](../data/stages/letter_lines.json) | [land3stage29](../tests/integration/land3stage29.spec.ts) | l3s29a, l3s29b, l3s29c |
| 30 | [Yesterday's train](../design/stage-30-plan.md) | [land3stage30](../src/stages/land3stage30.ts) | [land3stage30](../src/world/land3stage30.ts) | [land3stage30](../data/stages/land3stage30_lines.json) | [land3stage30](../tests/integration/land3stage30.spec.ts) | l3s30a, l3s30b, l3s30c |
| 31 | [North on the back](../design/stage-31-plan.md) | [land3stage31](../src/stages/land3stage31.ts) | [foldmap](../src/world/foldmap.ts) | [map](../data/stages/map_lines.json) | [land3stage31](../tests/integration/land3stage31.spec.ts) | l3s31a, l3s31b, l3s31c |
| 32 | [The crossing that never ends](../design/stage-32-plan.md) | [land3stage32](../src/stages/land3stage32.ts) | [crossing](../src/world/crossing.ts) | [crossing](../data/stages/crossing_lines.json) | [land3stage32](../tests/integration/land3stage32.spec.ts) | l3s32a, l3s32b, l3s32c |
| 33 | [Room zero](../design/stage-33-plan.md) | [land3stage33](../src/stages/land3stage33.ts) | [roomzero](../src/world/roomzero.ts) | [roomzero](../data/stages/roomzero_lines.json) | [land3stage33](../tests/integration/land3stage33.spec.ts) | l3s33a, l3s33b, l3s33c |
| 34 | [A house in a suitcase](../design/stage-34-plan.md) | [land3stage34](../src/stages/land3stage34.ts) | [moving](../src/world/moving.ts) | [moving](../data/stages/moving_lines.json) | [land3stage34](../tests/integration/land3stage34.spec.ts) | l3s34a, l3s34b, l3s34c |
| 35 | [Dinner for an empty chair](../design/stage-35-plan.md) | [land3stage35](../src/stages/land3stage35.ts) | [dinner](../src/world/dinner.ts) | [dinner](../data/stages/dinner_lines.json) | [land3stage35](../tests/integration/land3stage35.spec.ts) | l3s35a, l3s35b, l3s35c |
| 36 | [A cake by the half kilo](../design/stage-36-plan.md) | [land3stage36](../src/stages/land3stage36.ts) | [cakestall](../src/world/cakestall.ts) | [cake](../data/stages/cake_lines.json) | [land3stage36](../tests/integration/land3stage36.spec.ts) | l3s36a, l3s36b, l3s36c |
| 37 | [The coat with nobody in it](../design/stage-37-plan.md) | [land3stage37](../src/stages/land3stage37.ts) | [puppets](../src/world/puppets.ts) | [puppet](../data/stages/puppet_lines.json) | [land3stage37](../tests/integration/land3stage37.spec.ts) | l3s37a, l3s37b, l3s37c |
| 38 | [The panda's second shadow](../design/stage-38-plan.md) | [land3stage38](../src/stages/land3stage38.ts) | [animalpark](../src/world/animalpark.ts) | [panda](../data/stages/panda_lines.json) | [land3stage38](../tests/integration/land3stage38.spec.ts) | l3s38a, l3s38b, l3s38c |
| 39 | [Four seasons before lunch](../design/stage-39-plan.md) | [land3stage39](../src/stages/land3stage39.ts) | [seasons](../src/world/seasons.ts) | [seasons](../data/stages/seasons_lines.json) | [land3stage39](../tests/integration/land3stage39.spec.ts) | l3s39a, l3s39b, l3s39c |
| 40 | [The class that never graduates](../design/stage-40-plan.md) | [land3stage40](../src/stages/land3stage40.ts) | [sameclass](../src/world/sameclass.ts) | [sameclass](../data/stages/sameclass_lines.json) | [land3stage40](../tests/integration/land3stage40.spec.ts) | l3s40a, l3s40b, l3s40c |
| 41 | [The borrowed ending](../design/stage-41-plan.md) | [land3stage41](../src/stages/land3stage41.ts) | [library](../src/world/library.ts) | [library](../data/stages/library_lines.json) | [land3stage41](../tests/integration/land3stage41.spec.ts) | l3s41a, l3s41b, l3s41c |
| 42 | [The other winner](../design/stage-42-plan.md) | [land3stage42](../src/stages/land3stage42.ts) | [sports](../src/world/sports.ts) | [sports](../data/stages/sports_lines.json) | [land3stage42](../tests/integration/land3stage42.spec.ts) | l3s42a, l3s42b, l3s42c |
| 43 | [The visitor's toothbrush](../design/stage-43-plan.md) | [land3stage43](../src/stages/land3stage43.ts) | [ward](../src/world/ward.ts) | [clinic](../data/stages/clinic_lines.json) | [land3stage43](../tests/integration/land3stage43.spec.ts) | l3s43a, l3s43b, l3s43c |
| 44 | [A laugh behind the lens](../design/stage-44-plan.md) | [land3stage44](../src/stages/land3stage44.ts) | [studio](../src/world/studio.ts) | [studio](../data/stages/studio_lines.json) | [land3stage44](../tests/integration/land3stage44.spec.ts) | l3s44a, l3s44b, l3s44c |
| 45 | [Two sisters, one sleeve](../design/stage-45-plan.md) | [land3stage45](../src/stages/land3stage45.ts) | [album](../src/world/album.ts) | [album](../data/stages/album_lines.json) | [land3stage45](../tests/integration/land3stage45.spec.ts) | l3s45a, l3s45b, l3s45c |
| 46 | [Everyone was there](../design/stage-46-plan.md) | [land3stage46](../src/stages/land3stage46.ts) | [newspaper](../src/world/newspaper.ts) | [newspaper](../data/stages/newspaper_lines.json) | [land3stage46](../tests/integration/land3stage46.spec.ts) | l3s46a, l3s46b, l3s46c |
| 47 | [The name on the list](../design/stage-47-plan.md) | [land3stage47](../src/stages/land3stage47.ts) | [office](../src/world/office.ts) | [office](../data/stages/office_lines.json) | [land3stage47](../tests/integration/land3stage47.spec.ts) | l3s47a, l3s47b, l3s47c |
| 48 | [The guest nobody announced](../design/stage-48-plan.md) | [land3stage48](../src/stages/land3stage48.ts) | [gala](../src/world/gala.ts) | [gala](../data/stages/gala_lines.json) | [land3stage48](../tests/integration/land3stage48.spec.ts) | l3s48a, l3s48b, l3s48c |
| 49 | [The quiet bank](../design/stage-49-plan.md) | [land3stage49](../src/stages/land3stage49.ts) | [ferry](../src/world/ferry.ts) | [ferry](../data/stages/ferry_lines.json) | [land3stage49](../tests/integration/land3stage49.spec.ts) | l3s49a, l3s49b, l3s49c |
| 50 | [A class of twenty-one](../design/stage-50-plan.md) | [land3stage50](../src/stages/land3stage50.ts) | [tally](../src/world/tally.ts) | [tally](../data/stages/tally_lines.json) | [land3stage50](../tests/integration/land3stage50.spec.ts) | l3s50a, l3s50b, l3s50c |
| 51 | [The line under the picture](../design/stage-51-plan.md) | [land3stage51](../src/stages/land3stage51.ts) | [press](../src/world/press.ts) | [press](../data/stages/press_lines.json) | [land3stage51](../tests/integration/land3stage51.spec.ts) | l3s51a, l3s51b, l3s51c |
| 52 | [The invitation that can say no](../design/stage-52-plan.md) | [land3stage52](../src/stages/land3stage52.ts) | [shutter](../src/world/shutter.ts) | [shutter](../data/stages/shutter_lines.json) | [land3stage52](../tests/integration/land3stage52.spec.ts) | l3s52a, l3s52b, l3s52c |
| 53 | [One second after](../design/stage-53-plan.md) | [land3stage53](../src/stages/land3stage53.ts) | [portrait](../src/world/portrait.ts) | [portrait](../data/stages/portrait_lines.json) | [land3stage53](../tests/integration/land3stage53.spec.ts) | l3s53a, l3s53b, l3s53c |
| 54 | [The print that walks](../design/stage-54-plan.md) | [land4stage54](../src/stages/land4stage54.ts) | [prints](../src/world/prints.ts) | [prints](../data/stages/prints_lines.json) | [land4stage54](../tests/integration/land4stage54.spec.ts) | rv_s54a, rv_s54b, rv_s54c |
| 55 | [A village under a dot](../design/stage-55-plan.md) | [land4stage55](../src/stages/land4stage55.ts) | [atlas](../src/world/atlas.ts) | [atlas](../data/stages/atlas_lines.json) | [land4stage55](../tests/integration/land4stage55.spec.ts) | rv_s55a, rv_s55b, rv_s55c |
| 56 | [The bus with no last stop](../design/stage-56-plan.md) | [land4stage56](../src/stages/land4stage56.ts) | [lastbus](../src/world/lastbus.ts) | [lastbus](../data/stages/lastbus_lines.json) | [land4stage56](../tests/integration/land4stage56.spec.ts) | rv_s56a, rv_s56b, rv_s56c |
| 57 | [Sixty seconds to the hour](../design/stage-57-plan.md) | [land4stage57](../src/stages/land4stage57.ts) | [ticking](../src/world/ticking.ts) | [ticking](../data/stages/ticking_lines.json) | [land4stage57](../tests/integration/land4stage57.spec.ts) | rv_s57a, rv_s57b, rv_s57c |
<!-- /stages -->

## What to open next

| Change | Files and checks |
|---|---|
| One puzzle or answer | Open its logic and matching spec. Locate the step ID. Follow a helper only when the behavior comes from that helper. |
| A sentence | Check the dialogue key and its callers. Some prompts and choices live directly in TypeScript. Check voice clips by key in `assets/audio/voice/` and use `tools/voice/` for changes. Preserve keys that other stages use. |
| Character art or stroke hints | Search for the character in `src/play/cards.ts` under PICTURES and PARTS. Check reuse before changing it. Vocabulary in `assets/data/chinese/` has a separate ownership rule in AGENTS.md. |
| A scene | Start in the world column. Later stages share `src/world/picnic.ts` for scenery and props, and `src/world/models.ts` for actors. Check visibility with the existing checkSight helper in `tests/integration/meadow.ts`. |
| An early door or return path | Check `src/main.ts` (BEHIND, AWAY), `src/stages/square.ts`, and `data/stages/stages.json`. Stage 8 leads to Stage 9 through onAfterBoss. The morning gate lives in `src/stages/morning.ts`. |
| Shared rules or controls | `src/game/` has rules and progression. `src/play/` handles interactions, panels and step execution. `src/content/` loads words, strokes and sentences. `data/config.json` and `src/config.ts` cover tuning. |
| Build or publish | Start with package.json, vite.config.ts and tools/build. The trial has its own voice allowlist. Check .github/workflows for validation and deployment. Adding a land also touches `src/content/land1.ts`, which currently loads lands 1–3 explicitly. |
| Planning or coordination | Use STATUS.md for claims and design/ for intent. Handover parses STATUS.md. Keep historical research, prototypes, production QA evidence, studio-tests and engine references out of routine stage reading. Playwright uses `.claude/scripts/page-shot.sh`, so preserve that dependency during tooling cleanup. |

## Add or retire a stage safely

**Add.** Follow AGENTS.md for the stage branch and connection order. Keep the plan reference in the first three lines of the entry file. Use unique step and line IDs. Register the stage through the current entry point. When connecting, update the preceding exit and the independent chapter list in tests/integration/story.spec.ts. Verify continue, village rest and reload on a normal save.

**Retire.** Find incoming links, shared exports, reused voice keys, character cards and props before removing files. Decide where old saves should resume. Map retired IDs to a valid successor or checkpoint before deleting the steps. For Stage 9 onward, an unknown saved step currently falls back to pc_intro in src/stages/picnic.ts. Test a save before, inside and after the retired chapter. Preserve word IDs and learned progress.

**Verify.** Run the build and unit checks from AGENTS.md, then the affected browser specs and story.spec.ts. Include a consumer stage for shared helper changes. For path changes, check handover detection, normal and single-file builds, the trial voice selection, and CI path filters. These are recommended checks for future edits. This review inspected source and file paths only.

## Where the table comes from

- **A stage in flat files** has a record in `tools/stages/legacy.json`: its world, dialogue and test files. The logic is the file that names `design/stage-N-plan.md` in its first three lines.
- **A stage in its own folder**, `src/stages/031-north-on-the-back/`, has the same record in `stage.json` there, without its own `world.ts`. Only its `index.ts` names the plan.
- The title comes from STATUS.md, and the chapter prefixes from the step names in the code.
- `node tools/stages/stages.mjs imports` says which stage file imports which. Read it before you move or delete a helper. String step links, scene dispatch, assets and saved IDs need their own look.
- `tools/stages/baseline.json` holds every step name, line key and browser test from before the first move. The check fails when one is gone. Take a name out of it only when a stage is retired on purpose, after old saves have somewhere to go.

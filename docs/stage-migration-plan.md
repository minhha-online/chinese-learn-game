# Chinese Learn Game • Stage migration plan

**Outcome** — A contributor can find a stage by number, change one puzzle and run its tests without opening an earlier stage. Adding a stage should leave the previous stage's source untouched. Removing one should preserve the player's learned words and provide a valid place to resume.

**Scope** — Proposed work only. The [reviewed tree](https://github.com/minhha-online/chinese-learn-game/tree/c73dae68bc6694fc93effd91e9ec5339f1a1b126) has 32 connected stages and 72 post-boss chapters. A [follow-up status check](https://github.com/minhha-online/chinese-learn-game/blob/6f7dfe89abe3c61133e717fb7c7c0afbf73838ae/STATUS.md) still shows Stage 33 connecting and work through Stage 56. These numbers are a baseline, not limits to hard-code.

## Contributor handoff

Start with [AGENTS.md](../AGENTS.md) and the **Data and other work** table in [STATUS.md](../STATUS.md). Claim the implementation row there before making changes. The [stage index](stages.md) maps the files already in the repository. The layout below is a proposal.

**First assignment** — Complete Phase 0.1 only. Reproduce the missed numbered step IDs, write regression tests, fix the scanner and verify the existing and proposed layouts. Run `node --test tools/handover/handover.test.mjs` and check the results against [the story test](../tests/integration/story.spec.ts). Do not move stages in this assignment.

At each handoff record the completed task, checks, unresolved risks and next unclaimed task in STATUS.md. If a task is already complete, verify its exit criteria and continue with the next unclaimed task whose prerequisites are met.

## Decisions and constraints

- Keep a single story, normal save and village. Preserve stage numbers, step IDs, voice keys, storage keys, word IDs, trial slots and all existing public entry routes.
- Use a stable three-digit stage number and a short descriptive slug. Never renumber an existing folder when the story order changes. Keep retired numbers reserved.
- Keep tests in tests/, design plans in design/ and dialogue in data/stages/. These paths already serve Playwright, Vite, voice generation, trial builds and handover. Link them from the stage index.
- Keep the existing game, play, content and world layers. Promote reusable code when another stage needs it. Introduce a separate story layer for navigation and startup.
- Treat each numbered task below as an independently verifiable change. Follow AGENTS.md for claims, checks, push and monitoring. Use the existing stage branch and connection rules for new stages. Assign one integration owner for changes to shared files at a time.
- At the start of each task refresh main, read STATUS.md and check the handover board. If an active branch edits a target file, work on a different task or preserve its old import path. Leave other owners' branches untouched.

## Target layout and ownership

```text
src/
  main.ts                        startup, clock, rendering
  story/
    registry.ts                  connected order and explicit installation
    transitions.ts               cross-stage links and validation
    resume.ts                    saved-step resolution and retirement mappings
  game/                          rules and progression
  play/
    meadow/                      shared meadow lifecycle and interactions
    cards.ts                     reusable card lookup and rendering
  world/                         common actors, scenery host and reusable props
  content/                       words, strokes, dialogue and shared definitions
  stages/
    031-north-on-the-back/
      index.ts                   public stage entry and registration
      chapter-a.ts               optional, only when useful
      chapter-b.ts
      chapter-c.ts
      world.ts                   local scenery and props
      cards.ts                   optional local definitions
data/stages/map_lines.json       stable dialogue path
tests/integration/land3stage31.spec.ts
design/stage-31-plan.md
docs/stages.md                   generated navigation table
tools/stages/                    inventory and validation scripts
```

A stage may import its own files and shared modules. Shared modules accept data or callbacks from the installer. They must not import individual stage implementations. Only the installer composes stages. A stage's internal steps can still branch. Cross-stage links have one owner. Small stages can fit entirely in index.ts.

## 0 · Protect ongoing development

**0.1 — Fix the handover scanner first.** The existing stepsIn function in [rules.mjs](https://github.com/minhha-online/chinese-learn-game/blob/c73dae68bc6694fc93effd91e9ec5339f1a1b126/tools/handover/rules.mjs#L66) matches two lowercase letters before the underscore. Running it against Stages 29–32 returned zero names for each file. The runtime duplicate check in addSteps is useful but runs later.

1. Add failing tests to tools/handover/handover.test.mjs for legacy ya_intro, numbered l3s31a_intro, duplicate l3s32c_end across two branches, nested chapter files, and ordinary fields such as who and next that must be ignored.
2. Expand recognition to the actual numbered naming convention. Keep the scanner compatible with Node 24 without npm install, as used by handover.yml. Test both existing flat files and new nested files.
3. Check stage discovery in handover.mjs. Preserve the design/stage-N-plan.md reference in the first three lines of each new index.ts. Only the entry should carry this header. Exercise a branch containing old and new layouts together.
4. Compare detected names with known chapter boundaries from story.spec.ts. Report missing names and duplicate declarations. Keep runtime validation for dynamic steps.

**Exit** — The tests catch an intentionally duplicated numbered ID. All current post-boss chapter intro and end IDs are detected. A move leaves the same stage visible to the board. Run the handover tests explicitly because tools/handover changes alone skip Test game.

**0.2 — Record the baseline.** From a full checkout with media, capture the latest passing build, connected stage list, chapter boundaries, import edges, line keys and stage test paths. Save synthetic pre-migration fixtures for the boss exit, a mid-chapter save, village rest, last connected end and a trial slot. Use tests/integration/saves.ts. Assert learned word state and settings survive reload. Never commit real player saves.

## 1 · Make navigation useful immediately

**1.1 — Maintain the [stage index](stages.md).** The initial index and README link are in place. Refresh the table for any stages added since publication. Use repository-relative links. The columns are stage number, title, entry, scene, dialogue, browser test, plan and chapter prefixes. Include early exceptions such as Stage 8's ending and Stage 9's picnic and feast. Add the index link to AGENTS.md.

**1.2 — Prevent drift.** During migration keep a small map of legacy path exceptions under tools/stages/. For migrated stages read the number and slug from the folder and the explicit external paths from a small stage record. Generate the table in numeric order. Validate missing paths, duplicate numbers, orphan records and mismatched plan references. Keep workflow status in STATUS.md and runtime order in the installer. Do not copy either into a second editable table.

**1.3 — Shorten the reading path.** Add a short routing section to AGENTS.md. For a puzzle, read the row, logic and spec. For speech, add the dialogue file and voice key. For a prop, add world.ts. For navigation, inspect story links and saves. Keep required claim and design checks. Exclude historical material from routine reading.

**Exit** — Someone starting from the README can find the correct logic, dialogue, scene and spec for Stages 6, 9, 15, 31 and 32 without guessing filenames. A stale path fails the index check. Run that check on documentation changes as well as game changes.

## 2 · Extract shared mechanics in small changes

Start with a report of cross-stage imports. Track the exact existing edges temporarily. Reject new edges for migrated stages and remove allowances as consumers move. Use TypeScript module resolution in the development check so nested imports and re-exports are covered.

| Task | Current owner | Work | Verification |
|---|---|---|---|
| 2.1 | school.ts | Move both and halves into a shared play helper. Update one consumer, then the remaining callers. | Check bilingual text and clause behavior in school and a later consumer. |
| 2.2 | lost.ts and shop.ts | Separate reusable placement, readability, listening and prop helpers from stage dialogue and scene constants. | Exercise lost, shop and a later stage on phone and desktop. |
| 2.3 | feast.ts, stop.ts, journey.ts and rows.ts | Move shared crafting, row selection, counting and feedback mechanics by behavior. Check existing play/craft.ts before creating files. | Exercise a correct answer, retry and completion for each extracted mechanic. |
| 2.4 | world/journey.ts and other reused artwork | Move shared makers such as doll, sheet and text first. Stage 31's foldmap and Stage 29's letter use them. | Compare prop placement and legibility for the original stage and both consumers. |

For each extraction, add a focused behavior test, move the implementation once, keep a temporary re-export for waiting branches, migrate callers, then remove the old export after checking open branches. Avoid importing through a legacy stage module solely for a helper because its top-level code may register that stage.

**Exit** — Every moved helper has a single implementation. Its shared module imports no stage. Existing branches can still build against the temporary exports. Record a removal condition for every compatibility export.

## 3 · Separate the meadow from Stage 9

This has the highest save and lifecycle risk. Work in this order.

1. **Characterize current behavior.** Test entering from the boss and village, intro support fitting, retry, resting at an intro and an end, returning the next day, final completion and trial mode. Verify that timers, scenery and props reset between chapters.
2. **Extract saved-step resolution.** Move resolution into story/resume.ts as a pure function. Preserve save.at.here and save.at.picnic. Keep known IDs, resolve explicitly retired IDs first and preserve the existing pc_intro fallback for genuinely unknown steps. Check that a valid later save never restarts Stage 9.
3. **Extract the lifecycle.** Move onMeadow, storyNow, leave, chapter entry cleanup, timers and shared controls into play/meadow/ in separate changes. Keep one owner of mutable state. Leave picnic-specific drinks, guests and story text in Stage 9. Preserve the existing addSteps owner behavior and avoid registering steps twice.
4. **Separate scene installation.** Give the shared scenery host a small interface for stage props, scene construction, per-frame updates and cleanup. Migrate one scene at a time. Keep common camera, lighting and actors shared. Check existing prop lookup order and overlapping names before moving dispatch.
5. **Keep old entry points temporarily.** Forward existing imports used by main.ts, square.ts and waiting branches. Move consumers to the shared modules before deleting the forwarding exports.

**Exit** — A later stage can register and resume without importing Stage 9 gameplay. Normal and trial saves remain isolated. The boss-to-picnic path, village return and final chapter still pass. No duplicate timers, actors or registrations after repeated re-entry.

## 4 · Pilot Stage 31, North on the Back

**Why Stage 31** — It has three chapters, separate 3D scenery and different names across the tree. Both neighbors already exist. The original review ended at Stage 32. Stage 33 has since been added to the story test. Confirm that Stage 31 remains free before starting.

| Current path | Action |
|---|---|
| src/stages/land3stage31.ts | Move to src/stages/031-north-on-the-back/index.ts. Preserve the plan header and every l3s31 ID. |
| src/world/foldmap.ts | Move to the same folder as world.ts after the shared scenery host can install it. Preserve carriage, mapProp and MapProp behavior. |
| src/main.ts | Change the entry import once. Maintain the current installation order until Phase 5. |
| src/play/cards.ts | Inventory Stage 31 entries and all users. Leave shared definitions intact until Phase 6. |
| data/stages/map_lines.json | Keep path and keys unchanged. |
| tests/integration/land3stage31.spec.ts | Keep the path. Add old-save and repeated-entry coverage if missing. |
| design/stage-31-plan.md | Keep the plan and point the index to it. |

**4.1** Move the entry and repair relative imports in a mechanical change. Verify no new circular dependency and no double registration. **4.2** Move the scenery with a separate change. **4.3** Split ONE, TWO and THREE into chapter files only when the split reduces reading. Put shared local helpers beside them. Keep chapter construction free of startup side effects and install exactly once through index.ts.

**Exit** — Compare step and line keys before and after. Play 30 → 31 → 32, reload at each of the six chapter boundaries, rest in the village, resume mid-chapter and inspect the turning map and photograph at desktop and phone sizes. Run Stage 30, 31, 32 and story specs. Verify the handover board still sees 31. If editing a single chapter still requires tracing earlier stages, fix that dependency before scaling up.

## 5 · Give the story one place to connect stages

1. Begin with Stages 9 onward. Retain the early door routing, boss unlock rules and square callbacks in main.ts until they have dedicated tests. Stage 9 still contains three chapters across picnic and feast.
2. Add an ordered installer in story/registry.ts. Each stage provides its stable number, first step, final step and installation function. Keep discovery for documentation separate from activation. Only explicitly connected entries ship in story order.
3. In story/transitions.ts validate unique stages and step ownership, missing targets, duplicate exits and exactly one terminal stage. Use the next entry's first step as the previous stage's external exit. Preserve chapter-local next values, replay buttons and branching puzzles.
4. Materialize cross-stage next values as strings before play begins. The current leave function saves a successor only when next is a string, even though goOn also accepts functions. Keep the terminal next absent until a successor connects.
5. Change one boundary first, then the rest in small batches. Delete each hard-coded external exit when the installer owns it. Preserve the independent expected chapter list in tests/integration/story.spec.ts. Generating both expected and actual order from the same array would hide omissions.
6. Move the entry list out of main.ts once registration order is tested. Keep startup synchronous where the current code relies on it. Avoid adding lazy loading during the move.

**Exit** — A fixture stage can be added with its own files, an installer entry and independent test expectations. Its predecessor's source stays untouched. A missing entry, broken link, disconnected stage or unintended second ending fails a check. A save at yesterday's last ending can continue after a new stage connects.

## 6 · Reduce shared content conflicts

- **Card pictures and stroke hints.** Keep lookup and rendering in play/cards.ts. Extract small definition tables from PICTURES and PARTS. Give each definition one owner per key and table. Promote reused entries to shared content before retiring a stage. Compare the complete effective key sets and stroke indices before and after. Allow the same character to have both a picture and a stroke hint.
- **Dialogue and audio.** Preserve the flat *_lines.json convention. A future path change must update src/content/content.ts, tools/voice/make_voice.py, tools/build/trial.ts, tools/handover/handover.mjs and tests/unit/lines.test.ts together. Check ordinary and slow clips by key. Maintain the intentional trial subset.
- **Land loading.** Keep separate from the folder migration. Before adding another land, reconcile src/content/land1.ts, data/stages/stages.json and tools/build/lands.ts. Test that the website and single-file build expose the intended lands without changing saved word IDs.
- **Chinese word lists.** Changes under assets/data/chinese/ remain a separate claim. No vocabulary rewrite or mass asset rename belongs in this project.

**Exit** — Adding a stage with new card art no longer requires editing a shared rendering function. Duplicate definitions fail with filenames. Existing word cards and recordings still resolve.

## 7 · Roll out and enforce

| Wave | Scope | Condition to proceed |
|---|---|---|
| A | Stage 31 only | Complete pilot checks and review one realistic chapter edit. |
| B | Stages 29 and 30, then 32 when free | Verify all neighboring links and shared journey props. |
| C | Stages 28 down to 10 in groups of two or three | Move consumers before remaining helper providers. Recheck imports and branch conflicts for each group. |
| D | Stage 9, then Stages 1–8 in small groups | Cover early doors, morning gate, boss, shadow ending and first meadow entry separately. |
| E | Stages connected during the migration | Inventory current main again. Migrate existing waiting branches after they connect. Use the template for fresh claims once handover and pilot checks pass. |

After every wave, regenerate the index, shrink legacy allowances and wait for Test game on main before starting the next shared change. Remove compatibility exports only when no connected or pending branch imports them. Add a template document showing the minimum files for a new stage. Keep a sample outside live stage discovery.

**Automation to add** — Use tools/stages/ for a path and import checker with a proposed npm run check:stages command. Run it on game changes and explicitly cover documentation-only changes with an appropriate workflow. Keep tools/handover tests in their existing workflow. Enforce unique numbers, resolvable paths, no new cross-stage imports, no shared-to-stage imports outside the installer, valid exits and index freshness. Test bad examples to prove the checks fail. Remove temporary exceptions after the last migration.

**Repository housekeeping** — Document purpose and ownership for prototypes/, research/, production/qa/, studio-tests/, docs/engine-reference/ and .claude/. Keep them out of routine stage reading. Preserve .claude/scripts/page-shot.sh, which Playwright uses. Move or delete historical files only in a separate reviewed cleanup with reference checks.

## Verification and recovery

Run from a complete checkout with media and the project's supported Node version. Use npm ci once per clean checkout. The following example targets the Stage 31 pilot.

```sh
node --test tools/handover/handover.test.mjs
npm run build
npm run test:unit
npx playwright test tests/integration/land3stage30.spec.ts tests/integration/land3stage31.spec.ts tests/integration/land3stage32.spec.ts tests/integration/story.spec.ts
```

For other changes substitute the affected specs and include consumers of shared logic. Always build before browser checks because tests/integration/player.ts verifies dist freshness. For shared startup, save, content or build changes, also run npm run build:trial and npm run test:e2e, which rebuilds the website and single-file targets. Check the trial route and a normal save independently. Follow AGENTS.md for push and CI requirements.

| Failure | Recovery |
|---|---|
| A stage disappears from handover | Pause folder moves. Restore the plan header or last working scanner. Test both layouts before retrying. |
| A waiting branch loses an import | Restore a temporary forwarding export with no duplicate registration. Track which branch still needs it. |
| A save restarts or loses progress | Halt the rollout. Preserve a copy of the failing fixture, restore the prior resolver and reproduce before attempting another migration. Never clear storage as a fix. |
| A scene or voice disappears | Restore the previous scene registration or lookup table. Check the relevant keys, build outputs and lookup order. |
| CI fails after a wave | Fix the regression before new work. If necessary revert only the affected migration commit with a new commit, preserving later stage connections and other owners' work. Never rewrite shared history. |

## Routine work after migration

**Edit** — Look up the number. Open the relevant chapter and spec. Add the dialogue or world file only when the change needs it. Run the affected checks and story test.

**Add** — Claim through handover, create a numbered folder on the stage branch, include the plan header, assign unique IDs and add independent browser coverage. At the approved connection turn, refresh main, register the stage, update the story test and index, verify normal progression and village rest, then monitor CI.

**Retire** — Inventory incoming links, shared helpers, reused content and all saved IDs including middle steps. Choose the successor or safe checkpoint explicitly. Ship and test the mapping before deleting any steps. Redirect the story, preserve word mastery and settings, check saves before, inside and after the retired chapter, and only then remove unreachable assets. Keep the retirement mapping and reserve the number. For an early door or boss also test unlock conditions.

## Completion criteria

- Every connected stage is discoverable by number and owns its implementation. No direct imports remain between stage implementations.
- A text-only puzzle edit needs no changes in another stage, startup or the story registry.
- One new stage connects without editing its predecessor. Every stage remains reachable on a normal save.
- Existing fixtures resume correctly, including retired IDs. Trial data stays separate.
- The index, handover checks, builds, unit tests, affected browser tests and full CI suite pass. No temporary compatibility exceptions remain.

**First work package** — Complete 0.1, 0.2 and 1 before moving gameplay code. The next independently useful change is 2.1, extracting the two school helpers. Reassess pilot availability after those checks pass.

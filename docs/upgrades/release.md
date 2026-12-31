# Integration queue, verification and release

[Dispatch](../parallel-upgrades.md) · [Active claims](../../STATUS.md#data-and-other-work) · [Repository rules](../../AGENTS.md) · [Earlier account plan](../accounts-and-personal-paths.md)

These are separate follow-up claims. U01–U12 can run now. An X task starts only when its applicable upstream functionality is on main, its source paths are free, and the contributor has checked its own relevant U handoff. A feature can stay dormant while another ships. Do not reserve a shared file while waiting.

## Coordination

1. Read the current status and upstream tests. Check which files actually implement the released interfaces. For each X task write the exact intended paths beside the claim before changing them. Keep adapters inside `src/upgrades/integration/xNN/` and tests in `tests/unit/upgrades/xNN/` and `tests/integration/upgrade_xNN.spec.ts`. Use the lowercase ID for NN paths, e.g. `x01`. Keep the integration handoff under `docs/upgrades/work/xNN/`.
2. Only one X task at a time edits a shared game entry point, UI host, workflow or build file. This is a coordination rule for this roadmap. It grants no rights over active claims. If another task touches that path, use its delivered interface, arrange a handoff through the repo process, or work in the private directory until free. No competing loader, listeners, configuration reader or schema.
3. Keep new behavior individually switchable at the nearest existing boundary. A disabled feature must preserve the original route and checks. A U module with no verified upstream input returns unavailable. Do not enable via a special player URL. Follow the normal Start or Continue route and preserve trial separation.
4. If a field is missing, give its existing owner an example, purpose, retention or privacy consideration and safe fallback. They own any central schema or policy changes. If a previous owner already built the functionality, record a reuse decision and add only missing verification. Do not alter another contributor's approved milestones or test fixtures.
5. Each X task lands in small verified increments, with release flags disabled until the relevant gates below pass. Read the latest stage migration after every rebase. Never add a numbered stage as an incidental part of this plan.

| Shared area | First right to edit | Follow-up change after handoff |
|---|---|---|
| Accounts, events, save payload, auth callbacks, cloud policies | A0–A5 and L1 | X01 and X03 consume published data. X05 respects exclusions. No direct cloud changes. |
| Lesson callbacks and skill evidence | L1 | X01 connects genuine choices and exercises after coordinated handoff. |
| Catalogue, goals, eligibility and mission progress | L2 and L3 | X02 adds approved content through the released extension mechanism. |
| Stages, scenery, village interactions | Stage migration and active stage owners | X03 mounts optional effects at existing safe scene boundaries. |
| Title, book and route screens | Current account and L3 owners | X04 adds supplementary components. Existing retry, privacy, account and story controls remain primary. |
| Renderer, Pages workflow, Vite and worker registration | Current deployment and migration owners | X05 is the single follow-up editor. Keep registration separate from graphics. |
| Cross-feature validation | Individual owners retain their checks | X06 adds end-to-end acceptance evidence and records limits. |

## X01

### Learning integration

**Prerequisites.** L1 event semantics and replay are verified. U01, U02 and U03 have isolated passing examples. U04 has checked pilot content or marked affected items unavailable.

1. Inspect the actual evidence contract and [answer flow](../../src/play/play.ts). Map supplied first outcomes, target ID, chosen alternative, revealed help, offered options and skill to module inputs. If chosen options are absent, enable generic practice only. Coordinate a minimal optional field with L1. Never recover a historical option from the wrong-answer count.
2. Distinguish played audio from a visible fallback, a completed blank attempt from tracing, and usage from vocabulary recognition. Ensure the existing owner captures any new scored evidence once. Reuse its retry and late-event ordering. No counter mutation on render or replay. Do not map usage onto writing to fit an existing enum.
3. Compare old and proposed output in tests over old saves, first plays, misses, retries, imported records and delayed events. Existing counters, earned words and schedules remain unchanged in compatibility mode. Present independent skill evidence separately. Future changes to the overall learned rule need explicit migration tests and a separate owner.
4. Offer read-only confusion and grammar views to later tasks. Ensure the same input in two different locales yields identical grades. Show unknown for missing history. Validate the source ID and scope on every async return.

**Pass.** Replay the three learner examples from the dispatch file with one duplicate and one out-of-order receipt. The same numeric results and mistake candidates appear. A player's old save keeps all previously earned labels. Invalid choices never create a false pair. Back out by disabling the consumers, leaving accepted events untouched.

## X02

### Activities and catalogue integration

**Prerequisites.** X01, L2 registration interface and approved bilingual pilot content. Grammar items additionally require published issue #2 mappings and suitable usage rights. Missing grammar content holds only those items. L3 is required to verify automatic daily selection.

1. Check existing pilot IDs first. Submit proposals for the optional market errand, one independent recall exercise and one mapped grammar activity. Reuse an existing activity when it already covers the objective. Do not duplicate the previous plan's water listening, writing, sign or picnic tasks.
2. Define required introduced words and readings, minimum story state, supported inputs, validated recordings, expected duration, safe cancellation, completion, version and a fallback. Verify nonempty distractors and at least one valid response. Submit eligibility facts to the existing selector. Do not adjust its weights or inject a second queue.
3. For the market errand, start after a safe hub transition, let the learner act as buyer then seller, and return to that hub. On later practice use another scene with a different reviewed object. Test that a hint cannot award unaided recall. Missing context or content should remove the offer with Continue available.
4. Run direct activity, alternative, skip, logout, pending sync, late sync and resume tests. A retired activity needs an alias or a safe return without trapping the player. Avoid duplicate progress if the optional activity is completed and the main chapter is replayed.

**Pass.** With the same story checkpoint, two learners with different evidence see different appropriate activities through L3 when eligible. One can refuse all extras and reach the same canonical next stage. Turning off an activity returns unfinished sessions to their safe boundary and preserves evidence.

## X03

### World, dialogue and companion integration

**Prerequisites.** U05–U07, compatible scene lifecycle at the target locations and a supported source of durable milestones. An existing unambiguous completion flag can drive a cosmetic prop before any new earned-state field exists. Keep high-water rewards and personal facts dormant until the upstream save contract supports them.

1. Attach visuals at safe points through the released scene lifecycle. Reuse available stage flags and verified achievement IDs. Derive dialogue eligibility without saving chat history. A new field needs the save owner's upgrade, recovery and cross-device tests. A reversible achievement must never erase an earned companion form.
2. Apply suppression in this order: protected question or drawing, essential narrative, account warning, optional display. Record no award in a render loop. Rebuild on identity and scene changes. Dispose old assets and subscriptions first. No hidden click targets, camera blockers or replay spoilers.
3. Mount the first two upgrades in the square and the market. Add the companion in a safe hub. Keep the existing boss, well, open doors, story transitions, village return and ribbon tree unchanged. Recheck any relevant [stage references](../stages.md) and sight coverage.
4. Validate across two devices and account switch. Accomplishments survive sync and replay. Returning after a break keeps earned decorations. A deleted or different identity starts clean. Test stale async callbacks and disabled effects individually.

**Pass.** Compare clean, returning and replay screenshots on phone and desktop. The restored world has distinct visuals while all required actors, labels and interactions remain visible. Verify resource counts across repeated mounts. Disabling a renderer must not delete achievement history.

## X04

### Daily story, report and explanation integration

Three separately verifiable increments share one owner for UI coordination. Do not block the first on an optional dependency of the last.

- **X04a** needs U08 and the L3 route UI. Use the existing route surface and callbacks. Add only missing narrative states. Handle unavailable missions without consuming the budget or starting another route. Verify one primary action, skip, rest, screen reader focus and return.
- **X04b** needs U09 and L1 summary access. Add a private weekly entry within the existing journey view when safe. Connect optional confusion and grammar rows only after X01 and mapped evidence. Require meaningful time coverage for minutes. Show one recommendation from L3 when present. Do not expose answers from a protected book state or show a stale account during loading.
- **X04c** needs U12, reviewed language and the established help and answer-protection mechanism. Use the companion if X03 is available. Offer a plain text version otherwise. Show pre-answer nudges only when permitted. Record help before revealing content. A late result cannot appear in a different puzzle or identity. Keep the local version available offline. No live AI provider in this release.

**Pass.** Test muted sound, small screens, VI and EN, answer at stake, dismiss and resume, rapid double tap, slow callback, offline, identity switch, empty history, keyboard use and long text. Verify one graded event per real answer. Remove any individual panel without affecting the underlying route, journal or saves.

## X05

### Mobile and offline deployment

**Prerequisites.** U10 and U11 results, a free deployment surface and a reviewed account startup contract. Ship graphics first if the offline gate is still pending. A production worker requires tested auth and recovery compatibility from the account team.

1. Integrate evidence-backed graphics settings at a safe renderer boundary. Keep test flags and existing default behavior until the presets are measured. Document restart conditions. Confirm identical interaction targets, grades, play speed and story transitions.
2. Produce folder-build-only public manifest and assets. Test the exact nested Pages path on staging with a fresh browser context. Keep the original single-file and trial builds independent. Verify install, initial download, cold offline load, pack deletion and a failed replacement. No automatic caching of a logged-in response.
3. Verify the PWA lifecycle against account and release behavior. A prior shell cannot downgrade the save schema. A worker update is deferred while dirty work exists. A completely offline first device has no right to invent an identity. Test a returning verified device, an expired login, callback redirect, pending upload, recovery state and guest switch. No auth or progress data in Cache Storage.
4. Document both rollback paths. Disable new registration and serve an update at the old worker URL that unregisters safely and clears the game's public asset caches only. Test that previously installed clients actually receive it on reconnect. Keep compatible asset versions available until older pages can leave safely. Preserve all account databases and pending uploads.

**Pass.** Attach the performance table, tested device list, exact offline scope, worker cache audit, update simulation and rollback proof. Report missing real-device or provider verification. Keep unverified deployment disabled. Do not enable reminders or background services merely because installation succeeds.

## X06

### Cross-feature acceptance and staged release

Collect results from X01–X05 and the existing A5 and L4 release leads. Reuse their cross-device, recovery and learner measurement evidence. This task covers interactions those suites do not exercise. Keep a feature-by-feature readiness table. A missing optional feature can remain disabled without stalling the existing game.

| Scenario | Start and action | Evidence to capture |
|---|---|---|
| New learner | Start normally, restore well, skip optional content | Same connected next step, no premature bonus or unwanted hint |
| Returning guest | Load synthetic old save, migrate through account flow, open report | Existing words and flags preserved, no invented attempts |
| Directed mistake | Confuse 买 and 卖 twice, retry, finish errand and later transfer prompt | Correct direction, one scored outcome per prompt, accurate weekly summary |
| Strong listening | Hear successfully, struggle with writing, mute sound | Evidence remains separate, supported alternative available |
| Late sync | Complete offline, reconnect, deliver duplicate and stale response | Same story and awards, no duplicate evidence or report hours |
| Shared phone | Switch identities while an explanation, report and companion are active | No prior nickname, suggestion, rewards, private cache or accidental uploads |
| Long absence | Resume on a different device after months | Earned scenery intact, recap grounded in facts, review stays optional |
| Stale build | Update with a pending save and interrupted pack download | No mixed assets or default save write, last verified pack available |
| Active stage work | Play the connected story in both languages with upgrades off and on | Every required transition remains reachable, trials isolated |
| Performance | Run the same walk with companion and decoration enabled and disabled | Measured cost within documented budget, no lost drawing input |

**Rollout.** Begin with synthetic local sessions. Then use isolated staging and a small opt-in pilot with reviewed content. Compare to a recorded baseline of the same tasks. Use existing metrics for later unaided recall, completion, skips and sync failures. Add manual questions about whether players understand why an errand appeared and feel free to refuse. Record sample size and uncertainty. No new tracking service.

**Stop the affected rollout** on account leakage, lost progress, duplicate grading, compromised assessment, demonstrably incorrect Chinese, blocked story progression or unsafe worker updates. Disable only the affected module where possible. Keep unsynced work intact. Reproduce with a synthetic case, add a regression test, verify rollback and then resume. Mark unresolved human and device checks honestly. Only the project owner marks approval.

## Verification

All contributors follow current [AGENTS.md](../../AGENTS.md) and the actual project configuration. Run an isolated example with a documented command. An example can live under the task's tools directory and use the existing Vite dev server on loopback. Do not add a hidden route to the shipped story. Keep local previews independent from built-game browser checks. Use the project's supported Node version.

For game changes the baseline commands are:

```sh
npm ci
npm run build
npm run build:single
npm run test:unit
npx playwright test tests/integration/story.spec.ts tests/integration/old_saves.spec.ts
```

Run every affected browser file after the same build, including newly added checks. Use `npm run build:trial` for build, media, boot and isolation changes. Follow current stage index, status and sight rules if an integration touches stages. Run the full suite before release and watch **Test game** on main for game pushes. A docs-only push does not exercise the game.

| Work | Focused existing coverage to consider alongside new tests |
|---|---|
| Exercises, mistakes, grammar | [Book](../../tests/integration/book.spec.ts), [skill](../../tests/unit/skill.test.ts), [progress](../../tests/unit/progress.test.ts), [gate](../../tests/unit/gate.test.ts) |
| Scenery, dialogue and companion | [Square](../../tests/integration/square.spec.ts), [market](../../tests/integration/market.spec.ts), [picnic](../../tests/integration/picnic.spec.ts), [meadow](../../tests/integration/meadow.ts) |
| Daily UI and report | [Journey](../../tests/integration/journey.spec.ts), [book](../../tests/integration/book.spec.ts), [old saves](../../tests/integration/old_saves.spec.ts) |
| Mobile and offline | Boot smoke, folder build on local nested path, first install and update in a real browser, single and trial isolation |

**Handoff file** in each owned docs directory:

```text
ID, owner, date, baseline and delivered commit
Scope and files changed
Command to run the example from a clean checkout
Inputs, outputs, unsupported and missing fields
Synthetic cases, commands, actual results and workflow link
Screenshots or report, languages, devices and human checks still missing
Dependencies for activation and exact next X task
How to disable safely and what evidence must survive
Remaining risks and conflicts with other work
```

Include no production learner data, IDs, private messages, credentials or screenshots of personal accounts. Distinguish fixture success, integration success, physical device checks and production evidence. Record the current phase and next task in STATUS.md. Do not mark an isolated prototype as a released game feature.

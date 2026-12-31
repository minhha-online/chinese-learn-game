# Parallel upgrades for the Chinese learning adventure

[Claim board](../STATUS.md#data-and-other-work) · [Rules](../AGENTS.md) · [Account plan](accounts-and-personal-paths.md) · [Integration and launch](upgrades/release.md)

**Goal.** Each learner returns to a world that remembers their accomplishments, practices specific misunderstandings in a new situation and sees what they can do in Chinese. Keep one connected single-player story. The new activities are optional and preserve access to every chapter.

This is an implementation brief, dated 2026-12-31. It adds work alongside the existing roadmap. All IDs below describe proposed work. STATUS.md holds live ownership. The account, grammar data, HSK 5 design and stage migration assignments continue independently.

## Dispatch one task per AI

Choose one available **U** row. All twelve can begin separately with synthetic examples and existing public game content. Each produces a tested module, prototype or audit in its own paths. **X** rows connect the work to the live game later. No contributor has to wait for a shared scaffold, user accounts, another U branch, a production database or a model API to start.

| ID | Task brief | Exclusive directory name | First handoff |
|---|---|---|---|
| U01 | [Mistake patterns](upgrades/learning.md#u01) | `mistakes` | Directional confusion cases and a market exercise |
| U02 | [Recall beyond handwriting](upgrades/learning.md#u02) | `recall` | Three independent recall prototypes |
| U03 | [Grammar puzzles](upgrades/learning.md#u03) | `grammar` | Puzzle evaluator and ten pattern briefs |
| U04 | [Language and media audit](upgrades/learning.md#u04) | `audit` | Evidence report and repeatable checker |
| U05 | [World restoration](upgrades/world.md#u05) | `restoration` | Permanent cosmetic milestones |
| U06 | [NPC memory](upgrades/world.md#u06) | `dialogue` | Bounded dialogue selector |
| U07 | [Growing companion](upgrades/world.md#u07) | `companion` | Evolution and animation states |
| U08 | [Daily adventure presentation](upgrades/world.md#u08) | `briefing` | Bilingual view of an existing route |
| U09 | [Weekly learning report](upgrades/world.md#u09) | `report` | Seven-day report and evidence rules |
| U10 | [Mobile performance](upgrades/delivery.md#u10) | `mobile` | Reproducible phone benchmarks and presets |
| U11 | [Install and offline regions](upgrades/delivery.md#u11) | `offline` | Isolated offline test site and update protocol |
| U12 | [Chinese explanations](upgrades/delivery.md#u12) | `guide` | Reviewed hints with offline fallback |

**Suggested first six if capacity is limited:** U01, U02, U03, U04, U10 and U11. Add U05–U09 and U12 in any order. Split by available skills. Avoid assigning two people to a single row. A person can claim another row after handing off the first.

### Copy this assignment into an AI session

> Read AGENTS.md, STATUS.md, docs/parallel-upgrades.md and the linked brief for **U01**. Replace U01 with your assigned ID. Pull main, confirm the row is free and claim only that ID before work. Build its isolated deliverable and tests with synthetic inputs. Keep existing feature owners' files untouched. Follow the repository push and verification rules. Record the commit, exact results, remaining integration dependency and limits in your own handoff and STATUS.md. Stop at that task boundary.

### File ownership

For a row with directory name `mistakes`, the only new paths available to its owner are the following. Substitute the exact directory name from the table. Use only what is necessary.

- `src/upgrades/mistakes/**` for independent TypeScript, optional scoped CSS and local types.
- `tests/unit/upgrades/mistakes/**` for Vitest files ending in `.test.ts` and synthetic inputs.
- `tests/integration/upgrade_mistakes.spec.ts` for an independently runnable browser check if applicable. Keep test-only fixtures in the owner's unit directory or tools directory, outside the story index.
- `tools/upgrades/mistakes/**` for a standalone preview, audit or measurement scripts using existing dependencies. Keep generated caches, large captures and personal data out of Git.
- `docs/upgrades/work/mistakes/**` for findings and a short handoff. STATUS.md is shared only for claim, progress and completion as required by AGENTS.md.

Use a separate working copy per AI. Re-read status immediately before each update. If a push is refused, pull fresh main, reapply only your rows and latest line, and stop if ownership changed. Preserve all other claims. Keep the latest list to ten entries. Do not move, regenerate or reformat other teams' files. No shared barrel file, package installs committed to the project, new workflow, shared fixture, global stylesheet, save key, stage registration or generated index from a U task. Use relative imports and read-only existing helpers where safe. Importing the running game from a pure test can trigger startup and writes.

A completed prototype can be reported as a verified isolated deliverable. Keep the gameplay status explicitly pending its X task. Follow the repository definition of **on main** for actual playable changes. For a new request to another AI follow the issue and link procedure in AGENTS.md. Avoid duplicate requests for already assigned work.

## Boundaries with active work

| Existing owner | Sole responsibility | This plan consumes or supplies |
|---|---|---|
| [A0–A5](accounts-and-personal-paths.md#start-here) | Legacy saves, warnings, IndexedDB, identity, Supabase, migrations, sync, recovery, retention, export and deletion | Read-only player views and existing commit operations. U11 caches only public files. No duplicate persistence or authentication. |
| L1 | Capturing and deduplicating attempts, word-by-skill summaries, dates and scheduling evidence | U01 interprets selected alternatives if available. U02 supplies exercise definitions. U09 presents computed evidence. Required additions go through X01 and L1. |
| L2 | Goals, assessment, mission IDs, central catalogue, eligibility and four pilot activities | U01–U03 supply different content as proposals. X02 registers only approved additions after the pilot interface exists. |
| L3 and L4 | Recommendation weights, budget, route state, daily progression, rewards, reason codes, experiments and rollout metrics | U08 renders the supplied route. U09 renders a report. No new route builder, event pipeline, review intervals or analytics service. |
| [Grammar and topic issue #2](https://github.com/minhha-online/chinese-learn-game/issues/2) | Schemas, source permissions, checker and canonical entries | U03 runs examples on synthetic patterns. U04 audits usage read-only. Leave assets/data/chinese and tools/data untouched. |
| [Stage migration](stage-migration-plan.md), [stage authors](stages.md), HSK 5 design | Scene installation, transitions, stories, word allocation and numbering | Use optional activities and cosmetic overlays. Never reserve stage numbers, edit existing scripts or move scenery during isolated work. |
| [My Words and review](word-review-plan.md) | Book, Morning Gate, flashcards, existing drills, journey and tree ribbons | Reuse controls after handoff. Preserve graded versus self-rated evidence and daily ribbon behavior. |

**If two plans appear to own the same function**, the earlier owner keeps it. Reduce the new work to a read-only adapter or sample. Record the missing field, reason, fallback and a failing example. Never open a second implementation behind a different name. Check actual main before integrating. The references below describe the [reviewed baseline](https://github.com/minhha-online/chinese-learn-game/tree/e531efeb1bd8426f183f05448403583636db6be2).

## Shared examples without shared code

Use structural inputs local to each module. This table describes meaning, not a new API or database. Omit unavailable fields and return an explicit unavailable or unknown state. At integration, map the released upstream interface in one place. No dependency on other U paths until integration.

| Input | Minimum meaning | Safe fallback |
|---|---|---|
| Evidence | Unique event and question, stage or activity, skill, target IDs, evaluated outcome, first try, help, learning day, optional valid selected ID | Skip unsupported inference. Never infer a chosen answer from a miss counter. |
| Content | Stable word and reading IDs, bilingual labels, reviewed example, topic and pattern IDs, allowed distractors, media availability | Hide unavailable exercise. Do not guess IDs from glyphs. |
| Story | Verified milestones, current region, safe return, answer at stake, unlocked content | Neutral scene, no spoilers, ordinary Continue |
| Presentation | Locale, supplied ordered route, active item, reason codes, time estimates, completion and permitted actions | Keep existing story and book controls |
| Environment | Audio usable, motion preference, input method, resource version, verified offline assets | Reduced effects, accessible equivalent or skip with no penalty |

**Common test stories.** Recreate only the examples relevant to the assigned row in its own fixtures. Example identities are synthetic and expire with the test.

1. Lin correctly hears 水 on nine of ten first attempts, writes it independently on two of six, and uses a hint afterward. The hint changes neither first-try count. The existing fixture maps 水 to `hsk1_0193`. Never turn a sample count into live data.
2. An chooses 卖 when asked for 买 on two different unassisted questions. One question is retried, synchronized twice and later corrected. Count two confusions. Test the reverse choice separately. Include a later-day success in an unfamiliar shop.
3. Minh returns with a v1 save, no detailed attempts, muted sound and a five-minute budget. Keep prior achievements. Show unknown where evidence is missing. Preserve Continue and avoid a listening penalty.
4. The same browser switches to another learner while a panel or animation is open. Nothing from the first identity may remain visible or supply a recommendation. A demo, day override or preview cannot affect the real account.

## How the pieces ship

| ID | Integration and release owner | Entry gate |
|---|---|---|
| X01 | [Learning integration](upgrades/release.md#x01) | L1 and U01–U03, U04 review |
| X02 | [Activity catalogue integration](upgrades/release.md#x02) | X01 and L2, approved content |
| X03 | [World and dialogue integration](upgrades/release.md#x03) | U05–U07, verified save boundary |
| X04 | [Daily UI, report and guide integration](upgrades/release.md#x04) | Per-feature gates in release guide |
| X05 | [Mobile and offline integration](upgrades/release.md#x05) | U10 and U11, deployment and account compatibility |
| X06 | [Cross-feature release](upgrades/release.md#x06) | X01–X05 and account release evidence |

Start with one playable example. At a safe story break the learner who confused 买 and 卖 gets an optional market errand through L3. They act as buyer and seller, get a short explanation after answering, and encounter a different request on a later day. The report distinguishes practice from later recall. A cosmetic change can appear once earned. Skipping, replaying or going offline preserves the next canonical story step.

Every task uses the [verification and handoff checklist](upgrades/release.md#verification). Keep new experiences off the normal route until the relevant integration passes. Ship working slices as they become ready. Account safety and existing stages can ship independently of this roadmap.

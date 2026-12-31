# A personal world and visible learning progress

[Dispatch and paths](../parallel-upgrades.md) · [Verification](release.md#verification) · [Existing account and route work](../accounts-and-personal-paths.md)

Build each task in its own folder with a local example and synthetic states. Provide Vietnamese and English text through the existing bilingual convention. Show Chinese only where appropriate. Use repository fonts and original artwork consistent with the current village. No new stage, story flag, route engine, save format, reward ledger or external service in these tasks. Prototype renderers must mount, refresh and dispose without owning the game loop.

## U05

### A world that remembers accomplishments · **restoration**

Read [the square](../../src/stages/square.ts), [scene installation](../../src/world/scenes.ts), [tree ribbons](../../src/game/ribbons.ts) and [stage migration](../stage-migration-plan.md). The well, doors, story props and tree already have owners. Reuse their meaning. Avoid rebuilding them or adding a competing ribbon counter.

**Design a milestone catalogue**

| Proposed visual | Evidence required in the eventual game | Limit |
|---|---|---|
| Well-side reflection or flowers | Existing well recovery completed | Preserve the dry and half-filled tutorial and any replay |
| Market awning and lantern | Verified buying and selling errand completed | Keep item labels and sign tests visible |
| Restaurant sign | Demonstrated food request in two contexts | Show only in an unlocked area |
| Animal trail | An authored animal-care action | Cosmetic until the destination exists |
| Repaired station | Completed transport objective | No new story shortcut |
| Weather banner | Correct response to a weather request | Preserve scene lighting and answer contrast |
| Merchant's seal | Verified trade mission completion | No currency or paid rewards |
| Restored village mural | A confirmed milestone of 100 retained words | Show the milestone once, never remove it after later forgetting |

**Build**

1. Implement a deterministic projection from verified achievements and current scene mode to a list of visible prop descriptors. Include stable milestone ID, compatible region, prerequisite, exclusions during puzzles, anchor name, asset cost, low-detail fallback, accessible label and one-time transition request. Treat the thresholds as pilot values. No stage mutation.
2. Prototype the well-side flowers and a market awning with local Three.js groups in an isolated preview. Show locked, newly earned, already earned, replay, night and reduced-detail states. Use placeholder anchors in the preview. Document safe live attachment points for X03 after migration. No global renderer, physics change, new collision, quest target or route.
3. Permanent unlocks need a verified high-water milestone or earned ID from the approved save boundary. A transient mastery estimate is insufficient. Existing save without proof uses base scenery. The demo receives earned IDs directly. Existing story state always wins during flashbacks and assessment. No lost rewards for absences.
4. Dispose temporary geometries and materials without destroying shared textures. Avoid duplicate registrations when switching scenes. Clear animations on leave, early cancel or identity reset. Disable celebrations during answer input and never draw a glyph that gives away a test.

**Checks.** Repeated mount and unmount returns owned resources and listeners to baseline. Duplicate achievement events create one visual. Returning after 90 days shows the same earned decoration. A fresh identity sees none. Compare screenshots at portrait phone and desktop sizes. Confirm a player can still see and reach the villager, bucket, signs and exits after X03 connects them. Hand off before/after views and the anchor list.

## U06

### Characters who remember the learner · **dialogue**

Read [the current story recap](../../src/book/journey.ts), [audio support](../../src/audio.ts) and [story resume](../../src/story/resume.ts). Build a bounded, authored dialogue selector. Keep required dialogue, names, story goals and answer-bearing lines intact.

1. Develop twelve bilingual dialogue cards, four for each of a villager, a merchant and a guide. Cover first meeting, return after an achievement, a long absence and a more complex conversation. For every card supply a stable key, speaker, safe scene, story prerequisites, introduced word IDs, optional earlier event, reading level, translation, approved audio reference or marked text fallback and spoiler exclusions.
2. Supply a pure selector that accepts known facts, current scene, elapsed learning days, introduced content, optional preferred display name and recent card keys. Prefer a specific true memory over a generic greeting when eligible. Tie-break deterministically. Rotate variants without changing the story. No session transcript or chat history required.
3. Start with a canonical fact such as the restored well. A merchant can refer to the earlier sale only when the appropriate completion exists. Never invent how long the player was away, where they live, what they said or whether they struggled. If day or achievement is unknown, choose the neutral greeting.
4. Use a safe optional nickname placeholder only if already supplied. Render plain text with length limits, no markup and no interpolation into recordings. No request for a real name. Exclude personal identifiers from test logs, sharing, cached assets and generated content.
5. Keep a level-appropriate fallback. A learner might see 你好！on a first visit or 好久不见！on a qualifying return. Supply an original longer example for review. If a word is outside the introduced set, shorten or teach explicitly. Avoid interrupting a puzzle or covering a timed prompt. Allow immediate dismissal.
6. Deliver the card selector, preview of all twelve cards and a coverage table for visible characters, conditions, audio and both interface languages. A missing speaker or audio cannot pause progress.

**Checks.** New, returning, unknown history, deleted account, changed goal, recently seen phrase, unsupported nickname characters, future story flags, clock moving backward and off-screen speaker all have safe outputs. The same verified facts produce the same allowed lines. Different identities never share a memory. Provide X03 with required fact names. Derive them from existing evidence wherever possible.

## U07

### Evolving ink companion · **companion**

Create an original small ink spirit that visually belongs in the shadow-puppet world. Its development celebrates lasting knowledge. Guidance is separate from U12's language explanations. This module renders an invitation or celebration and emits actions such as request hint or dismiss. It must never grade answers itself.

| Proposed achievement | Form | Cosmetic change |
|---|---|---|
| Before first word | Hidden or sleeping | No obstruction during the opening |
| First verified word encounter | Ink seed | Quiet emergence |
| 20 retained words | Small creature | Two expressive eyes |
| 100 retained words | Companion | Small brush tail |
| 300 retained words | Guardian | Paper collar |
| 500 retained words | Flying guardian | Folding wings |
| 1,000 retained words | Spirit | Ink halo |

1. Write a pure evolution function taking verified milestone history and available retained counts. Earn the highest supported form. Repeated visits, delayed events and importing an older checkpoint cannot issue duplicate rewards. Keep prior forms if current recall falls. Until persistent awards are supported, demonstrate with fixture IDs only.
2. Build a lightweight articulated preview with all six visible silhouettes, neutral pose, greeting, celebration, rest and optional hint invitation. Use a shared rig or geometry where helpful. Keep limb attachments coherent. Include a static icon and plain text alternative. Respect reduced motion and mute. Keep audio optional. No borrowed character assets.
3. Allow cosmetic accents based on confirmed strengths or player choice. Unknown evidence uses a neutral form. Skills and rewards remain independent. Never make a low score a punishment, remove a form after absence or require purchases.
4. Provide a suppressed state during writing, narration, live answer checks, timed missions, the book and small screens with insufficient space. A first missed attempt cannot reveal an answer. Route an explicit request to the existing help action at integration so the attempt is marked assisted exactly once.
5. Define focus behavior, one-handed dismissal and an option to hide the companion. Make room for a small explanation bubble owned by U12 without giving either module control of other panels. Reclaim resources on scene and identity changes.

**Checks.** Test every boundary at one below, equal and one above. Include 0, a jump across multiple levels, falling totals, duplicate updates, unsupported existing achievement, return after absence and a new account. Provide a six-form contact sheet or reproducible preview plus reduced-motion and small-phone views. No animation changes camera, movement, elapsed game time or hit areas. X03 owns mounting and persistence coordination.

## U08

### Today's adventure, as a story · **briefing**

The previous L3 owner builds the route and main controls. This assignment supplies a reusable optional narrative presentation of that route, including a compact recap. It must fit into the existing screen without making a second home screen or another recommendation system. If the eventual L3 view already covers a case, supply only missing copy, art or presentation states.

**Inputs and actions**

- Receive ordered items, current item, completed items, stable IDs, localized titles and reason codes, permitted actions, remaining budget, estimates and recorded rewards. Output view state and intent callbacks by ID. The caller performs Continue, start, skip, alternative or review. Never mutate the supplied route. Do not infer estimated completion time from player ability.
- Prototype three moments: a brief invitation at a safe pause, a small “next stop” view after a mission and a closing recap. Keep the main Continue action visible. Hide optional narrative when the account is loading, conflict resolution is active, the gate owns input or a graded answer is at stake.
- Example for a supplied 12-minute route: a three-minute delivery, four-minute sign repair and five-minute market visit. Supply different variants for a five-minute return and an unfinished activity from yesterday. Do not insert extra missions, change order or award an item when the route offers none.
- Explain a recommendation only using a supplied safe reason. “The merchant needs a buyer” is sufficient when the exact misunderstanding is uncertain. Never place the answer in the subtitle. In a closing recap distinguish an effort from an independent success. Permit stopping without a penalty.
- Localize actions, count words and time units in Vietnamese and English. Use a single primary action with keyboard focus, screen-reader status, clear secondary options and 44 CSS pixel touch targets where practical. Return focus when leaving. Make it usable at 320 CSS pixels wide and in phone landscape.

**Deliverables and checks.** Provide view states for empty, loading, unavailable, one mission, three missions, resumed, skipped, completed and offline with a missing activity. The parent can reject an intent or send a newer route. Debounce taps without locking the view permanently. An outdated response cannot relaunch a mission. Test long translations, motion disabled, zoom, single-handed use, keyboard-only and a canceled transition. Prove the incoming list and budget are unchanged. Send the component contract and snapshots to X04.

## U09

### Weekly report and practical abilities · **report**

Read [existing journal counts](../../src/game/journey.ts), [book presentation](../../src/book/journey.ts) and [review rules](../../src/game/review.ts). Supply an optional seven-day summary. Existing My Words and Journey remain authoritative for their current totals. A weekly report is a read-only view and never schedules practice.

| Display | Calculation and limits |
|---|---|
| Active days | Distinct learning days in the supplied seven-day window with a qualifying activity |
| Active time | Union of available active intervals, excluding pauses and overlapping sessions. Omit with no time evidence. |
| Words discovered | Distinct first-ever word encounters in the window. Imported unknown first dates stay unknown. |
| Words retained | Use a dated transition into retained if provided. Otherwise label the existing total “retained now”. |
| Grammar practiced | Count distinct mapped patterns with evaluated use. Show evidence separately from independent transfer. |
| Listening, reading, writing and use | Correct independent first attempts over eligible attempts for that dimension, with sample size. Display unknown below the upstream minimum. Never average percentages across unequal samples. |
| Frequent confusions | Up to three supplied directional examples from U01 with a reviewed explanation and private practice link if eligible |
| Practical achievements | Require demonstrated action with a matching context, such as ordering tea or following directions. Distinguish guided completion from independent use. |
| Next action | Display a valid supplied recommendation or Continue. Ranking belongs to L3. |

1. Receive a bounded, already authorized digest or synthetic facts. Deduplicate by event and question, handle multiword scoring according to L1, and filter by supplied learning-day numbers from today minus six through today inclusive. Never fetch a full account history directly. Distinguish “no data yet” from zero activity and partial history from a complete week.
2. Supply a pure summary function and a compact screen. Include an optional previous seven-day comparison only for comparable coverage and sample sizes. Label differences between percentages in percentage points. Never claim an HSK qualification based on this report.
3. Show plain language findings in VI and EN. A successful mission can support “You ordered tea in the market.” Generalize to “You can order a drink” only with independent evidence across at least two situations on different days. Treat this as a proposed pilot threshold. With no evidence, omit the statement.
4. Offer private navigation to a practice list through a callback. Clear the report on sign-out. No public badges, social sharing, grades visible on a lock screen, analytics uploads or custom data export.

**Numeric fixture.** Use days 101–107. Exclude 100 and 108. Of 10 listening first tries on day 102, 8 succeed. Of 4 on day 106, 1 succeeds. Display 9/14, approximately 64%, when coverage is complete. A repeated delivery, a later retry and one guided example must not change 9/14. Check that 10:00–10:08 and 10:05–10:12 combine to 12 active minutes. Check midnight, a timezone change, missing intervals, a legacy import, a skipped week and two users sharing a browser. Hand off sample output and evidence requirements to X04.

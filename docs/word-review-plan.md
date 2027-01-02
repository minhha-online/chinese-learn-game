# My Words, flashcards and the journey

[Beginner exploration (P3)](#p3-beginner-exploration-and-larger-maps) · [Exploration roadmap (P4–P12)](#exploration-roadmap) · [Future session instructions](#assignment-for-a-future-session)

A player who forgot 水 should be able to find it, hear it, try recalling it and return to the same scene. This should work on the day they first see it, after skipping the Morning Gate and when nothing is due.

Track ownership and status in [STATUS.md](../STATUS.md#data-and-other-work). P0 through P2 have shipped. Start the [P3 exploration follow-up](#p3-beginner-exploration-and-larger-maps) with the existing walk to the old tree.

## P0.1 My Words

- [x] Put **My Words** and **Review** beside **Continue**. Provide a book button during exploration and a **Review these words** action on the existing lesson summary. Teach the shortcut when the first word is collected. Show a helpful empty state before that.
- [x] Build the collection automatically from encountered word IDs in the current save. Search by hanzi, pinyin with or without tone marks, and Vietnamese or English meaning. Let players star words and filter by stage, starred, difficult and due. Keep different readings of the same characters separate.
- [x] Open a word to see pinyin with tones, the selected translation, audio replay and an example. Show Hán Việt in Vietnamese when available. Add existing illustrations and memory tips where available. For 水, bring back the village line 我想喝水。 Give a fallback when a recording or picture is missing.
- [x] Pause movement, timers and story input while the book is open. Restore the scene, focus and controls on close. Keep answers hidden during unassisted tests. Offer review after the question.

**Save and stage coverage.** Use the IDs from `src/game/words.ts` and records from `src/game/progress.ts`. Map the village and each connected stage to its taught words using existing stage definitions where possible. Intersect with encountered IDs and reached stages. A repeated word may appear in several lessons but counts once in My Words. Load earlier lands as needed through `src/content/content.ts`.

Older saves lack a first-stage field. Keep every known word accessible, even if its origin is unclear. Label inferred lists “Words in this stage” and leave unknown origins unassigned. Default missing favorites to empty. Preserve story checkpoints, existing IDs, skills, gate results and review dates.

**Check** — Load an older save, find a previously seen word, star it, reload and find it again. Open a stage list without revealing future vocabulary. Repeatedly opening a word must leave test results unchanged.

## P0.2 Flashcards on demand

- [x] Start a session from a word, a filtered list or a stage. Offer **Quick 5** and **Practice all**. Use fewer than five when the list is short. Allow stopping at any time.
- [x] Support hanzi → meaning and reading, meaning → hanzi, and audio → word. Hide the answer and pinyin until **Show answer**. Allow replay. Offer a text mode if audio is muted or unavailable.
- [x] Offer **Again**, **Hard**, **Good** and **Easy** after reveal. Revisit missed cards later in the session, with an option to finish even after repeated misses. End with **Retry missed** and **Back to story**.
- [x] Keep self-ratings separate from graded story attempts. For P0 use ratings to order practice only. Viewing or rating a card must never clear an escaped word, award a test pass, advance the story or consume a Morning Gate attempt.

**Check** — On the first day, practice 水 from the village. Later, open **72 Transformations** from another stage and practice its encountered words without replaying it. Repeat with zero due cards and after skipping the gate. Return to the original scene each time.

## P1.1 Daily review

- [x] Show an accurate due count next to **Review**. Offer separate shortcuts for difficult, recent and starred words. Count overlapping words once. Keep optional practice available after the queue is empty.
- [x] Share eligibility and ordering logic with `src/game/gate.ts` where appropriate. The gate fills spare places with older words, so its question count cannot serve as the due count. Keep the gate optional and preserve its daily behavior.
- [x] Reuse `review_days` in `data/config.json` (currently 1, 3, 7 and 14 days). For voluntary practice, propose **Again** for a retry and tomorrow, **Hard** for the shortest interval, **Good** for the next interval when due and **Easy** for one further step, capped at the longest interval. Persist practice timing separately from graded evidence. A later graded miss should bring the word back promptly.
- [x] Test day boundaries, missed days, repeated same-day practice and mixed gate and flashcard attempts. Returning after a long break must never block the story.

## P1.2 Journey and learning progress

- [x] Show current stage number, title, immediate objective and a short story recap. List past stages with **View words** and **Flashcards**. Keep future plot details hidden.
- [x] Extend the existing **Words you won back** card in `src/play/cards.ts` with words discovered, first-try results and **Practice missed words**. Keep **Continue** visible.
- [x] Report stage completion separately from vocabulary progress. Distinguish discovered, practicing and learned using existing evidence. Keep the current learned rule of varied tests including recall. Only label a word retained after successful unaided checks on multiple distinct days. Track that evidence explicitly before showing retention counts.
- [x] Show reading, listening and writing results where there is enough evidence. Avoid inferring accuracy from exposure counts. Add HSK and recent-word filters.

**Check** — Finishing a stage with mistakes still advances the story. The summary identifies the missed words and the journal shows the correct next objective. Replaying an easy card repeatedly cannot earn retention.

## P2 Further practice and exploration

- [x] Add tone contrasts, character confusion pairs, sentence completion and writing from memory with optional stroke-order help. Reuse words in later dialogue and puzzles.
- [x] Prototype a larger route in one existing location. Give it a recognizable landmark, an optional encounter using earlier vocabulary, a shortcut back and a clear reason to reach the next stage.
- [ ] Playtest navigation and travel time before expanding other maps. Record the result once in [P3.1](#p31).
- [x] Consider cosmetic rewards for returning to practice after the review flow works well. *(Anh Minh left the choice to Claude on 2026-12-31: one ribbon on the old tree for each day of practice, up to 24 shown. Nothing is lost by staying away.)*

## Verification for game changes

Use [the repository checks](../AGENTS.md) for each implementation task. Add unit coverage for word IDs, stage membership, old saves and scheduling. Add browser coverage on phone and desktop in Vietnamese and English, including keyboard and touch, audio off, a one-card deck and resuming mid-story. Run the build, unit tests, affected browser tests, old-save checks and the connected story test. Check that a player can find yesterday’s word and practice it without instructions.

Design references include [Pleco’s chapter categories](https://android.pleco.com/manual/310/flash.html) and [Anki’s recall and answer flow](https://docs.ankiweb.net/studying.html).

## The route prototype (P2)

A north road now runs from the fork behind the well to an old tree hung with red ribbons. Near it the player can answer one question a day about an earlier word, hear where the story goes next, or take a short way back to the well. At `walk_speed` 6.2 the walk is about 4 seconds from the well and 6 from where a visit starts. Not playtested by a person: do that before any other map grows.

## P3 Beginner exploration and larger maps

**First decision.** Can someone who knows no Chinese find a place, use a familiar word there and return to the story without another person guiding them? Test that in the village. Expand toward the river only when the walk is useful and easy to leave.

This is a proposal. P3 adds optional walks to the same story and save. Before claiming a step, check [current work](../STATUS.md#data-and-other-work), its tests and the normal game on latest main. If it already works, link the evidence here and skip the build. For partial work, reproduce the gap, extend the existing test and change only the affected behavior.

### Reuse what players already have

| Already available | What remains |
|---|---|
| [Opening and free play](../src/stages/square.ts) teach 水, 茶 and 包子. Players can carry 水, fill the well by writing, hear names at stalls and catch escaped words. | Observe the transition from guided play to choosing a destination. Keep the next story door visible. |
| [P2 tree walk and ribbons](../tests/integration/book.spec.ts) include a shortcut and one daily question. | Verify discoverability on a phone. The physical tree is separate from the later lantern secret. |
| [E07 clues](../tools/efficiency/e07b/quests.json) run in the [I03 lantern](efficiency/i03/handoff.md) with a hint, a non-walking action and an exit. | Let players walk to real landmarks using the same rules. Keep the button version accessible. |
| [Word progress](../src/game/progress.ts), [help](../src/play/play.ts), [practice](../src/missions/panel.ts) and [quick travel](efficiency/i04/handoff.md) already exist. | Reuse word IDs, help and scheduling. Keep navigation assistance separate from answer reveals. |
| [Village changes, greetings and ink companion](upgrades/work/x03/README.md) reflect progress. | Let the companion point out an errand. A villager can do this when the companion is hidden. |

### P3.1

**Find the first obstacle.** Start with the [opening test](../tests/integration/square.spec.ts) and the old tree test in `book.spec.ts`. Reproduce both on a fresh guest save and repeat from a returning save. Record the commit, input method, language, viewport, elapsed time, wrong turns and whether the next story step remains clear.

1. Watch a beginner start the well story. Note the first successful action, the first blank 水 after tracing, the second request to write from memory and entry into free play. Record exits before free play separately.
2. At rest, ask them to find the ribbon tree, look around, return to the well and continue. Let them choose whether to answer the daily question. Time finding the path separately from walking it. Check whether the shortcut is noticed.
3. Separate language, handwriting and wayfinding problems. If learners stall on the blank pad, try making the [existing stroke demonstration](../src/play/pad.ts) easier to request. If they miss the fork, test a visible ribbon there before adding a map. Change one thing at a time.

**Deliverable.** Append anonymous results and the smallest supported fix to this section. Keep scripted results separate from observations of consenting beginners on a real phone. Without testers, complete the scripted checks and prototype within the village. Leave the human check open.

#### P3.1 results, scripted (2027-01-02, from `4a38f48e`)

A script played these, not a person: it never hesitates or takes a wrong turn, so neither was measured. Phone 360 × 640 by touch in Vietnamese; desktop 1280 × 720 by keys in English.

- **Opening, fresh guest save.** Played to free play on both. Every next place was on screen or had an edge arrow. The blank 水 sheet keeps **Draw one for me** in the panel.
- **Tree walk, returning save.** Four taps up the road and about 7 seconds of walking from where a visit starts reach the tree. The short way back is offered on arrival. Nothing in the village points at the tree before the player has walked past `z = -15`.
- **First obstacle found.** On the phone the first listening test showed none of its three things in full, and one edge arrow lay under the sound button. Walking by an arrow answers on arrival, so a beginner could be marked wrong for a thing they never saw.
- **Fix.** On an upright screen that test now looks from further off, so all three are seen. Edge arrows no longer stack over the top bar ([checks](../tests/integration/exploration.spec.ts)).
- **Seen and left alone.** The sign test after it also has boards out of sight on a phone. They face the middle from opposite sides, so one view cannot read all three. Watch a beginner there before changing it.
- **Human check: open.** Nobody who knows no Chinese has tried it, and no real phone was used. The fork ribbon stays unbuilt until someone misses the fork.

### P3.2

**Tea for Two, a 60–90 second introduction.** Use the same well and tea stall as the later secret. Introduce the actions with familiar words only. Reserve the original sentences, ending and stage requirements for the lantern.

| Moment | What the player sees and does | Recovery |
|---|---|---|
| Invitation | At village rest after the well story, show two empty cups when both 水 and 茶 have been encountered and the later well secret is still locked. Offer “Help with tea” alongside the normal story route. | Decline freely. Keep the invitation at the stall for this visit. Give an escaped word and the main objective priority over markers. |
| Fetch | Hear 水. Choose where to fill the cup by walking, tapping or using a place button. At the well, water splashes into the cup. | At the bun stall, Pigsy takes a bite and asks for a drink. Replay the word or request a direction. A wrong turn leaves progress intact. |
| Deliver | Hear 茶. At the tea stall steam rises, and two characters share the drink. Offer a return to the story or another look around. | Allow a non-walking action and cancel at each step. Show a readable equivalent when muted. Support Vietnamese and English. |
| Later visit | If a word is due, offer a supported review with water and tea in a different order or context. | Let the normal review scheduler decide what is eligible. Leave the tree question available. |

**Built, on for everyone (2027-01-02).** `?tea=off` hides it. Try it on a save that has finished the well story ([code](../src/walks/tea.ts), [browser checks](../tests/integration/tea.spec.ts), [who is asked](../tests/unit/walks_offer.test.ts)). A line from Wukong, a button on the panel's edge and the tea stall's marker offer it; the companion does not point it out yet. When 水 or 茶 is due, the two are asked in the other order and the book's review of both is offered. The Chinese is the existing 水 and 茶 recordings; the Vietnamese and English are drafts. Not checked: a person, a real phone, the wording.

**Implementation.** Use one reversible switch for the new walk. Default it off during development. Share the location handling with P3.3. Use existing recordings where available and review any new wording. Keep the cup, invitation and route in memory. Seeing a label, following a hint or reaching a place earns no mastery, ribbon or graded attempt. Only the existing review flow can grade a later answer. Count prompted work as assisted.

### P3.3

**Built, on for everyone (2027-01-02).** `?clues=off` hides it. Try it: in the lantern, open a secret and press **Walk there** ([code](../src/walks/clue.ts), [browser checks](../tests/integration/clue_walk.spec.ts)). The well, the tea stall and the old tree are walked to. The bench is not in the village, so the first clue of the tree's secret keeps to its buttons. The walk stays in memory and writes nothing to the save. Not checked: a person, a real phone, the wording.

**Connect the lantern to the village.** Share [E07 actions](../src/efficiency/e07a/quest.ts) and [eligibility](../src/efficiency/i03/data.ts) across the two controls. The lantern currently pauses movement. On “Walk there”, close it, clear held input and restore movement before showing a single clue. Reopen the place buttons at the same clue on request.

- Match `well` and `tea-stall` to real village targets. Validate `bench` and `old-tree` separately. The [graph checker](../src/efficiency/e07b/check.ts) proves logical paths only. Test collision clearance and touch reachability from both directions. If a physical target is missing, retain the button path.
- Keep Stage 1 on the approach paths. The well secret also requires Stage 4 and 水 / 茶. The tree secret also requires Stage 3 and 坐 / 树. Never fake a completed stage to offer the introduction. Keep the two authored chains and their checker intact.
- On cancel, restore the original village position and objective. On reload, discard the temporary route and use the existing safe checkpoint. On account change, clear temporary state before loading the new player. Restore the camera, interaction targets and input on every exit. Visiting the tree for a clue must never set `tree_day`.

### P3.4

**Ready to run, not run (2027-01-02).** The [observer's sheet](exploration/pilot.md) has the two links, what to write down and the tables. No tester has tried it yet, so nothing is decided.

**Decide whether to expand.** For a first usability check, aim for ten consenting beginners. Alternate assignment between walking and place buttons for the same tea activity. Keep the words, hints, payoff and five-minute budget identical. Record non-starters, switches of control, hints, exits and how many voluntarily explore again.

- Aim for at least four of five walkers complete the errand in 90 seconds without human directions. Record in-game hints separately. Report actual denominators.
- Before practice the next day, use fresh prompts without help. Follow [I05](learning-efficiency.md#i05) for first unaided answers per minute, skipped items and missing follow-ups. Keep listening, reading and independent recall separate. Share the pilot notes with I05.
- A small sample can expose confusion. Repeat with more learners before claiming a learning benefit. If recall or practice time suffers, shorten the walk and repeat. Keep expansion pending until the human tree check is complete, the story is safe and results support proceeding.

### P3.5

**Grow one connected area at a time.** Start with a path from the village to a riverside landing. Show the landmark from the entrance, give the player a choice at a fork and provide a shortcut back. Let 水 fill a vessel at the landing. After Night Market, reuse 包子 and 两 for an optional order. Keep story entrances and stage unlocks unchanged.

The [village boundary](../src/world/scene.ts) has radius 30. The [pathfinder](../src/game/path.ts) searches a fixed grid spanning approximately −31 to +31 on each axis. Use linked areas with local coordinates and tested entry and return points. Test a blocked direct path so the route actually exercises obstacle avoidance. Load scenery on demand. Check repeated crossings for retained objects, duplicate listeners and misplaced companions.

Use the [M06 phone budget](mobile-app-and-offline.md#m06), including a median walking frame of at most 33 ms in Lite on the named device. Measure startup, bytes and walking before and after. Share findings with the mobile work. If the river succeeds, connect the market, then consider a forest path. Defer housing, inventory, a global clock and a full spell system until a tested activity needs them.

### Verification and rollback

Extend the existing [village](../tests/integration/square.spec.ts), [lantern](../tests/integration/efficiency_i03.spec.ts), [help and travel](../tests/integration/efficiency_i04.spec.ts) and [combined phone](../tests/integration/efficiency_i05.spec.ts) checks. Follow [repository checks](../AGENTS.md) for code changes, including the build, unit tests, affected browser tests, [old saves](../tests/integration/old_saves.spec.ts) and [story transitions](../tests/integration/story.spec.ts).

- Cover desktop keys, touch at 360 × 640, a real phone, both languages, muted sound, reduced motion and the hidden companion. Check every exit, missing targets and replay.
- Compare the save before and after an ungraded walk. Check story position, word records, escaped words, daily question, ribbons and unlocked doors. A separate graded review may record exactly one result.
- Disable the walk on any save, grading, accessibility, spoiler or story regression. Verify the original lantern, free play and Continue still work with the switch off. Log the commit, checks, observations and remaining gaps on the [work board](../STATUS.md#data-and-other-work).

## Exploration roadmap

**Goal.** Let beginners choose where to go and use the Chinese they know to find what they want. A five-minute visit should leave time to make a choice, see its effect and return to the story. A longer visit can cross several regions.

[Start with P3](#p3-beginner-exploration-and-larger-maps) · [Work board](../STATUS.md#data-and-other-work) · [Mobile roadmap](mobile-app-and-offline.md) · [Checks for every phase](#checks-for-every-phase)

P4–P12 are proposals for the existing game. P3 owns the opening, Tea for Two, physical lantern clues, the beginner pilot and the first riverside path. Finish the current P3 assignment in its own section. Keep the existing story, practice and exploration accessible on one save. P numbers identify roadmap phases. The [stage guide](stages.md) lists the numbered story stages.

| Phase | First playable result | Depends on |
|---|---|---|
| [P4](#p4) | Walk from the well to the river and onward to the market, then find the way back | P3.4 evidence and the P3.5 path |
| [P5](#p5) | Enter a tea shop and find the right object | P3.3 interactions, P4 for new regions |
| [P6](#p6) | Find a familiar villager at two times of day | P5 locations and existing X03 memory |
| [P7](#p7) | Choose a short errand using a word due for review | P3.3 and Today’s practice. P6 adds variety |
| [P8](#p8) | Solve a second environmental puzzle with a familiar character | P5 interactions and existing stage effects |
| [P9](#p9) | Follow a clue, recover a keepsake and find it in the journal | P7 clues and verified save handling |
| [P10](#p10) | Complete a market order using a chosen everyday activity | P5 and P7. P9 only for persistent items |
| [P11](#p11) | Decorate a room and revisit it with the ink companion | P5 interiors, P9 and X03 |
| [P12](#p12) | Revisit a changed region and join a replayable festival | P4 and P7. Integrate later rewards only when available |

### How to extend the plan

1. Pull current main, read [AGENTS.md](../AGENTS.md) and check the live board. Search the [stage guide](stages.md), shipped code, tests and linked plans for the same behavior. Verify it through normal play. If complete, add the evidence here and skip it. If partial, reproduce the gap and extend the existing implementation and tests.
2. Claim only the next available piece in STATUS before building. Record the shared files involved. Leave someone else’s claim intact. Hand off a specific integration need when work overlaps. Use separate working copies.
3. Build the first playable result before adding variants. Mark each piece with what players can reach, the supporting commit and tests, any missing checks and the next open task. Keep unfinished features reversible.
4. Preserve a short route to Continue, optional exploration and focused practice. Newcomers can use pictures, pinyin, audio replay and Vietnamese or English help. Reuse [per-word assistance](../src/play/play.ts) as the words become familiar. Give directions independently of language help. Keep an accessible route for players who prefer place buttons.

### P4

**Connected regions, a map and travel.** Practice understanding directions by following signs to a chosen destination. Begin with the [P3.5 landing](#p35) and extend it once. Show the next landmark before the player chooses a fork.

- **P4.1 Routes.** Connect village → riverside → market in both directions. Give the return path a recognizable feature such as the ribbon tree. Use a market entrance for exploration only when the story allows it. Keep the original stage door and ferry ending intact. Add the forest as a second branch only after the first loop works.
- **P4.2 Navigation.** Give each region and exit a stable ID, local arrival point, story requirement, return path and asset list. Reuse [scene changes](../src/world/scene.ts), [movement](../src/play/move.ts) and [local pathfinding](../src/game/path.ts). Test a detour around an obstacle. A missing destination keeps the player on safe ground.
- **P4.3 Map.** Start with a fold-out map showing the player, visited landmarks and a way home. Offer an optional minimap if players repeatedly lose the route. Let them choose a visited landmark for directions. Extend [quick travel](efficiency/i04/handoff.md) between visited, accessible places at rest. A cloud ride can provide the transition. Never skip an unanswered exercise or reveal a secret destination.

**Pass when** touch and keyboard users can find the market and return without a reset. Test a locked path, an absent offline pack, a changed objective, ten round trips, camera clearance and the [phone performance target](mobile-app-and-offline.md#m06). Verify no extra listeners, stale targets or duplicate companions after crossings.

### P5

**Objects and enterable buildings.** Help a learner connect an object, its name and its use. Start at the village tea stall. Let players enter the shop, inspect a cup, choose 水 or 茶 and bring it back outside.

- **P5.1 Inspect.** Extend the [village’s existing object interactions](../src/stages/square.ts). Map each visible prop to its stable word ID, spoken label, optional action and reach distance. Resolve readings through [My Words](../src/game/collection.ts). Show prompts only for nearby objects. Reuse the same object in later contexts without revealing a live answer.
- **P5.2 Enter and leave.** Reuse appropriate [house](../src/world/house.ts) and [kitchen](../src/world/kitchen.ts) props. Preserve the outside doorway and camera on exit. Pause ambient movement during close inspection. Add a schoolroom or workshop only when it supports another activity.

**Pass when** a muted player can identify the target, a tap on a small screen selects the intended prop, and an exit or interruption returns safely. Inspecting objects never advances a stage, clears escaped words or counts as independent recall.

**P5.1 built, on for everyone** since 2027-01-02 ([play it](https://minhha-online.github.io/chinese-learn-game/), on a save that is at rest in the village; `?look=off` hides it). Five things answer: the bucket (水), the tea table (茶), the bun stall (包子), the old tree (树) and the village gate (门). They are listed in [objects.json](../src/walks/objects.json), with their stable word IDs; the code is [look.ts](../src/walks/look.ts) and the check is [look.spec.ts](../tests/integration/look.spec.ts), on a computer and an upright phone. A tap on a thing walks there and shows the hanzi, pinyin, meaning and the thing's name, and says the word. Looking writes nothing to the save, so 树 and 门 are not added to My Words. The button to My Words is there only for a word already met. While the tea invitation stands, the tea table answers as the invitation. Not checked: a real phone, and the new Vietnamese. The well keeps its old "hear its name" marker.

**P5.2 built, on for everyone** since 2027-01-02 ([play it](https://minhha-online.github.io/chinese-learn-game/), on a save that is at rest in the village; `?shop=off` hides it). The village house beside the tea stall is the tea shop, with a 茶 sign over its door. Go in by walking to the door or by the button on the panel's edge. Inside, five things show their word (茶, 杯子, 水, 桌子, 椅子), by walking or with one button that goes from thing to thing. The tea seller asks for 茶 or 水, once a visit: pour it, take it out and set it on the tea table. The wrong drink is sent back and can be changed. Coming out puts the player at the door. Nothing is graded or saved, and closing the page inside opens the village again. The code is [shop.ts](../src/walks/shop.ts) and the check is [shop.spec.ts](../tests/integration/shop.spec.ts), on a computer and an upright phone, and with the sound off. Not checked: a real phone, and the new Vietnamese. No schoolroom or workshop yet. **P5 is then complete but for those checks.**

### P6

**Villagers, relationships and time.** Use a familiar face to practice greetings, time and location. The tea seller prepares the stall in the morning and visits the landing in the evening. A sign or another villager can tell the player where to look.

- **P6.1 Routine.** Adapt the [Stage 6 schedule rules](../src/game/day.ts) to two selectable local periods. Give each person a fallback meeting place. Pin their location during an accepted errand. Keep the original time puzzle independent. A player can change the period without waiting in real time.
- **P6.2 Memory.** Extend [existing greetings](upgrades/work/x03/README.md) and [dialogue selection](../src/upgrades/dialogue/select.ts). Let the seller remember a shared cup and offer a different short line on a later visit. Store compact event IDs only when existing progress cannot supply the fact. Review new dialogue in both help languages.

**Pass when** both schedules work offline, the person remains reachable after a time change, and switching accounts clears the previous player’s greeting. Missing a day costs no progress. A villager never interrupts a test or blocks the main route.

**P6 built, on for everyone** since 2027-01-02 ([play it](https://minhha-online.github.io/chinese-learn-game/), on a save that is at rest in the village; `?seller=off` hides it). The tea seller stands by the tea table in the morning (早上) and under the old tree in the evening (晚上). The riverside landing is not built (P3.5), so the old tree stands in for it. A button changes the time, and the village's line says where she is. A tap on her walks there and shows a greeting with pinyin and meaning. Sharing a cup is remembered in the save (`cup_shared`), and her next line asks you in for tea. During a village errand she stays at the table. Her three lines are in [cards.ts](../src/upgrades/dialogue/cards.ts) (`SELLER_CARDS`), drafts with no voice. The code is [seller.ts](../src/walks/seller.ts), the check is [seller.spec.ts](../tests/integration/seller.spec.ts). The first time comes from the clock: before 14:00 is morning. Not checked: offline on a real phone, a real account switch, and the new Vietnamese.


### P7

**Personalized errands and review.** Let a player pick a purpose for the walk. For example, a customer asks for two buns after the market story. Another player who often confuses 买 and 卖 can help the seller decide who pays.

- **P7.1 Choose.** Extend the [mission catalogue](../src/missions/catalogue.ts), [recommendations](../src/learning/recommend.ts) and [review queue](../src/game/review.ts). Filter authored templates by visited places, stage flags, met words, skill, time budget and available assets. Prefer a due or often missed word and avoid recently repeated tasks. Offer one suggestion, another option and a way to decline.
- **P7.2 Play.** Reuse [clue actions](../src/efficiency/e07a/quest.ts) for find, deliver and return. Use one instruction at a time. A wrong object prompts a helpful reaction and retry. With no suitable template, keep free exploration available. Never generate an unreviewed Chinese sentence by joining arbitrary words.
- **P7.3 Recall.** When eligible for later review, use a different context and rearrange the choices. Send only a real answer through the existing grading path. Keep navigation errors, hinted responses and independent recall distinct. Use [I05](learning-efficiency.md#i05) to compare next-day recall and voluntary replay.

**Pass when** the same history and available content produce a reproducible offer offline. Test a first visit, no due words, an unavailable speaker, an expired route, hints, interruption and repeated delivery. A completed answer is recorded once.

**P7 checked, 2027-01-02: mostly there already, as Today's practice** (the T key in the village). Nothing new was built. [missions.spec.ts](../tests/integration/missions.spec.ts) and [upgrade_x02.spec.ts](../tests/integration/upgrade_x02.spec.ts) passed, 18 tests.

- **P7.1:** [recommend.ts](../src/learning/recommend.ts) picks from due and often missed words, the goal, the minutes and what the player can do, offers one errand with its reason and one beside it, and has “Not today”.
- **P7.2:** [The village errands](../src/missions/village.ts) include fetching what is asked (水 or 茶), catching the lying sign (水, 茶, 包子) and writing 水 into the well. A wrong thing gets a reaction and another try, and walking freely stays open.
- **P7.3:** Answers go through the game's usual grading once, and hinted answers are kept apart.
- **Not there:** an order with a number (two buns), an errand that fetches, delivers and comes back, places other than the village, and the next-day comparison, which needs real players.


### P8

**Chinese abilities and environmental puzzles.** Let the world show a character’s meaning. A player who used 水 at the well can fill a dry channel to float a boat. This gives the word a new use beyond the P3 vessel.

- **P8.1 First puzzle.** Reuse [transformations](../src/stages/mountain.ts), [weather effects](../src/stages/cloud.ts) or [word combinations](../src/stages/workshop.ts) where suitable. Offer familiar characters as choices, with optional guided writing. Preview the effect and allow reset. A playful wrong effect must leave a solvable puzzle.
  P8.1 built on 2027-01-02, **on for everyone** (`?channel=off` hides it): a dry channel by the village gate with a boat stuck in it ([code](../src/walks/channel.ts), [tests](../tests/integration/channel.spec.ts)). 水 fills it and floats the boat, 茶 only wets the bottom, 火 (offered once the word was met) only smokes. Reset and going back work at any moment, and nothing is saved. Left out: guided writing, because the writing pad counts towards mastery.
- **P8.2 More uses.** After the relevant words have been taught, try 开 on a gate, 大 and 小 on a bridge piece, then 上 and 下 on a platform. Define each target’s allowed actions, prerequisites, reversible effect and safe standing point. Let players bypass optional puzzles. Keep story locks authoritative.

  P8.2 built on 2027-01-02, **on for everyone** (`?abilities=off` hides it): a garden gate for 开 and 关, a bridge stone for 大 and 小, and a lantern stand for 上 and 下, beside the channel inside the village gate ([code](../src/walks/abilities.ts), [tests](../tests/integration/abilities.spec.ts)). A thing is offered only once the character that solves it was met. The player looks from the side and never stands on what moves. Nothing is saved and no story door is touched.

**Pass when** the puzzle can be solved with touch and keys, the visible result works with sound off and reduced motion, and repeated activation or exit during motion cannot trap the player, change a story flag or award mastery.

### P9

**Treasure clues, inventory and collectibles.** Practice object names and spatial clues. Follow a familiar sign to the river, find a painted tile and inspect its name in a keepsake page linked from the [journal](../src/game/journey.ts).

- **P9.1 Find.** Reuse the lantern’s hint, alternate action and return flow. Give each treasure a stable ID, source, picture, word links and discovery condition. Keep the water cup and other temporary delivery props local to the errand.
- **P9.2 Keep.** Start with one collectible and a small view to inspect, filter and replay its name. Derive ownership from existing achievements when possible. For new permanent items, agree on versioned defaults, migration and conflict handling with the [save and sync owners](accounts-and-personal-paths.md). Grant each unique item once per player. Keep previous awards if the feature is disabled.

  P9 built on 2027-01-02, **on for everyone** (`?keepsake=off` hides it): an old sign inside the village gate says 大树后面有花, the player walks behind the old tree (or picks the place with buttons), finds a painted tile and may keep it ([code](../src/walks/keepsake.ts), [tests](../tests/integration/keepsake.spec.ts)). The journal then shows a keepsake box with the tile and its two words to hear, also with the switch off. Keeping writes one key in the save, `at.keep_tile`, so it counts once for one player; an old save has an empty box. A filter is left out until there is more than one keepsake. Not checked: two real devices and two accounts.

**Pass when** an old save opens with the expected collection, the same treasure earned offline on two devices appears once after reconciliation, and switching users reveals no other collection. Test interrupted pickup, repeat visits and missing artwork. Story items, ribbons and word grades stay independent.

### P10

**Everyday activities.** Give players a choice of ways to practice familiar nouns, quantities, actions and prices. Start with one short food order. Add one activity at a time and reuse the order format and feedback.

| Activity | First interaction | Practice and recovery |
|---|---|---|
| P10.1 Trading | Fill an order for 两个包子 at the [market](../src/stages/market.ts) | Change the quantity or buyer. Reuse the existing 买 / 卖 contrast. Keep ferry coins untouched. |
| P10.2 Cooking | Pick ingredients and arrange steps in the [kitchen](../src/stages/kitchen.ts) | Hear or read the requested action. Let the player rearrange mistakes before serving. |
| P10.3 Farming | Choose a seed, water a plot and harvest the requested amount | Vary color or count once known. Finish in one visit without waiting for a real day. |
| P10.4 Fishing | At the landing, select a catch by size or number | Use 大 or 小 once known. Offer an untimed tap or keyboard choice and release the wrong fish. |

P10.1 built on 2027-01-02, **on for everyone** (`?order=off` hides it): the player minds a bun stall in the village, a buyer asks for one, two or three 包子, and a wrong count can be put right ([code](../src/walks/order.ts), [tests](../tests/integration/order.spec.ts)). It uses its own counter in the village, so the market's story and coins are untouched. Nothing is saved or graded. Not checked: the three order sentences have no recorded voice and use the device's voice. P10.4 waits for the landing (P3.5).

P10.2 and P10.3 built on 2027-01-02, **on for everyone** (`?cook=off`, `?farm=off` hide them): a village stove where the right two things go in the pot in the order heard, and a garden plot where a seed is sown, given 水 and the asked number of 西瓜 picked, or flowers of the asked colour grown ([code](../src/walks/recipes.ts), [tests](../tests/integration/recipes.spec.ts)). The kitchen stage is untouched. Nothing is saved or graded. The order sentences use the device's voice.

**Implementation and checks.** Reuse P7 eligibility and P5 objects. Start with session-only supplies. Use P9 for a souvenir if it adds a reason to revisit. Allow direct access to each available activity so cooking never requires farming. Test out-of-order actions, an empty basket, repeated orders, interrupted play and the same word used differently the next day. Avoid rewarding repeated easy taps with learning progress.

### P11

**A personal room and the ink companion.** Practice location words by putting a collected tile on a table or beside a window. Return later to find the room as it was.

- **P11.1 Home.** Reuse P5’s doorway and P9’s ownership rules. Start with one room, three named positions and a reset option. Support tap-to-place, keyboard selection and an undo action. Store stable item and position IDs, independent of screen size. Keep the path to the door clear.
  P11.1 built on 2027-01-02, **on for everyone** (`?home=off` hides it): the house with the 家 sign is the player's room, where the painted tile of P9 goes on the table, beside the window or under the chair, with undo and putting it away ([code](../src/walks/home.ts), [tests](../tests/integration/home.spec.ts)). It saves one key, `at.home_tile`; the tile stays owned whatever happens in the room, and a place no longer known leaves it in its box. Not checked: sync between two real devices.
- **P11.2 Companion.** Extend the [ink companion](../src/upgrades/companion/evolution.ts) with an optional greeting, a request to find a familiar object and a choice of appearance from earned forms. Use its current growth rules and hide setting. A silent companion, hidden companion or short screen must leave every activity available. Optional care never decays while the player is away.
  P11.2 built on 2027-01-02, **on for everyone** (`?ink=off` hides it): in the player's room the ink companion can be greeted, asks where the chair, the window or the table is, and wears any form already earned; the choice (`at.ink_look`) also holds in the village ([code](../src/walks/ink.ts), [tests](../tests/integration/ink.spec.ts)). Its growth rules and hide setting are unchanged, and nothing decays. The questions use the device's voice.

**Pass when** room changes survive reload and supported sync, a removed asset leaves its slot recoverable, and resetting furniture preserves earned objects. Test rotation, reduced motion, an old save and a second player on the same device. Decorating and care do not change retention.

### P12

**Region progression and replayable events.** Give familiar places new reasons to visit. Start with a lantern evening drawing on the [festival scenery](../src/world/fair.ts) and [river story](../src/stages/river.ts). Show a changed landmark, let the player help one villager, then offer a short return route.

- **P12.1 Progression.** Extend P4’s region list with the story condition, visible change and one revisit activity. Start with the village, landing and market. Use [existing restoration milestones](../src/upgrades/integration/x03/village.ts) before adding any flags. Unlock later locations through the connected story. Hide future spoilers and show where to continue.
- **P12.2 Events.** Define a stable event ID, eligible regions, reviewed language, available pack, replay entry and optional keepsake. Use P7 to choose suitable words. Let a player revisit an event after the season and leave halfway. If the pack is absent, keep the usual village available.
- **P12.3 Decide what lasts.** Compare voluntary returns, time spent finding the objective and first unaided answers on a later day against an ordinary visit. Preserve a quiet version for people who prefer fewer prompts. Expand to another event only after checking accessibility, performance and recall.

**Pass when** a returning player, a new save and a player beyond the event’s story chapter all see the appropriate options. Test an offline date change, repeated entry, missing art and turning the event off mid-visit. Preserve earned items and the normal next objective.

### Checks for every phase

| Area | Required evidence before calling it ready |
|---|---|
| Learning and content | Name the target words, source IDs, taught prerequisites, intended skill, hints and what counts as an answer. Check wording, recordings and Vietnamese and English help. Keep data corrections under the existing data workflow. Report any unreviewed lines. |
| Story and controls | Play from a normal save. Check Continue, cancel, replay, backtracking, app interruption, an escaped word and an active story objective. Test a 360 × 640 viewport, landscape, keyboard, touch, muted audio and reduced motion. Keep a non-walking path and clear exits. |
| Mobile and offline | Give [M04–M05](mobile-app-and-offline.md#m04) the added scene, model, text, font, stroke and audio dependencies. Reuse shared files. Check cold offline launch and missing-pack recovery before advertising offline coverage. Follow [M06–M08](mobile-app-and-offline.md#m06) for device measurements, safe resume and controls. Record simulated and physical results separately. |
| Saves and release | Coordinate persistent state with [M02](mobile-app-and-offline.md#m02) and [M09](mobile-app-and-offline.md#m09). Test an old guest save, account switching, two-device reconciliation and disabling the feature. Reuse the existing queue, recovery and update paths. Do not change the service worker or deployment under an exploration claim. |
| Verification | Follow [AGENTS.md](../AGENTS.md) and [P3 verification](#verification-and-rollback). Extend affected unit and browser tests and check the connected story, old saves and relevant mobile cases. Record the tested commit, device, language, results, unchecked cases and rollback switch. Stop rollout on a save, grading, accessibility or story regression. |

### Assignment for a future session

> Work on the next available exploration task from this plan. Read AGENTS.md and STATUS.md on current main, keep active claims intact and verify the prerequisites. Check whether the behavior already exists. If complete, link the evidence and skip the duplicate. Otherwise claim the smallest missing piece, reuse the named systems, test it from normal play and follow the repository’s push and verification rules. Update the board with what works, what remains unverified and the next available task. Keep the mobile and exploration owners informed through the board.

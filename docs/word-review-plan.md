# My Words, flashcards and the journey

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

### P3.2

**Tea for Two, a 60–90 second introduction.** Use the same well and tea stall as the later secret. Introduce the actions with familiar words only. Reserve the original sentences, ending and stage requirements for the lantern.

| Moment | What the player sees and does | Recovery |
|---|---|---|
| Invitation | At village rest after the well story, show two empty cups when both 水 and 茶 have been encountered and the later well secret is still locked. Offer “Help with tea” alongside the normal story route. | Decline freely. Keep the invitation at the stall for this visit. Give an escaped word and the main objective priority over markers. |
| Fetch | Hear 水. Choose where to fill the cup by walking, tapping or using a place button. At the well, water splashes into the cup. | At the bun stall, Pigsy takes a bite and asks for a drink. Replay the word or request a direction. A wrong turn leaves progress intact. |
| Deliver | Hear 茶. At the tea stall steam rises, and two characters share the drink. Offer a return to the story or another look around. | Allow a non-walking action and cancel at each step. Show a readable equivalent when muted. Support Vietnamese and English. |
| Later visit | If a word is due, offer a supported review with water and tea in a different order or context. | Let the normal review scheduler decide what is eligible. Leave the tree question available. |

**Implementation.** Use one reversible switch for the new walk. Default it off during development. Share the location handling with P3.3. Use existing recordings where available and review any new wording. Keep the cup, invitation and route in memory. Seeing a label, following a hint or reaching a place earns no mastery, ribbon or graded attempt. Only the existing review flow can grade a later answer. Count prompted work as assisted.

### P3.3

**Connect the lantern to the village.** Share [E07 actions](../src/efficiency/e07a/quest.ts) and [eligibility](../src/efficiency/i03/data.ts) across the two controls. The lantern currently pauses movement. On “Walk there”, close it, clear held input and restore movement before showing a single clue. Reopen the place buttons at the same clue on request.

- Match `well` and `tea-stall` to real village targets. Validate `bench` and `old-tree` separately. The [graph checker](../src/efficiency/e07b/check.ts) proves logical paths only. Test collision clearance and touch reachability from both directions. If a physical target is missing, retain the button path.
- Keep Stage 1 on the approach paths. The well secret also requires Stage 4 and 水 / 茶. The tree secret also requires Stage 3 and 坐 / 树. Never fake a completed stage to offer the introduction. Keep the two authored chains and their checker intact.
- On cancel, restore the original village position and objective. On reload, discard the temporary route and use the existing safe checkpoint. On account change, clear temporary state before loading the new player. Restore the camera, interaction targets and input on every exit. Visiting the tree for a clue must never set `tree_day`.

### P3.4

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

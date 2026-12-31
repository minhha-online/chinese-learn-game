# Ten upgrades for more Chinese practice per minute

[Claim board](../STATUS.md#data-and-other-work) · [Working rules](../AGENTS.md) · [Earlier U and X tasks](parallel-upgrades.md) · [Integration](#integration) · [Pilot](#i05)

**Goal.** Help a learner use more Chinese in a short session and remember it on another day. Keep the adventure continuous. Preserve Start, Continue, rest in the village and the original way through every stage. Each addition is optional.

**No speaking tasks.** All responses use taps, keys, selectable text or the existing writing controls. No microphone, recording, pronunciation scoring, dubbing or speech recognition. Reuse existing Mandarin playback for listening and replay. Give muted players a reading option or a safe way out. Count the skill actually exercised.

## Dispatch

Twenty assignments can begin immediately. Each row has two independent jobs. **A** builds the behavior and a runnable example with tiny local inputs. **B** builds realistic scenarios, expected results and a checker using its own data. B can finish before A. A later integration owner connects them. The numbers express product priority, without imposing a build order.

| Upgrade | A · logic or interaction | B · examples and validation | Connect |
|---|---|---|---|
| [1. Adaptive difficulty](#e01) | **E01A** Choose an exercise for one word | **E01B** Skill histories and expected choices | [I01](#i01) |
| [2. Character construction](#e02) | **E02A** Assemble stroke groups by touch or key | **E02B** Component puzzles and stroke checks | [I02](#i02) |
| [3. Hán Việt discovery](#e03) | **E03A** Reveal readings and compare meanings | **E03B** Vietnamese examples and ambiguity checks | [I02](#i02) |
| [4. Open-ended conversations](#e04) | **E04A** Run branching text choices | **E04B** Night Market scripts and path checks | [I03](#i03) |
| [5. Contextual repetition](#e05) | **E05A** Select a fresh use for a due word | **E05B** Context families and leakage checks | [I01](#i01) |
| [6. Chinese-only immersion](#e06) | **E06A** Control assistance and reveal | **E06B** Language and help scenarios | [I04](#i04) |
| [7. Secret quests](#e07) | **E07A** Run optional clues and safe exits | **E07B** Village clues and reachability checks | [I03](#i03) |
| [8. Interactive storybooks](#e08) | **E08A** Read and revisit finished scenes | **E08B** Illustrated pages and spoiler checks | [I02](#i02) |
| [9. Adaptive boss battles](#e09) | **E09A** Build a short optional rematch | **E09B** Rosters and legal round checks | [I03](#i03) |
| [10. Speed mode](#e10) | **E10A** Shorten safe repeat actions | **E10B** Timing traces and parity checks | [I04](#i04) |

With ten contributors, give each a different A job and distribute the B jobs as people finish. With four, start E01A, E01B, E10A and E10B to measure the effect of better question choice and less waiting separately. With twenty, assign one ID per contributor. Check the live board before each assignment.

### Assignment to paste into an AI session

> Work on **E04B** in chinese-learn-game. Read AGENTS.md, STATUS.md, docs/learning-efficiency.md and the references for your row. Pull main. If the ID is free, claim only that ID in STATUS.md and push the claim before building. Use the private paths for that ID and your own synthetic inputs. Implement its deliverable, demonstrate the listed cases and follow repository checks. Push the work, verify the workflow, and record the handoff and outstanding integration in STATUS.md. Keep shared game files untouched and stop after this assignment.

Replace **E04B** with the chosen ID. For integration, follow the separate [integration instructions](#integration). This plan assigns no current owner and does not launch any sessions.

### File ownership

Use the lowercase full ID for `<id>`, for example `e04b`. Each ID owns only the following paths as needed, plus its board row and one completion entry. Each contributor uses a separate working copy.

- `src/efficiency/<id>/**` for isolated TypeScript, scoped UI and local types
- `tests/unit/efficiency/<id>/**` for Vitest files ending in `.test.ts` and fixtures
- `tools/efficiency/<id>/**` for standalone previews, data proposals and checkers
- `tests/integration/efficiency_<id>.spec.ts` for a browser check if applicable
- `docs/efficiency/<id>/**` for review notes, measurements and `handoff.md`

Use existing dependencies. E jobs may read released game sources and import side-effect-free helpers. Keep local stubs where imports would boot the game. No imports across E jobs, shared fixture files, global CSS, central export files, stage numbers, save writes, new packages or changes to game entry points. Keep Chinese proposals outside `assets/data/chinese/`. Leave data corrections to a separate data claim. Never commit player data.

Pull again before pushing. If another push lands first, reapply only your changes to fresh main and verify ownership again. Follow [AGENTS.md](../AGENTS.md) for claims and handoff. A completed E job delivers a tested module or example pack. Say explicitly that gameplay awaits integration. Keep each handoff linked from its row. Only mark a playable upgrade on main after verification through the normal story.

### How the two jobs fit together

Use a **local JSON example** with this shape in each job. The field names inside `input` and `expected` come from the specific brief. A test compares the expected fields only. A uses an independent miniature example. B exports a list of cases and checks unique case IDs, references, bounds and its stated invariants without calling A. For interaction tests, `actions` lists steps in order. For selections it can be empty.

```json
{
  "caseId": "market-eight",
  "seed": 4,
  "locale": "vi",
  "input": { "start": "offer", "coins": 8, "nodes": [
    { "id": "offer", "choices": [{ "id": "pay", "cost": 8, "next": "done" }] },
    { "id": "done", "terminal": "success" }
  ] },
  "actions": ["pay"],
  "expected": { "node": "done", "coins": 0, "outcome": "success" }
}
```

The example tests an exact payment. Full conversations add labels and more paths. At integration, adapt B cases to A in the integration owner's directory, run them against the real module and add regression coverage for disagreements. Resolve mismatches against the player outcome and existing game rules. Document any amendments in the integration handoff.

- Supply seed, clock, capabilities, unlocked content and evidence as values where needed. Do not query accounts or devices inside selectors. Unavailable evidence stays unknown. Use stable word IDs and distinguish readings. Synthetic IDs never enter a save.
- Provide Vietnamese and English instructions, feedback and accessible labels. The Vietnamese-specific exercise can be skipped in English. Leave help, exit and recovery controls available in both languages.
- Keep [L1 first-attempt semantics](../src/learning/recorder.ts). A revealed answer, hint, retry, rating, story view or self-check cannot become an independent success. A choice tests recognition. Leave unsupported outcomes ungraded. Never count a question twice.
- Treat all numbers below as proposed pilot settings. Each B owner records sources, locale, review status and unresolved language or media issues. Only reviewed examples enter the game. A disabled feature returns the original behavior.

## Upgrade briefs

### E01

**Adaptive difficulty** · A learner who reads 水 easily but struggles to write it gets appropriate writing support while reading stays challenging.

Read [skill support](../src/game/skill.ts), [pickKind](../src/game/kinds.ts), [Morning Gate](../src/game/gate.ts) and [attempts](../src/learning/events.ts).

- **E01A** takes `wordId, skill, evidence, eligibleKinds, previousKind, capabilities` and returns `kind, support, reason` or the default. Choose within an already scheduled optional practice item. Reuse support thresholds and the existing easier-after-misses and variety rules. Narrow by skill and capability first. Increase independent recall only when eligible. Preserve the host choice for sparse history or an empty pool.
- **E01B** creates at least eight histories with expected eligible sets and support levels. Include strong reading with weak writing, different readings of the same glyph, repeated event IDs, assisted success, expired evidence, consecutive misses, mute and a fresh save. Check threshold boundaries against the shipped rules.

**Pass when** the same seed gives the same result, duplicate retries cannot increase difficulty, and disabling sound never forces a listening question. Leave due dates, mastery, route ranking and U01 confusion detection with their current owners.

### E02

**Character construction** · Rebuild a character by placing parts into a frame. Explain a visible pattern and then recognize it in another character.

Read [existing stroke groups](../src/play/cards.ts), [stroke data](../src/game/words.ts) and [writing controls](../src/play/pad.ts).

- **E02A** takes `glyph, strokes, pieces, slots, acceptedLayouts` and returns `layout, solved, assisted`. Prototype tap-to-select and tap-to-place with keyboard equivalents, undo, reset, hint and a completed glyph overlay. Dragging is optional. Match authored placements and allow equivalent pieces. Keep scoring separate from handwriting.
- **E02B** prepares six puzzles spanning left/right, top/bottom and enclosure. Start with the 田 in 留 and 玉 in 国 as candidates. Map zero-based stroke groups to slots. Check bounds, overlaps, complete coverage, valid solutions and equivalent swaps. Label visual mnemonics explicitly and source any claim about radicals, meaning or pronunciation.

**Pass when** all six layouts can be rebuilt using taps alone, an invalid placement is reversible, a hint marks assistance and unavailable stroke data safely hides that item.

### E03

**Hán Việt discovery** · A learner connects a Mandarin word to its Sino-Vietnamese reading, then checks what it means in everyday Vietnamese.

Read [hanVietOf](../src/content/content.ts), [word identities](../src/game/words.ts) and [flashcards](../src/book/practice.ts).

- **E03A** takes `wordId, hanzi, pinyin, hanViet, meaning, relation, choices` and returns `step, selectedId, feedback, assisted`. Show the Chinese first, invite a match, then reveal Mandarin pinyin, Hán Việt and everyday Vietnamese in separate fields. Offer a meaning check after the reveal. Keep normal word review available when skipped.
- **E03B** proposes twelve examples with IDs and sources, including familiar matches such as 学生 / học sinh and meaning contrasts such as 国家 / quốc gia / đất nước. Include at least two cases where literal transfer misleads, plus negative fixtures for missing data and ambiguous readings. Check diacritics, duplicate options and one unambiguous answer per prompt. Flag questionable entries for Vietnamese review.

**Pass when** no inferred reading is presented as fact, ambiguous glyph-only lookups fall back to regular review, and English players can continue without a Vietnamese test. Record no Mandarin pronunciation or recall credit for a match.

### E04

**Open-ended conversations** · Negotiate a purchase at the Night Market using Chinese text choices. Let several decisions achieve the same goal.

Read [Stage 4](../src/stages/market.ts), [market lines](../data/stages/market_lines.json) and [order logic](../src/play/order.ts).

- **E04A** takes `start, coins, nodes` and choice IDs and returns `node, coins, outcome` plus available replies. Implement a bounded dialogue graph with conditions, prices, feedback, retry and exit. Show a merchant's response after each choice. Ignore stale double taps and keep the wallet inside the encounter. Use a minimal fictional shop to demonstrate.
- **E04B** authors two bilingual encounters. For an eight-coin meal, allow a seven-coin bun or bargaining a nine-coin egg down to eight. Include 多少钱？ and 太贵了！八块。 from the market. In the second encounter reverse the buyer and seller roles. Supply reviewed alternatives, label new lines, map existing playback keys and enumerate paths. Check reachable terminals, affordability and loops with no exit.

**Pass when** two distinct affordable paths work, over-budget choices receive useful feedback, and a reasonable alternative is never penalized for differing from a scripted answer. The player can leave with the main ferry balance untouched.

### E05

**Contextual repetition** · Meet a due word in a different situation. For example, use 买 at a ticket window after seeing it at the bun stall.

Read [drill generation](../src/game/drills.ts), [book exercises](../src/book/drills.ts), [existing progress](../src/game/progress.ts) and [U01–U03](upgrades/learning.md).

- **E05A** takes `wordId, skill, variants, knownIds, recentContextIds, capabilities` and returns `variantId, contextId, reason` or the host default. Filter by exact reading, unlocked vocabulary, exercise compatibility and available media. Prefer a different setting and sentence pattern. Use seeded ties and bound recent history to the supplied session.
- **E05B** builds three contrasting contexts each for four words, with stable target IDs, scene tags, required vocabulary, bilingual explanations, accepted answers and media requirements. Include a changed noun in an otherwise identical prompt as a near-duplicate. Check answer leakage, unlearned distractors, repeated patterns and multiple plausible answers.

**Pass when** fresh eligible situations win over cosmetic changes, a lone usable context still works and the selector never creates an extra review or changes a due date. E01 chooses form and E05 supplies content. Either must work alone.

### E06

**Chinese-only immersion** · Read familiar dialogue in Chinese and reveal help in place without leaving the scene.

Read [help and peek](../src/play/play.ts), [dialogue rendering](../src/play/panel.ts) and [muted fallback](../src/play/listen.ts).

- **E06A** takes `mode, baseHelp, lineType, testRestrictions, revealed, locale` and returns `showPinyin, showMeaning, canReveal, assisted`. Prototype current automatic support, Chinese with pinyin and Chinese only. Respect the host's restrictions on answers. Provide an obvious bilingual way to restore help. The default reproduces the existing automatic behavior.
- **E06B** supplies a visibility matrix for all three modes in both languages. Cover familiar and new words together, first teaching, reading questions, listening with sound lost, revealed lines, long phone text, language changes and an identity switch. Check that hidden answers are absent from accessible labels as well as visible text.

**Pass when** a learner can return to automatic help in one action, a reveal cannot count as unaided success and changing language preserves the current question. Exit, recovery, safety messages and navigation remain understandable.

### E07

**Secret quests** · Find an optional village discovery by reading a short Chinese clue. Keep the next story objective obvious.

Read [the village and old tree](../src/stages/square.ts), [movement](../src/play/move.ts) and [safe resume](../src/story/resume.ts).

- **E07A** takes `completedStages, knownIds, landmarks, clues, returnPoint` and returns `clueId, availableActions, outcome, destination`. Build a small state machine with discovery, hint, wrong landmark, find, cancel and return. Mock landmarks by ID. Give a reversible cosmetic reveal. Keep both travel and the discovery optional.
- **E07B** writes two short clue chains, one around the well and tea stall and one around the old tree. Each needs two clues, knowledge requirements, Vietnamese and English hints, an alternative accessible action and an ending. Validate reachability on a local graph with locked paths, missing props, repeated visits and interruption at each step.

**Pass when** a beginner sees no future clues, every state has an exit, an unavailable location suppresses its clue, and replays cannot award extra tree ribbons or consume the daily question. No new numbered stage.

### E08

**Interactive storybooks** · Revisit a finished chapter as illustrated Chinese pages with optional help and existing audio.

Read [Journey](../src/book/journey.ts), [stage membership](../src/book/stages.ts), [recaps](../data/recaps.json), [the shadow film](../src/stages/ending.ts) and [Stage 1 dialogue](../data/stages/mountain_lines.json).

- **E08A** takes `completedStages, pages, startPage, locale, capabilities` and returns `pageId, visibleWordIds, revealState, playbackState`. Prototype next, previous, tap a word, show meaning, replay and close. Restrict pages to verified completed material. Stop playback on close or page change. Keep position in memory for the session.
- **E08B** proposes two three-page books for Stages 1 and 4. For each page give an illustration reference or original sketch, sentence key, word IDs, bilingual meaning, completion requirement and optional playback key. Use 人很小，天很大。 as one anchor. Flag new lines for review. Check page order, references, ambiguous word boundaries and future spoilers in titles, art and alt text.

**Pass when** an unfinished stage contributes no pages, missing audio leaves a readable book, looking up a word preserves the page, and closing restores Journey without changing story progress or test scores.

### E09

**Adaptive boss battles** · Revisit the Word-Eater after Stage 8 for a short rematch focused on a particular weak skill.

Read [weakness, deal and dealAgain](../src/game/boss.ts), [the fight](../src/stages/boss.ts), [the replay lobby](../src/stages/ending.ts) and [boss vocabulary](../data/stages/boss_words.json).

- **E09A** takes `bossComplete, candidates, skillEvidence, knownIds, capabilities, priorKinds` and returns `rounds, reasons` or the existing replay option. Reuse the legal question pool and weakness ranking. Offer a focused three-question rematch with one later variation on a missed skill. Prefer an easier legal kind after repeated misses. Keep any optional grammar item behind existing eligibility checks.
- **E09B** supplies at least six rosters with candidate IDs and legal round constraints. Cover first visit, strong reading and weak writing, sound unavailable, one eligible word, all mastered and repeated misses. Check known vocabulary, legal distractors, round feasibility, variety and deterministic replay over fixed seeds.

**Pass when** the original fight and replay remain available, no illegal round can start, empty pools fall back safely and rematches never steal earned words, replay story rewards or reset the film. Use established evidence only where supported.

### E10

**Speed mode** · Spend less time on familiar instructions, repeated journeys and decorative waits while keeping comprehension time under player control.

Read [game clock](../src/main.ts), [movement](../src/play/move.ts), [motion preferences](../src/play/feel.ts), [audio](../src/audio.ts) and [flashcards](../src/book/practice.ts).

- **E10A** takes `mode, actionType, alreadySeen, required, audioActive, pendingInput, safeDestination` and returns `action, delayMs, reason`. Prototype opt-in dismissal of repeated directions, shorter cosmetic transitions and a shortcut to a previously visited safe stop. Apply only explicitly eligible actions. Preserve manual advance and reduced motion. Never multiply the global clock.
- **E10B** builds paired normal and fast traces for a first visit, repeat visit, review deck and return walk. Include audio playing, time-limited orders, handwriting, wrong-answer feedback, double taps and reload. Use a fake clock to separate required study time from avoidable waits. Compare ordered question IDs, first outcomes, rewards and final position. Report simulated savings separately from device measurements.

**Pass when** at least one repeated path saves measurable waiting, initial teaching and requested audio finish normally, and neither input windows nor question order, answer feedback, save checkpoints or rewards change. Normal mode must reproduce the original trace.

## Integration

The five I rows are follow-up work. **Start with one ready pair.** For example, E03A and E03B can enter I02 while E02 and E08 are still open. Record the upgrade, exact shared paths and relevant handoff commits on the board. Release the row between increments and list which pairs remain. Use the same private directory pattern for adapters and tests, for example `i02`.

Check the [existing ownership table](parallel-upgrades.md#boundaries-with-active-work) and [X integration queue](upgrades/release.md#coordination) first. One active editor per shared file. Existing stage, account, L and X owners keep their areas. If blocked on a shared path, leave that path alone and continue with an unblocked pair. Reuse current APIs. Request missing fields through the repository process. No new save format, duplicate scheduler, parallel analytics, separate story route or automatic enrolment in daily missions.

For each pair, run the B cases against A before connecting it. Add one reachable optional control at the listed host, behind a separate reversible switch. Keep switches off until checks pass. Exercise both states through normal Start or Continue. If the switch is turned off, close safely, preserve all earned progress and restore the original host. Test old saves, account changes and offline or missing content without persisting private session state.

### I01

**Practice selection · E01 and E05.** Connect one pair at a time inside existing optional [book practice](../src/book/drills.ts). Accept the host's scheduled target. Use E01 for a compatible kind where the host supports it, then E05 for a compatible variant. With either switch off, keep that step's host value. If neither fits, keep the original question. Check each combination against the same queue. Coordinate any new graded event with L1/X01 and any later [mission registration](../src/missions/catalogue.ts) with L2/X02. Verify that Morning Gate and the next day's schedule are unchanged for identical graded evidence.

### I02

**Book activities · E02, E03 and E08.** Add construction and Hán Việt actions only on eligible My Words entries, and a Read action only on completed Journey entries. Reuse the book's navigation, overlays and sound controls. Return focus to the opening word or chapter. Check language changes, no eligible items, interrupted playback and repeated open/close. Compare book counts and Continue before and after. Coordinate with X04 for shared screens.

### I03

**World activities · E04, E07 and E09.** With stage and X03 owners, mount one optional interaction at a time. Use a completed market revisit, a safe village stop or the post-boss lobby. Verify actual unlocks on current main. Capture the safe return before entry. On cancel, reload or missing content, restore the original story location and objective. Confirm the ferry, tree and boss rewards remain unchanged. Follow scene visibility, stage index and story rules if shared stage files change.

### I04

**Presentation controls · E06 and E10.** Add separate opt-ins at existing help and presentation controls. Default both to existing behavior. Keep preferences session-local unless a supported settings interface exists. Verify all four combinations during teaching, grading, audio replay and resume. A reveal always takes priority over a shortcut. Check reduced motion, focus order, muted playback and Vietnamese text wrapping. Coordinate UI changes with X04 and any rendering work with X05.

### I05

**Pilot and release · repeat per integrated upgrade.** Start as soon as one I01–I04 increment is verified. Keep a table per upgrade with commit, switch, test evidence, reviewer, open risks, rollback action and decision. Test other features in combination as they become ready. Align shared releases with [X06](upgrades/release.md#x06).

1. Compare equivalent five-minute sessions with the feature off and on. Match starting knowledge and difficulty, alternate order across participants and use disjoint comparable target sets. For E10 also repeat the same scripted path to isolate waiting time.
2. On the next learning day, use fresh prompts without help. Measure **unique target words answered correctly on the first unaided check per minute of the original session**. Keep recognition, independent recall and skill separate. Report the number offered, attempted, skipped and missing follow-ups. Do not equate extra taps or exposure with retention.
3. Record total session time, avoidable waiting, hints, exits and first-try accuracy alongside the primary measure. Use consenting playtesters and anonymous aggregate notes. Keep simulated, browser and physical-device results separate. A small or incomplete pilot is inconclusive.
4. Roll back on a save, scoring, spoiler, accessibility or continuation regression. Expand only when core checks pass and pilot evidence supports a benefit without worse retention. For speed mode also require less avoidable waiting. If evidence is weak, keep the feature optional and document a second test.

## Verification and handoff

For future code changes follow the [repository checks](../AGENTS.md) and [verification matrix](upgrades/release.md#verification). Start from a clean install with `npm ci`. Run the new unit cases and all affected browser tests, including each new browser file, after the same fresh build. The common checks include the following.

```sh
npm run build
npm run test:unit
npx playwright test tests/integration/story.spec.ts tests/integration/old_saves.spec.ts
```

| Area | Additional existing browser checks |
|---|---|
| Practice and reading | [Book](../tests/integration/book.spec.ts), [Journey](../tests/integration/journey.spec.ts) |
| Village and market | [Square](../tests/integration/square.spec.ts), [Market](../tests/integration/market.spec.ts) |
| Construction and rematch | [Mountain](../tests/integration/mountain.spec.ts), [Boss](../tests/integration/boss.spec.ts) |
| Help and speed | All changed hosts, plus a timed order and a writing step in both modes |

Check phone and desktop layouts, touch and keyboard, Vietnamese and English, muted and audible play, and interruption followed by Continue. Run the appropriate trial and single-file builds for delivery changes. Watch **Test game** on main after code pushes. For release, run the full suite and record physical phone and language reviews separately. A documentation check proves no gameplay result.

In `handoff.md` give the ID, author, baseline, delivered commit or link, files, one command to run the example, input and expected output, edge cases, checks and workflow link, outstanding reviews, next I task and safe fallback. Link the handoff in [STATUS.md](../STATUS.md#data-and-other-work). Keep the board's Latest list to ten entries. Leave personal approval to the owner.

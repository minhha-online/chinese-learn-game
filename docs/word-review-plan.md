# My Words, flashcards and the journey

A player who forgot 水 should be able to find it, hear it, try recalling it and return to the same scene. This should work on the day they first see it, after skipping the Morning Gate and when nothing is due.

Track ownership and status in [STATUS.md](../STATUS.md#data-and-other-work). The checklists below describe proposed work. Start with P0. Keep the adventure playable throughout.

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
- [x] Prototype a larger route in one existing location. Give it a recognizable landmark, an optional encounter using earlier vocabulary, a shortcut back and a clear reason to reach the next stage. Playtest navigation and travel time before expanding other maps.
- [x] Consider cosmetic rewards for returning to practice after the review flow works well. *(Anh Minh left the choice to Claude on 2026-12-31: one ribbon on the old tree for each day of practice, up to 24 shown. Nothing is lost by staying away.)*

## Verification for game changes

Use [the repository checks](../AGENTS.md) for each implementation task. Add unit coverage for word IDs, stage membership, old saves and scheduling. Add browser coverage on phone and desktop in Vietnamese and English, including keyboard and touch, audio off, a one-card deck and resuming mid-story. Run the build, unit tests, affected browser tests, old-save checks and the connected story test. Check that a player can find yesterday’s word and practice it without instructions.

Design references include [Pleco’s chapter categories](https://android.pleco.com/manual/310/flash.html) and [Anki’s recall and answer flow](https://docs.ankiweb.net/studying.html).

## The route prototype (P2)

A north road now runs from the fork behind the well to an old tree hung with red ribbons. Near it the player can answer one question a day about an earlier word, hear where the story goes next, or take a short way back to the well. At `walk_speed` 6.2 the walk is about 4 seconds from the well and 6 from where a visit starts. Not playtested by a person: do that before any other map grows.

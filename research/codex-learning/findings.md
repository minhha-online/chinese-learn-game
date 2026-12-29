# Will players recognize the Chinese outside the game?

**Stage 1 · Door 一 · 72 Transformations**  
A research brief and first playtest for chinese-learn-game

**First decision** — Keep the transformations, handwriting and Morning Gate. Before adding more drills, check whether the same player can read all 12 characters a week later without the village, familiar positions or answer choices. A player who always walks to the left bridge may have learned a route. A player who recognizes 二 on an unfamiliar sign has evidence of a useful reading skill.

## What the evidence supports

| Finding from published research | Practical implication for this game |
|---|---|
| [Karpicke & Roediger, 2008](https://doi.org/10.1126/science.1152408) found that continued retrieval after an initial correct answer improved delayed foreign vocabulary recall. More study alone did little in their experiment. | Give the player another chance to produce a word later, before showing help. Let an incorrect first attempt trigger feedback and another try. Record the first response separately. |
| [Kim & Webb, 2022](https://doi.org/10.1111/lang.12479) analyzed 48 second-language experiments with 3,411 learners. Spacing helped. Longer gaps had an advantage on delayed tests, and equal and expanding schedules performed similarly overall. [Cepeda et al., 2006](https://doi.org/10.1037/0033-2909.132.3.354) also found that the best gap depends on how long learners need to remember. | Keep the present review intervals as a starting point. Check who actually receives reviews. Research does not establish a universal ideal calendar for this game. |
| [Guan et al., 2011](https://doi.org/10.1037/a0023730) found that handwriting helped adult learners recognize Chinese words and link characters to meaning. Pinyin typing supported sound links. | Keep drawing from memory. Add a separate opportunity to understand a spoken word with the written answer hidden. Tracing and correct handwriting alone cannot certify listening. This study did not test the game's touch controls. |
| [Dong et al., 2019](https://doi.org/10.7717/peerj.7191) trained 60 English speakers on Mandarin tones. All groups improved and generalized to new voices and items. There was no clear generalization advantage from more talkers during training. | Start with clear audio. Try a second recording in a later check before funding a large voice library. Record confusions by word. Findings for English speakers may differ for Vietnamese learners. |

This is a targeted review of published abstracts and repository code. No learners were tested. The recommendations below are design proposals. None of these studies validates this game's exact number of activities, pass mark or review schedule.

## Where the current design can mislead us

1. **Progress has several meanings.** [progress.ts](https://github.com/minhha-online/chinese-learn-game/blob/main/src/game/progress.ts) permits a word to satisfy the learning rule on the first day. Keep that achievement. Distinguish “practiced today” from “recalled later” and display the skill demonstrated. A correct delayed choice and writing from a blank prompt tell us different things.
2. **Check credit per word.** [mountain.ts](https://github.com/minhha-online/chinese-learn-game/blob/main/src/stages/mountain.ts) includes a sign puzzle with 人, 大 and 口. The two false signs are over the giant and the person. A child could succeed by spotting duplicate labels and using elimination. [play.ts](https://github.com/minhha-online/chinese-learn-game/blob/main/src/play/play.ts) awards clean credit across the step's listed words. Test this possibility by showing 口 alone later. If the discrepancy repeats, rotate the false sign and credit the directly tested target. Retain exposure credit for the others.
3. **Coverage needs its own count.** [The gate](https://github.com/minhha-online/chinese-learn-game/blob/main/src/game/gate.ts) prioritizes due, escaped and older words across the pool. [The current settings](https://github.com/minhha-online/chinese-learn-game/blob/main/data/config.json) cap it at ten. Even a perfect gate cannot establish all twelve Stage 1 words in one visit. Keep it short. Track which assigned words still lack a delayed attempt, especially when many become due together.
4. **Check the calendar.** After qualification on day 0, punctual successful reviews with intervals of 1, 3, 7 and 14 days fall on days **1, 4, 11 and 25**. A late review shifts the next due date. The independent day-7 check below is a measurement choice. No calendar change is required.

## A small playtest after Claude finishes

**Before play** — Note any words the player already knows. If possible, recruit a beginner who has never seen the stage. A returning player's score includes prior knowledge. Record the build and date. No microphone, account or personal identifiers needed.

**During play** — Let the player explore. Mark any item solved by following a marker, memorizing position or retrying until correct. At the end ask “What helped you decide?” Record one moment they enjoyed and one where they wanted to stop. This distinguishes the desire to continue from the ability to recall.

**Next day** — Before opening the game, open check.html, select Read → meaning and answer all twelve on paper. One answer per item, no choices, then self-score. Accept equivalent meanings. Record the words missed. Let the player continue with normal reviews. Record which days they practiced.

**One week after finishing** — Repeat the same mode before the game. The first check and game reviews are additional practice. Interpret the result as retention with practice. For a cleaner one-week observation, skip the next-day check for a separate group. Never compare a reading score on one day with a writing score on another as if they measured forgetting.

**Other sessions** — Try Meaning → write on blank paper or Listen → meaning. Do one mode per sitting because the key reveals the other answers. Listening needs a local zh-CN voice. Check pronunciations with a fluent speaker before interpreting errors, especially isolated characters with multiple readings. If audio is unavailable, mark listening untested. A single spoken syllable may have many valid meanings. Use recorded phrases with familiar context for any consequential listening decision.

| Session | Date / days since play | Skill | Correct first try / attempted | Missed words | Intervening practice | Would play again? |
|---|---|---|---|---|---|---|
| First | | | | | | |
| Follow-up | | | | | | |

### What to change based on the result

- **Reads well, struggles with audio** — Keep the writing load stable. Try spoken 上 and 下 directing an object on an unfamiliar shelf. Hide text and arrows until the first response. Use a new recording for follow-up. This tests comprehension without requiring the learner to speak.
- **Plays well, struggles to read** — Move the cue. Try 一, 二 and 三 on unfamiliar numbered drawers, then ask the learner to identify the numbers in a different order. For 日 and 口, direct attention to the interior stroke after the first attempt.
- **Reads well, struggles to write** — Ask for one missed character from memory after another activity. Offer a fading guide after a miss. Keep guided attempts separate from independent recall.
- **Same word missed repeatedly** — Inspect the prompt, translation, audio and feedback before increasing repetitions. If players can answer on paper but fail in the game, test controls and timing first.
- **Scores are strong, desire to return is low** — Observe where people stop. Shorten repetitive rounds before raising difficulty. Recheck enjoyment and recall after changing one thing.

## Coverage rule for every future stage

Use the assigned word IDs for the selected curriculum as the denominator. For each ID, record introduction, three distinct directly targeted practice types including one from memory, first unassisted result, delayed date and result, and any remaining gap. Separate reading, listening and writing. Count 12/12 opportunities independently from how many a particular learner recalled. Keep any missing item visible in a review queue. Avoid blocking the story on a single hard word.

The [current Stage 1 list](https://github.com/minhha-online/chinese-learn-game/blob/main/src/stages/mountain.ts) is 人 大 小 天 上 下 口 日 月 一 二 三. The companion file checks all twelve in each mode. It is a self-check for individual words. Sentence comprehension, conversation and HSK readiness require separate evidence.

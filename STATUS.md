# Status

What is done, what is going on and what is left. Every AI reads this page first and updates it last (rules: `AGENTS.md`, "Status page").

**Status words:** `todo` nobody works on it · `doing` claimed · `blocked` waits for something · `on main` built, tested and reachable by playing from the start.
**Approved** is filled in only when the person says so.

## Going on now

| Work | Status | Who, since | What is left |
|---|---|---|---|
| Stage 84, The nurse's weather board | doing | Claude, scheduled, 2027-01-01 | Built and connected after Stage 83 (`rv_s83c_end -> rv_s84a_intro`, [plan](design/stage-84-plan.md)): the build, the unit tests, the browser tests of Stages 83 to 88 and the story test pass. Waiting for **Test game** on `main`. Its last step is `rv_s84c_end`. Not checked by a person: voice, Vietnamese and Hán Việt readings, a real phone |
| Stage 85, A relay with no runners | doing | Claude, scheduled, 2027-01-01 | Built and connected after Stage 84 (`rv_s84c_end -> rv_s85a_intro`, [plan](design/stage-85-plan.md)): the build, the unit tests, the browser tests of Stages 83 to 88 and the story test pass. Waiting for **Test game** on `main`. Its last step is `rv_s85c_end`. Not checked by a person: voice, Vietnamese and Hán Việt readings, a real phone |
| Stage 86, A forest on the wire | doing | Claude, scheduled, 2027-01-01 | Built and connected after Stage 85 (`rv_s85c_end -> rv_s86a_intro`, [plan](design/stage-86-plan.md)): the build, the unit tests, the browser tests of Stages 83 to 88 and the story test pass. Waiting for **Test game** on `main`. Its last step is `rv_s86c_end`. Not checked by a person: voice, Vietnamese and Hán Việt readings, a real phone |
| Stage 87, A river of labels | doing | Claude, scheduled, 2027-01-01 | Built and connected after Stage 86 (`rv_s86c_end -> rv_s87a_intro`, [plan](design/stage-87-plan.md)): the build, the unit tests, the browser tests of Stages 83 to 88 and the story test pass. Waiting for **Test game** on `main`. Its last step is `rv_s87c_end`. Not checked by a person: voice, Vietnamese and Hán Việt readings, a real phone |
| Stage 88, The red announcement | doing | Claude, scheduled, 2027-01-01 | Built and connected after Stage 87 (`rv_s87c_end -> rv_s88a_intro`, [plan](design/stage-88-plan.md)): the build, the unit tests, the browser tests of Stages 83 to 88 and the story test pass. Waiting for **Test game** on `main`. Its last step is `rv_s88c_end`. Not checked by a person: voice, Vietnamese and Hán Việt readings, a real phone |
| Stage 89, The survey of nobody | doing | Claude, 2026-12-31 | Built and tested on branch `claude/project-thread-0kr8dw` ([plan](design/stage-89-plan.md)), which starts from the Stage 84 branch: three chapters, 20 new words, voices. The build, the 197 unit tests and its 163 browser tests pass there. The story test was not run, as this stage is not linked yet. Waiting its turn: connects after Stage 88, whose `rv_s88c_end` must lead on to `rv_s89a_intro`; add its three chapters to the story test then. Stage 90 follows from `rv_s89c_end`. New: `src/world/survey.ts` and the figure `warden` (the village head; reuse it). It was built without the Stage 83 and 85-88 branches, so merge with care. Not checked by a person: voices, Vietnamese and Hán Việt, a real phone |
| Stage 90, A rule in the margin | doing | Claude, 2026-12-31 | Built and tested on branch `claude/project-thread-nq3ggx` ([plan](design/stage-90-plan.md)), which starts from the Stage 87 branch: three chapters, 20 new words, voices. The build, the 200 unit tests, its 177 browser tests and the story test pass there (the story test does not play this stage yet, as it is not linked). Waiting its turn: connects after Stage 89, whose `rv_s89c_end` must lead on to `rv_s90a_intro`; add its three chapters to the story test then. Stage 91 follows from `rv_s90c_end`. New: `src/world/margin.ts` and the figure `lawyer` (the village lawyer; reuse it). It was built without the Stage 84-86, 88 and 89 branches, so merge with care. Not checked by a person: voices, Vietnamese and Hán Việt, a real phone |
| Stage 91, Three tables and one task | doing | Claude, 2026-12-31 | Built and tested on branch `claude/project-thread-ziuzmb` ([plan](design/stage-91-plan.md)), which starts from the Stage 87 branch: three chapters, 20 new words, voices. The build, the 200 unit tests and the 73 story tests pass there; the story test does not include this stage, as it is not linked. Of its 174 browser tests, 60 failed in the full run (two writing steps, `rv_s91b_ink2` and `rv_s91c_ink2`, had five boards where only four exist, and some tests expected the wrong thing); all 60 passed after the fix, and the rest were not rerun. Waiting its turn: connects after Stage 90, whose `rv_s90c_end` must lead on to `rv_s91a_intro`, and `rv_s91c_end` leads on to `rv_s92a_intro`; add its three chapters to the story test then. New: the place `council` (`src/world/council.ts`). No new figure. Not checked by a person: the new voice clips by ear, the Vietnamese and Hán Việt, a real phone |
| Stage 92, A bowl for every bank | doing | Claude, 2026-12-31 | Built and tested on branch `claude/project-thread-qcjerx-stage-92` ([plan](design/stage-92-plan.md)), which starts from the Stage 88 branch: three chapters, 20 new words, voices. The build, the 198 unit tests, its 179 browser tests and the story test pass there (the story test does not play this stage yet, as it is not linked). Waiting its turn: connects after Stage 91, whose `rv_s91c_end` must lead on to `rv_s92a_intro`; add its three chapters to the story test then. Stage 93 follows from `rv_s92c_end`. New: `src/world/canteen.ts`; the cook is the figure `cook`, in the place `kitchen`. It was built without the Stage 83, 85-87 and 89-91 branches, so merge with care: `PARTS` in `src/play/cards.ts` has 适 on `main` too, so keep one. Not checked by a person: voices, Vietnamese and Hán Việt, a real phone |
| Stage 93, The day between two dates | doing | Claude, 2026-12-31 | Built and tested on branch `claude/project-thread-wv2zc9` ([plan](design/stage-93-plan.md)), which starts from the Stage 88 branch: three chapters, 20 new words, voices; its 172 browser tests passed. Waiting its turn: connects after Stage 92, whose `rv_s92c_end` must lead on to `rv_s93a_intro`; add its three chapters to the story test then. Not checked by a person: voices, Vietnamese and Hán Việt, a real phone |
| Stage 94, The two ends of a letter | doing | Claude, 2026-12-31 | Built and tested on branch `claude/project-thread-pughjx` ([plan](design/stage-94-plan.md)), which starts from the Stage 89 branch: three chapters, 20 new words, voices. The build, the 197 unit tests, its 163 browser tests and the story test pass there (after a last change to three picture boards, 88 of the 163 were run again; the story test does not play this stage yet, as it is not linked). Waiting its turn: connects after Stage 93, whose `rv_s93c_end` must lead on to `rv_s94a_intro`; add its three chapters to the story test then. Stage 95 follows from `rv_s94c_end`, which only replays for now. New: `src/world/bothends.ts` and the figure `announcer` (the radio host). Not checked by a person: voices, Vietnamese and Hán Việt, a real phone |
| Stage 95, The apology in the sorting tray | doing | Claude, 2026-12-31 | Built and tested on branch `claude/project-thread-cf1977` ([plan](design/stage-95-plan.md)), which starts from the Stage 94 branch: three chapters, 20 new words, voices. The build, the 197 unit tests and the story test pass there; of its 167 browser tests 166 passed and 1 had a wrong line in the test file, which passed after the fix together with the 39 chapter playthroughs (the others were not run again). Waiting its turn: connects after Stage 94, whose `rv_s94c_end` must lead on to `rv_s95a_intro`; add its three chapters to the story test then. Stage 96 is entered from `rv_s95c_end`. It uses the figures `announcer` and `postlady`; new: `src/world/apology.ts`, and `tools/voice/make_voice.py` says 嗯 falling (ǹg). Not checked by a person: voices, Vietnamese and Hán Việt, a real phone |
| Stage 96, A jar of rain | doing | Claude, 2026-12-31 | Built and tested on branch `claude/project-thread-x817zb` ([plan](design/stage-96-plan.md)), which starts from the Stage 92 branch: three chapters, 20 new words, voices. The build, the 203 unit tests, its 188 browser tests and the story test pass there (after a last fix to how the tests see the director, the 24 tests it concerns were run again; the story test does not play this stage yet, as it is not linked). Waiting its turn: connects after Stage 95, whose `rv_s95c_end` must lead on to `rv_s96a_intro`; add its three chapters to the story test then. Stage 97 is entered from `rv_s96c_end`, which only replays for now. New: `src/world/rainjar.ts` and the figure `matron` (the director). Its scene uses `addScene`: `src/world/scenes.ts` and its hook in `src/world/picnic.ts` are copied from `main`, so keep `main`'s copy when merging. It was built without the Stage 83, 85-87, 89-91 and 93-95 branches. Not checked by a person: voices, Vietnamese and Hán Việt, a real phone |
| Stage 97, If the line is quiet | doing | Claude, 2026-12-31 | Built and tested on branch `claude/project-thread-v29kiv` ([plan](design/stage-97-plan.md)), which starts from the Stage 91 branch: three chapters, 20 new words, voices. The build, the 205 unit tests, its 178 browser tests and the story test pass there (the story test does not play this stage yet, as it is not linked). Waiting its turn: connects after Stage 96, whose `rv_s96c_end` must lead on to `rv_s97a_intro`; add its three chapters to the story test then. Stage 98 follows from `rv_s97c_end`, which only replays for now. New: `src/world/firststation.ts`, added through `addScene` (its props are named `s97_…`), so `src/world/picnic.ts` changes only by the commit from `main` that brings `addScene`. It uses the figures `reporter` and `graduate`. It was built without the Stage 84-86, 88-90 and 92-96 branches: join `src/play/cards.ts` (a key in `PARTS` may be there twice) and `src/game/holds.ts` when connecting. Not checked by a person: voices, Vietnamese and Hán Việt, a real phone |
| Stage 98, The extra copy | doing | Claude, 2026-12-31 | Built and tested on branch `claude/project-thread-wwoydk` ([plan](design/stage-98-plan.md)), which starts from the Stage 93 branch: three chapters, 20 new words, voices. The build, the 201 unit tests, its 168 browser tests and the story test pass there (after the last fixes, the 40 tests they concern were run again; the story test does not play this stage yet, as it is not linked). Waiting its turn: connects after Stage 97, whose `rv_s97c_end` must lead on to `rv_s98a_intro`; add its three chapters to the story test then. Stage 99 is entered from `rv_s98c_end`, which only replays for now. New: `src/world/dispatch.ts` and the figures `dispatcher`, `hiker` and `cyclist`. Its scene uses `addScene`: `src/world/scenes.ts` and its hook in `src/world/picnic.ts` are copied from `main`, so keep `main`'s copy when merging. It was built without the Stage 89-92 and 94-97 branches, among others. Not checked by a person: voices, Vietnamese and Hán Việt, a real phone |
| Stage 99, The race with two finish lines | doing | Claude, 2026-12-31 | Built and tested on branch `claude/project-thread-h3nqvd` ([plan](design/stage-99-plan.md)), which starts from the Stage 95 branch: three chapters, 20 new words, voices. The build, the 197 unit tests and the story test pass there; its browser tests ran with the story test (236 of 238 passed, 2 found the couriers hidden in one scene), and after the fixes the tests they concern were run again and passed. The story test does not play this stage yet, as it is not linked. Waiting its turn: connects after Stage 98, whose `rv_s98c_end` must lead on to `rv_s99a_intro`; add its three chapters to the story test then. Stage 100 is entered from `rv_s99c_end`, which only replays for now. New: `src/world/tworoutes.ts` and the figures `nightcourier` and `graduate` (the second copied from the Stage 87 branch). It was built without the Stage 88-93 and 96-98 branches, among others. Not checked by a person: voices, Vietnamese and Hán Việt, a real phone |
| Stage 100, A hundred voices | doing | Claude, 2026-12-31 | Built and tested on branch `claude/project-thread-kkj104` ([plan](design/stage-100-plan.md)), which starts from the Stage 96 branch: three chapters, 20 new words, voices. The build, the 204 unit tests, its 191 browser tests and the story test pass there (2 of the 191, on the two readings of 为, passed after their setup was fixed; the story test does not play Stage 100 yet). Built without Stages 83, 85–87, 89–91, 93–95 and 97–99. Waiting its turn: connects after Stage 99, whose `rv_s99c_end` must lead on to `rv_s100a_intro`; add its three chapters to the story test then. Stage 101 is entered from `rv_s100c_end`, which only replays the stage for now. New files: `src/stages/land4stage100.ts`, `src/world/hundredvoices.ts` (installed with `addScene`), `data/stages/hundredvoices_lines.json`. It also changes `tools/voice/make_voice.py`, so that 为 wéi and 计划 are read right. Not checked by a person: voice, Vietnamese and Hán Việt, the look on a real phone |
| Stage 101, The echo in the wire | doing | Claude, 2026-12-31 | Built and tested on branch `claude/project-thread-kui7oc` ([plan](design/stage-101-plan.md)), which starts from the Stage 97 branch: three chapters, 20 new words, voices. The build, the 206 unit tests and the story test pass there; all 171 of its browser tests passed, after fixes and re-runs of the ones that failed. The story test does not play this stage yet, as it is not linked. Waiting its turn: connects after Stage 100, whose `rv_s100c_end` must lead on to `rv_s101a_intro`; add its three chapters to the story test then. Stage 102 is entered from `rv_s101c_end`, which only replays for now. New: `src/world/circuit.ts` and the figure `operator` (copied from the Stage 85 branch). It was built without the Stage 92-96 and 98-100 branches, among others. Not checked by a person: voices, Vietnamese and Hán Việt, a real phone |
| Stage 102, Lanterns on the night shift | doing | Claude, 2026-12-31 | Built and tested on branch `claude/project-thread-gj4txb` ([plan](design/stage-102-plan.md)), which starts from the Stage 97 branch: three chapters, 20 new words, voices. The build, the 206 unit tests, its 176 browser tests and the story test pass there (the story test does not play this stage yet, as it is not linked). Waiting its turn: connects after Stage 101, whose `rv_s101c_end` must lead on to `rv_s102a_intro`; add its three chapters to the story test then. Stage 103 follows from `rv_s102c_end`, which only replays for now. New: `src/world/nightdock.ts`, added through `addScene` (its props are named `s102_…`); it uses small painters that this branch exports from Stage 97's `src/world/firststation.ts`, so keep those exports when merging. It uses the figures `villager` (the ferryman) and `likeness` (Xiaoman). It was built without the branches of Stages 84-86, 88-90, 92-96 and 98-101: join `src/play/cards.ts`, `src/game/holds.ts` and `tools/voice/make_voice.py` by hand. Not checked by a person: voices, Vietnamese and Hán Việt, a real phone |
| Stage 103, A letter addressed to you | doing | Claude, 2026-12-31 | Built and tested on branch `claude/project-thread-acdfuv` ([plan](design/stage-103-plan.md)), which starts from the Stage 98 branch: three chapters, 17 new words, voices. The build and the 201 unit tests pass there, and so do its browser tests (after the last fixes only the tests they concern were run again). The story test was not run, as the stage is not linked yet. Waiting its turn: connects after Stage 102, whose `rv_s102c_end` must lead on to `rv_s103a_intro`; add its three chapters to the story test then. It ends Land 4: `rv_s103c_end` shows how many of the 997 words are learned, offers practice for missing ones, leads nowhere else and can be replayed. New: `src/world/lastwell.ts` (uses `addScene`); no new figures. Not checked: the voices, the Vietnamese, a real phone, how long it takes a person |
| Stage 104, A boat in a boot | doing | Claude, 2026-12-31 | Waiting its turn: connects after Stage 103. Built and tested on branch `claude/project-thread-l27gaz` ([plan](design/stage-104-plan.md)), which starts from the Stage 103 branch: three chapters, 20 new HSK 5 words, voices. The build, the 201 unit tests and its 175 browser tests pass there (after fixes, only the tests they concern were run again). The story test and the full **Test game** were not run, and nobody has played it by hand or listened to the voices. To connect: lead Stage 103's `rv_s103c_end` on to `l5s104a_intro`, and run `npm run index:stages`. It makes the game load Land 5 (`data/stages/stages.json`, `src/content/land1.ts`), and its shared changes are in `src/play/cards.ts`, `src/game/holds.ts`, `tools/voice/make_voice.py` and three test files |

## Stages

| Stage | Status | Approved | What is left |
|---|---|---|---|
| 1, 72 Transformations | on main | - | |
| 2, Cloud Road | on main | - | |
| 3, Pigsy's House | on main | - | |
| 4, Night Market | on main | - | |
| 5, Lightning Workshop | on main | - | |
| 6, The Stuck Day | on main | - | |
| 7, Who Ate the Egg? | on main | - | |
| 8, Boss and the shadow movie | on main | - | |
| 9, The Festival of Returning Lanterns | on main | - | |
| 10, The Child With No Name | on main | - | |
| 11, Lost at the Festival | on main | - | |
| 12, The Costume Shop | on main | - | |
| 13, The Night School | on main | - | |
| 14, Who will you become? | on main | - | Not checked by a person: voice, Vietnamese and 16 Hán Việt readings, a real phone |
| 15, The sick dragon | on main | - | It follows Stage 14. Not checked by a person: voice, Vietnamese, a real phone |
| 16, The broken clock | on main | - | Not checked by a person: voice, Vietnamese, a real phone |
| 17, The phone call home | on main | - | Not checked by a person: voice, Vietnamese and 13 Hán Việt readings, a real phone, and the step from Stage 16, which the person checks now that Stage 18 is finished |
| 18, The lanterns return | on main | - | Not checked by a person: voice and song, Vietnamese and 9 Hán Việt readings, a real phone |
| 19, The stop that ran away | on main | - | Not checked by a person: voice, Vietnamese and 20 Hán Việt readings, a real phone |
| 20, A door with two outsides | on main | - | Not checked by a person: voice, Vietnamese and 20 Hán Việt readings, a real phone |
| 21, The hotel in the luggage rack | on main | - | Not checked by a person: voice (来 and 去 are spoken lightly after another verb, though the word list writes their full tone), Vietnamese and 20 Hán Việt readings, a real phone |
| 22, The pupil too big for the photograph | on main | - | Not checked by a person: voice, Vietnamese and 20 Hán Việt readings, a real phone |
| 23, First place, empty seats | on main | - | Not checked by a person: voice, Vietnamese and 20 Hán Việt readings, a real phone |
| 24, Noodles as long as the road | on main | - | Not checked by a person: voice, Vietnamese and 20 Hán Việt readings, a real phone |
| 25, The minute that went missing | on main | - | Not checked by a person: voice, Vietnamese and 20 Hán Việt readings, a real phone |
| 26, The first driver's kitchen | on main | - | Not checked by a person: voice (above all 过 alone, guo and guò), Vietnamese and 20 Hán Việt readings, a real phone |
| 27, Ten thousand journeys | on main | - | Not checked by a person: voice, Vietnamese and Hán Việt readings, a real phone |
| 28, One more minute | on main | - | Not checked by a person: voice, Vietnamese and 18 Hán Việt readings, a real phone |
| 29, The letter that came back | on main | - | Not checked by a person: voice, Vietnamese and 20 Hán Việt readings, a real phone |
| 30, Yesterday's train | on main | - | Not checked by a person: voice, Vietnamese and 20 Hán Việt readings, a real phone |
| 31, North on the back | on main | - | Not checked by a person: voice, Vietnamese and Hán Việt readings, a real phone |
| 32, The crossing that never ends | on main | - | Not checked by a person: voice, Vietnamese and Hán Việt readings, a real phone |
| 33, Room zero | on main | - | Not checked by a person: voice, Vietnamese and Hán Việt readings, a real phone |
| 34, A house in a suitcase | on main | - | Not checked by a person: voice, Vietnamese and Hán Việt readings, a real phone |
| 35, Dinner for an empty chair | on main | - | Not checked by a person: voice, Vietnamese and Hán Việt readings, a real phone |
| 36, A cake by the half kilo | on main | - | Not checked by a person: voice, Vietnamese and Hán Việt readings, a real phone |
| 37, The coat with nobody in it | on main | - | Not checked by a person: voice, Vietnamese and Hán Việt readings, a real phone |
| 38, The panda's second shadow | on main | - | Not checked by a person: voice, Vietnamese and Hán Việt readings, a real phone |
| 39, Four seasons before lunch | on main | - | Not checked by a person: voice, Vietnamese and Hán Việt readings, a real phone |
| 40, The class that never graduates | on main | - | Not checked by a person: voice, Vietnamese and Hán Việt readings, a real phone |
| 41, The borrowed ending | on main | - | Not checked by a person: voice, Vietnamese and Hán Việt readings, a real phone |
| 42, The other winner | on main | - | Not checked by a person: voice, Vietnamese and Hán Việt readings, a real phone |
| 43, The visitor's toothbrush | on main | - | Not checked by a person: voice, Vietnamese and Hán Việt readings, a real phone |
| 44, A laugh behind the lens | on main | - | Not checked by a person: voice, Vietnamese and Hán Việt readings, a real phone |
| 45, Two sisters, one sleeve | on main | - | Not checked by a person: voice, Vietnamese and Hán Việt readings, a real phone |
| 46, Everyone was there | on main | - | Not checked by a person: voice, Vietnamese and Hán Việt readings, a real phone |
| 47, The name on the list | on main | - | Not checked by a person: voice, Vietnamese and Hán Việt readings, a real phone |
| 48, The guest nobody announced | on main | - | Not checked by a person: voice, Vietnamese and Hán Việt readings, a real phone |
| 49, The quiet bank | on main | - | Not checked by a person: voice, Vietnamese and Hán Việt readings, a real phone |
| 50, A class of twenty-one | on main | - | Not checked by a person: voice, Vietnamese and Hán Việt readings, a real phone |
| 51, The line under the picture | on main | - | Not checked by a person: voice, Vietnamese and Hán Việt readings, a real phone |
| 52, The invitation that can say no | on main | - | Not checked by a person: voice, Vietnamese and Hán Việt readings, a real phone |
| 53, One second after | on main | - | Not checked by a person: voice, Vietnamese and Hán Việt readings, a real phone |
| 54, The print that walks | on main | - | Not checked by a person: voice, Vietnamese and Hán Việt readings, a real phone |
| 55, A village under a dot | on main | - | Not checked by a person: voice, Vietnamese and Hán Việt readings, a real phone |
| 56, The bus with no last stop | on main | - | Not checked by a person: voice, Vietnamese and Hán Việt readings, a real phone |
| 57, Sixty seconds to the hour | on main | - | Not checked by a person: voice, Vietnamese and Hán Việt readings, a real phone |
| 58, The circular detour | on main | - | Not checked by a person: voice, Vietnamese and Hán Việt readings, a real phone |
| 59, The suitcase in the sky | on main | - | Not checked by a person: voice, Vietnamese and Hán Việt readings, a real phone |
| 60, Twenty keys and no guests | on main | - | Not checked by a person: voice, Vietnamese and Hán Việt readings, a real phone |
| 61, Return to nobody | on main | - | Not checked by a person: voice, Vietnamese and Hán Việt readings, a real phone |
| 62, The waterfall on a stamp | on main | - | Not checked by a person: voice, Vietnamese and Hán Việt readings, a real phone |
| 63, Rain on a dry day | on main | - | Not checked by a person: voice, Vietnamese and Hán Việt readings, a real phone |
| 64, Breakfast at midnight | on main | - | Not checked by a person: voice, Vietnamese and Hán Việt readings, a real phone |
| 65, The missing flavour | on main | - | Not checked by a person: voice, Vietnamese and Hán Việt readings, a real phone |
| 66, Two prices for one packet | on main | - | Not checked by a person: voice, Vietnamese and Hán Việt readings, a real phone |
| 67, The weight of a shadow | on main | - | Not checked by a person: voice, Vietnamese and Hán Việt readings, a real phone |
| 68, The press that works overtime | on main | - | Not checked by a person: voice, Vietnamese and Hán Việt readings, a real phone |
| 69, Read that line again | on main | - | Not checked by a person: voice, Vietnamese and Hán Việt readings, a real phone |
| 70, The witness in the mirror | on main | - | Not checked by a person: voice, Vietnamese and Hán Việt readings, a real phone |
| 71, A family of postmarks | on main | - | Not checked by a person: voice, Vietnamese and Hán Việt readings, a real phone |
| 72, A toast with an empty glass | on main | - | Not checked by a person: voice, Vietnamese and Hán Việt readings, a real phone |
| 73, A bell in a dream | on main | - | Not checked by a person: voice, Vietnamese and Hán Việt readings, a real phone |
| 74, The child after the bell | on main | - | Not checked by a person: voice, Vietnamese and Hán Việt readings, a real phone |
| 75, Two ways to say home | on main | - | Not checked by a person: voice, Vietnamese and Hán Việt readings, a real phone |
| 76, The exam nobody failed | on main | - | Not checked by a person: voice, Vietnamese and Hán Việt readings, a real phone |
| 77, An interview with a machine | on main | - | Not checked by a person: voice, Vietnamese and Hán Việt readings, a real phone |
| 78, The form with no second line | on main | - | Not checked by a person: voice, Vietnamese and Hán Việt readings, a real phone |
| 79, A story with two authors | on main | - | Not checked by a person: voice, Vietnamese and Hán Việt readings, a real phone |
| 80, A score across the river | on main | - | Not checked by a person: voice, Vietnamese and Hán Việt readings, a real phone |
| 81, Applause in an empty hall | on main | - | Not checked by a person: voice, Vietnamese and Hán Việt readings, a real phone |
| 82, The extra actor | on main | - | Not checked by a person: voice, Vietnamese and Hán Việt readings, a real phone |
| 83, The station that hears itself | on main | - | Not checked by a person: voice, Vietnamese and Hán Việt readings, a real phone |
| 84, The nurse's weather board | doing | - | See "Going on now" |
| 85, A relay with no runners | doing | - | See "Going on now" |
| 86, A forest on the wire | doing | - | See "Going on now" |
| 87, A river of labels | doing | - | See "Going on now" |
| 88, The red announcement | doing | - | See "Going on now" |
| 89, The survey of nobody | doing | - | See "Going on now" |
| 90, A rule in the margin | doing | - | See "Going on now" |
| 91, Three tables and one task | doing | - | See "Going on now" |
| 92, A bowl for every bank | doing | - | See "Going on now" |
| 93, The day between two dates | doing | - | See "Going on now" |
| 94, The two ends of a letter | doing | - | See "Going on now" |
| 95, The apology in the sorting tray | doing | - | See "Going on now" |
| 96, A jar of rain | doing | - | See "Going on now" |
| 97, If the line is quiet | doing | - | See "Going on now" |
| 98, The extra copy | doing | - | See "Going on now" |
| 99, The race with two finish lines | doing | - | See "Going on now" |
| 100, A hundred voices | doing | - | See "Going on now" |
| 101, The echo in the wire | doing | - | See "Going on now" |
| 102, Lanterns on the night shift | doing | - | See "Going on now" |
| 103, A letter addressed to you | doing | - | See "Going on now" |
| 104, A boat in a boot | doing | - | See "Going on now" |
| 105, The silent oar | todo | - | [Plan](design/stage-105-plan.md) ready. Connect after Stage 104 |
| 106, The return half | todo | - | [Plan](design/stage-106-plan.md) ready. Connect after Stage 105 |
| 107, A crash in the margin | todo | - | [Plan](design/stage-107-plan.md) ready. Connect after Stage 106 |
| 108, The day that took off twice | todo | - | [Plan](design/stage-108-plan.md) ready. Connect after Stage 107 |
| 109, Addresses along a crease | todo | - | [Plan](design/stage-109-plan.md) ready. Connect after Stage 108 |
| 110, Three forecasts and a monkey | todo | - | [Plan](design/stage-110-plan.md) ready. Connect after Stage 109 |
| 111, A garden in the spine | todo | - | [Plan](design/stage-111-plan.md) ready. Connect after Stage 110 |
| 112, The keeper who looked away | todo | - | [Plan](design/stage-112-plan.md) ready. Connect after Stage 111 |
| 113, The night entrance | todo | - | [Plan](design/stage-113-plan.md) ready. Connect after Stage 112 |
| 114, Who signed for me? | todo | - | [Plan](design/stage-114-plan.md) ready. Connect after Stage 113 |
| 115, The room between pages | todo | - | [Plan](design/stage-115-plan.md) ready. Connect after Stage 114 |
| 116, The shop that sells yesterday | todo | - | [Plan](design/stage-116-plan.md) ready. Connect after Stage 115 |
| 117, A recipe for two kitchens | todo | - | [Plan](design/stage-117-plan.md) ready. Connect after Stage 116 |
| 118, Four flavours of home | todo | - | [Plan](design/stage-118-plan.md) ready. Connect after Stage 117 |
| 119, The anniversary that came early | todo | - | [Plan](design/stage-119-plan.md) ready. Connect after Stage 118 |
| 120, Four names for two people | todo | - | [Plan](design/stage-120-plan.md) ready. Connect after Stage 119 |
| 121, The loose knot | todo | - | [Plan](design/stage-121-plan.md) ready. Connect after Stage 120 |
| 122, Costumes without owners | todo | - | [Plan](design/stage-122-plan.md) ready. Connect after Stage 121 |
| 123, A house that fits a frame | todo | - | [Plan](design/stage-123-plan.md) ready. Connect after Stage 122 |
| 124, An exhibition of absences | todo | - | [Plan](design/stage-124-plan.md) ready. Connect after Stage 123 |
| 125, The painter's blind corner | todo | - | [Plan](design/stage-125-plan.md) ready. Connect after Stage 124 |
| 126, The second after the shutter | todo | - | [Plan](design/stage-126-plan.md) ready. Connect after Stage 125 |
| 127, A line too many | todo | - | [Plan](design/stage-127-plan.md) ready. Connect after Stage 126 |
| 128, Rain like applause | todo | - | [Plan](design/stage-128-plan.md) ready. Connect after Stage 127 |
| 129, The dragon's day off | todo | - | [Plan](design/stage-129-plan.md) ready. Connect after Stage 128 |
| 130, Two curtain calls | todo | - | [Plan](design/stage-130-plan.md) ready. Connect after Stage 129 |
| 131, The live replay | todo | - | [Plan](design/stage-131-plan.md) ready. Connect after Stage 130 |
| 132, The winner who stopped | todo | - | [Plan](design/stage-132-plan.md) ready. Connect after Stage 131 |
| 133, The exam with two keys | todo | - | [Plan](design/stage-133-plan.md) ready. Connect after Stage 132 |
| 134, The voice in the type | todo | - | [Plan](design/stage-134-plan.md) ready. Connect after Stage 133 |
| 135, A shelf for the same name | todo | - | [Plan](design/stage-135-plan.md) ready. Connect after Stage 134 |
| 136, According to whom? | todo | - | [Plan](design/stage-136-plan.md) ready. Connect after Stage 135 |
| 137, The missing measurement | todo | - | [Plan](design/stage-137-plan.md) ready. Connect after Stage 136 |
| 138, How heavy is a sentence? | todo | - | [Plan](design/stage-138-plan.md) ready. Connect after Stage 137 |
| 139, The reader with brass eyes | todo | - | [Plan](design/stage-139-plan.md) ready. Connect after Stage 138 |
| 140, The shelf behind the screen | todo | - | [Plan](design/stage-140-plan.md) ready. Connect after Stage 139 |
| 141, A search for nothing | todo | - | [Plan](design/stage-141-plan.md) ready. Connect after Stage 140 |
| 142, Page two of the news | todo | - | [Plan](design/stage-142-plan.md) ready. Connect after Stage 141 |
| 143, Most of which readers? | todo | - | [Plan](design/stage-143-plan.md) ready. Connect after Stage 142 |
| 144, One more press run | todo | - | [Plan](design/stage-144-plan.md) ready. Connect after Stage 143 |
| 145, A chair with a new address | todo | - | [Plan](design/stage-145-plan.md) ready. Connect after Stage 144 |
| 146, The book nobody bought | todo | - | [Plan](design/stage-146-plan.md) ready. Connect after Stage 145 |
| 147, The cost of one empty line | todo | - | [Plan](design/stage-147-plan.md) ready. Connect after Stage 146 |
| 148, The parcel that chased the train | todo | - | [Plan](design/stage-148-plan.md) ready. Connect after Stage 147 |
| 149, Please stay on the line | todo | - | [Plan](design/stage-149-plan.md) ready. Connect after Stage 148 |
| 150, A signature on tracing paper | todo | - | [Plan](design/stage-150-plan.md) ready. Connect after Stage 149 |
| 151, The alley above the alley | todo | - | [Plan](design/stage-151-plan.md) ready. Connect after Stage 150 |
| 152, The rehearsal with no ending | todo | - | [Plan](design/stage-152-plan.md) ready. Connect after Stage 151 |
| 153, The folded visitor pass | todo | - | [Plan](design/stage-153-plan.md) ready. Connect after Stage 152 |
| 154, An editor's long night | todo | - | [Plan](design/stage-154-plan.md) ready. Connect after Stage 153 |
| 155, A quiet page | todo | - | [Plan](design/stage-155-plan.md) ready. Connect after Stage 154 |
| 156, The partner with sharp teeth | todo | - | [Plan](design/stage-156-plan.md) ready. Connect after Stage 155 |
| 157, A lesson in stopping | todo | - | [Plan](design/stage-157-plan.md) ready. Connect after Stage 156 |
| 158, Everyone in the chair | todo | - | [Plan](design/stage-158-plan.md) ready. Connect after Stage 157 |
| 159, The city outside the border | todo | - | [Plan](design/stage-159-plan.md) ready. Connect after Stage 158 |
| 160, When a rule becomes a habit | todo | - | [Plan](design/stage-160-plan.md) ready. Connect after Stage 159 |
| 161, The two-column prototype | todo | - | [Plan](design/stage-161-plan.md) ready. Connect after Stage 160 |
| 162, The fastest wrong answer | todo | - | [Plan](design/stage-162-plan.md) ready. Connect after Stage 161 |
| 163, The pear with two labels | todo | - | [Plan](design/stage-163-plan.md) ready. Connect after Stage 162 |
| 164, The receipt from before | todo | - | [Plan](design/stage-164-plan.md) ready. Connect after Stage 163 |
| 165, Before anybody called me | todo | - | [Plan](design/stage-165-plan.md) ready. Connect after Stage 164 |
| 166, The fan under the glass | todo | - | [Plan](design/stage-166-plan.md) ready. Connect after Stage 165 |
| 167, Two currents in one hull | todo | - | [Plan](design/stage-167-plan.md) ready. Connect after Stage 166 |
| 168, The page that would not burn | todo | - | [Plan](design/stage-168-plan.md) ready. Connect after Stage 167 |
| 169, What if both happened? | todo | - | [Plan](design/stage-169-plan.md) ready. Connect after Stage 168 |
| 170, The line between editions | todo | - | [Plan](design/stage-170-plan.md) ready. Connect after Stage 169 |
| 171, The delegate who stepped down | todo | - | [Plan](design/stage-171-plan.md) ready. Connect after Stage 170 |
| 172, The empty sleeve | todo | - | [Plan](design/stage-172-plan.md) ready. Connect after Stage 171 |
| 173, A gap is not a cause | todo | - | [Plan](design/stage-173-plan.md) ready. Connect after Stage 172 |
| 174, A portrait of a reader | todo | - | [Plan](design/stage-174-plan.md) ready. Connect after Stage 173 |
| 175, A reading under the lanterns | todo | - | [Plan](design/stage-175-plan.md) ready. Connect after Stage 174 |
| 176, A hundred stories on one leaf | todo | - | [Plan](design/stage-176-plan.md) ready. Connect after Stage 175 |
| 177, Which end is the beginning? | todo | - | [Plan](design/stage-177-plan.md) ready. Connect after Stage 176 |
| 178, One bell too soon | todo | - | [Plan](design/stage-178-plan.md) ready. Connect after Stage 177 |
| 179, What the slip actually said | todo | - | [Plan](design/stage-179-plan.md) ready. Connect after Stage 178 |
| 180, A vote for an empty square | todo | - | [Plan](design/stage-180-plan.md) ready. Connect after Stage 179 |
| 181, The last binding lesson | todo | - | [Plan](design/stage-181-plan.md) ready. Connect after Stage 180 |
| 182, Wait for the last footstep | todo | - | [Plan](design/stage-182-plan.md) ready. Connect after Stage 181 |
| 183, The page we keep | todo | - | [Plan](design/stage-183-plan.md) ready. Connect after Stage 182 |

## Data and other work

| Work | Owner | Status | What is left |
|---|---|---|---|
| [P0.1 My Words](docs/word-review-plan.md#p01-my-words) | Claude, roadmap thread, 2026-12-31 | on main | **Test game** passed (`cade412`). Not checked: by a person, on a real phone, Vietnamese wording |
| [P0.2 Flashcards on demand](docs/word-review-plan.md#p02-flashcards-on-demand) | Claude, roadmap thread, 2026-12-31 | on main | **Test game** passed (`cade412`). Not checked: by a person, on a real phone, Vietnamese wording |
| [P1.1 Daily review](docs/word-review-plan.md#p11-daily-review) | Claude, roadmap thread, 2026-12-31 | on main | **Test game** passed (`2d796ed`). Not checked: by a person, on a real phone, Vietnamese wording |
| [P1.2 Journey and learning progress](docs/word-review-plan.md#p12-journey-and-learning-progress) | Claude, roadmap thread, 2026-12-31 | on main | **Test game** passed (`2d796ed`). Not checked: by a person, on a real phone, Vietnamese wording |
| [P2 Further practice and exploration](docs/word-review-plan.md#p2-further-practice-and-exploration) | Claude, roadmap thread, 2026-12-31 | on main | Whole roadmap done, with a ribbon on the old tree for each day of practice. **Test game** passed (`79fd5f3`). Not checked: by a person, on a real phone, Vietnamese wording, the walk to the tree |
| Word lists, HSK 1 to 9 | Antigravity | on main | Correct mistakes as they are found |
| Format and checker for grammar and topics | Claude (upgrade thread), 2027-01-01 | on main | `tools/data/grammar.schema.json` and `topics.schema.json`, with samples; the checker reads them by file name. Rules in `AGENTS.md` under "Writing data". Asked for in [issue 2](https://github.com/minhha-online/chinese-learn-game/issues/2). Checked: its 8 tests and all word lists pass. Not checked: on real grammar data |
| Play online: https://minhha-online.github.io/chinese-learn-game/ | Claude | on main | Updates by itself after every push that passes the tests |
| Handover between stages: whose turn it is, clashing names, free stages (`tools/handover/`, rules in `AGENTS.md`) | Claude | on main | Shown in the issue [Handover board](https://github.com/minhha-online/chinese-learn-game/issues/3), which updates itself |
| Faster **Test game**: tests shared evenly over the 20 machines (`tests/integration/share.ts`), and no waiting for pictures nobody looks at | Claude | on main | A full run took 10.5 minutes instead of 27 to 35. A new check calls `p.look()` before its own `page.screenshot`; `p.shot()` does it by itself |
| Grammar and topic data | Antigravity | todo | The format is on `main`. The list named in [issue 2](https://github.com/minhha-online/chinese-learn-game/issues/2) is for non-commercial use only |
| Stage migration documentation | Codex | on main | [Stage index](docs/stages.md) and [plan](docs/stage-migration-plan.md) published. Checked file links and chapter order. |
| Stage migration implementation | Claude, 2027-01-01 | free | Done: 0.1, 0.2, Phases 1 and 2, 3.1 to 3.3, the interface of 3.4 (`addScene`, `src/world/scenes.ts`), 4.1 (Stage 31 in `src/stages/031-north-on-the-back/`) and the Phase 4 exit checks; 4.3 not split, one file reads fine. **Test game** passed with 4.1. **Paused** until the built stage branches are connected, because what is left edits the lines they edit (`src/main.ts`, `src/world/picnic.ts`, `src/play/cards.ts`). Next: Phase 5, step 2 (`src/story/registry.ts`), after reading the plan's Phase 5; also still open, moving the old scenes out of `world/picnic.ts` (3.4, 4.2) |
| Account and personal learning path plan | Codex, 2026-12-31 | on main | [Implementation plan](docs/accounts-and-personal-paths.md) published. Verified contents and 26 file links. Documentation only. No account or game changes yet. |
| A0 · Protect existing browser saves | Claude (accounts thread), 2026-12-31 | on main | [Plan](docs/accounts-and-personal-paths.md#a0-stop-silent-failures). The game warns when it cannot save and never writes over a save it cannot read. **Test game** passed (`9208c8d2`). Not checked: a real phone, the Vietnamese by a person |
| A1 · Local durable saves and offline queue | Claude (accounts thread), 2026-12-31 | on main | [Plan](docs/accounts-and-personal-paths.md#a1-local-durability-and-boundaries). **Test game** passed (`9208c8d2`). Players do not meet it until sign-in (A3); a guest’s save is unchanged. Not checked: a real phone |
| A2 · Private database and sync API | Claude (accounts thread), 2026-12-31 | on main | [Plan](docs/accounts-and-personal-paths.md#a2-cloud-data-and-api-contract). **Test database** passed (`44c341bf`) and **Test game** passed (`b19a6a5d`). Not checked: a hosted Supabase project (none exists yet) |
| A3 · Sign-in and account switching | Claude (accounts thread), 2026-12-31 | on main | [Plan](docs/accounts-and-personal-paths.md#a3-login-and-startup). Off for players until the three repository variables are set ([runbook](docs/accounts-runbook.md)). **Test game** passed (`fccd9327`); the checks use a local database (hosted checks: the row below). Not checked: real mail and SMTP, Google sign-in, a real phone, iPhone Safari, the Vietnamese by a person |
| A4 · Cloud sync, import and recovery | Claude (accounts thread), 2026-12-31 | on main | [Plan](docs/accounts-and-personal-paths.md#a4-sync-import-and-recovery). Off with sign-in. **Test game** passed (`fccd9327`). Not checked: two real devices, a hosted project |
| A5 · Account release safety | Claude (accounts thread), 2026-12-31 | on main | [Plan](docs/accounts-and-personal-paths.md#a5-account-release) and [runbook](docs/accounts-runbook.md). **Test game** passed (`fccd9327`). Not checked: backups, quota alerts and load on a hosted project |
| L1 · Learning records per word | Claude (accounts thread), 2026-12-31 | on main | [Plan](docs/accounts-and-personal-paths.md#l1-learn-from-attempts). Guests keep them inside their one save. **Test game** passed (`fccd9327`) |
| L2 · Goals and mission catalogue | Claude (accounts thread), 2026-12-31 | on main | [Plan](docs/accounts-and-personal-paths.md#l2-goals-placement-and-catalogue). “Today’s practice” in the village, for everyone. **Test game** passed (`fccd9327`). Not checked: the Vietnamese by a person |
| L3 · Personal daily route | Claude (accounts thread), 2026-12-31 | on main | [Plan](docs/accounts-and-personal-paths.md#l3-choose-and-play-the-next-route). The suggestion card is shown to everybody on the person’s yes, 2027-01-01 (`play-online.yml`; `VITE_SUGGESTIONS=off` takes it away). **Test game** passed (`fccd9327`) |
| L4 · Pilot and rollout | Claude (accounts thread), 2026-12-31 | blocked | [Pilot guide](docs/accounts-pilot.md), queries and a load script are written. **The pilot has not been run**: it needs accounts turned on and real testers. Load was measured on a local database only |
| Accounts on a hosted project: set-up, live checks, pilot preparation | Claude (sign-in set-up thread), 2026-12-31; database by session bpssdj | on main | Sign-in is on the normal game link for everyone (on the person’s yes); **Test game** passed (`e984d4ff`) and **Play online** published it. On a computer the person signed in with a mailed code and the save reached the account. Not checked: a phone, downloading and deleting by the buttons on the hosted project, a hosted restore ([where it stands](docs/accounts-runbook.md#where-it-stands)) |
| Weekly backup of player accounts | Claude (sign-in set-up thread), 2027-01-01 | on main | A copy every Monday goes to the owner’s private repository, kept 30 days ([runbook](docs/accounts-runbook.md#backups)). The first one was taken and holds accounts. Not checked: restoring a real copy into a hosted project |
| Vietnamese of 着 zháo (`hsk4_0920`) | Claude (session bpssdj), 2026-12-31 | on main | Now “bén cháy; ngủ được (睡着); trúng, được”, the person’s wording. The data check, the build and the 340 unit tests pass. Players meet the word in Stage 73, which is not on `main` yet |
| Vietnamese review of the newest stages | Claude (session bpssdj), 2027-01-01 | on main | The person agreed to [lists A, B, C and D](docs/vietnamese-review-stages-54-63.md): all are in the lines, hints, word cards and HSK4 data of Stages 54 to 63, and one Chinese line (`s63_to_morup`, 高温 taken out) has new voice clips. The data check, the build, the unit tests, the 1,767 browser tests of these stages and the story pass here. Left: the person's answer on B12 (时间表). Not checked: a native speaker's reading, and the new clips by ear |
| Parallel upgrade roadmap | Codex, 2026-12-31 | on main | [Dispatch and ownership](docs/parallel-upgrades.md). Documentation only. U tasks are isolated deliverables. X tasks connect them later. |
| [U01 · Mistake patterns](docs/upgrades/learning.md#u01) | Claude (Trang's U01 thread), 2027-01-01 | doing | Built and tested as an isolated module; **not in the game** until X01 and X02. [Handoff](docs/upgrades/work/mistakes/README.md): the mistake finder, five draft pairs, the market errand and a preview. X01 needs three optional fields from L1 (`selected`, `offered`, `context`). Waiting for **Test game**. Not checked by a person: the Vietnamese, English and Chinese of the drafts (U04), a real phone |
| [U02 · Recall beyond handwriting](docs/upgrades/learning.md#u02) | Claude (Trang's upgrade thread), 2027-01-01 | doing | Built and tested as an isolated module; **not in the game** until X01. [Handoff](docs/upgrades/work/recall/README.md). **Test game** passed (2027-01-01). Not checked by a person: the accepted answers, the Vietnamese, a real phone |
| [U03 · Grammar puzzles](docs/upgrades/learning.md#u03) | Claude (Trang's upgrade thread), 2027-01-01 | doing | Built and tested as an isolated module; **not in the game** until X01 and X02: three playable puzzles and ten briefs. [Handoff](docs/upgrades/work/grammar/README.md), [review script](docs/upgrades/work/grammar/review-script.md). **Test game** passed (2027-01-01). Not checked by a person: the Chinese, the Vietnamese, a real phone |
| [U04 · Language and media audit](docs/upgrades/learning.md#u04) | Claude (Trang's upgrade thread), 2027-01-01 | doing | Checker built and run. No failures in 3,777 stage lines; 11 tone differences for a person to look at. [Handoff](docs/upgrades/work/audit/README.md). **Test game** passed (2027-01-01). The human listening pass is not done: every line is pending |
| [U05 · World restoration](docs/upgrades/world.md#u05) | Claude (Trang's upgrade thread), 2027-01-01 | doing | Built and tested as an isolated module; **not in the game** until X03: eight milestones, models for the well flowers and the market awning. [Handoff](docs/upgrades/work/restoration/README.md). **Test game** passed (2027-01-01). Not checked: the real square, a real phone |
| [U06 · NPC memory](docs/upgrades/world.md#u06) | Claude (Trang's upgrade thread), 2027-01-01 | doing | Built and tested as an isolated module; **not in the game** until X03: twelve greetings for a villager, a merchant and a guide, text only. [Handoff](docs/upgrades/work/dialogue/README.md). **Test game** passed (2027-01-01). Not checked by a person: the Chinese and Vietnamese, the real scenes |
| [U07 · Growing companion](docs/upgrades/world.md#u07) | Claude (Trang's upgrade thread), 2027-01-01 | doing | Built and tested as an isolated module; **not in the game** until X03: an ink spirit with six forms. [Handoff](docs/upgrades/work/companion/README.md). **Test game** passed (2027-01-01). Not checked by a person: the art, the real scenes, a real phone |
| [U08 · Daily adventure presentation](docs/upgrades/world.md#u08) | Claude (Trang's upgrade thread), 2027-01-01 | doing | Built and tested as an isolated module; **not in the game** until X04: today’s route shown as a short story card. [Handoff](docs/upgrades/work/briefing/README.md). **Test game** passed (2027-01-01). Not checked by a person: the wording, a real phone |
| [U09 · Weekly learning report](docs/upgrades/world.md#u09) | Claude (Trang's upgrade thread), 2027-01-01 | doing | Built and tested as an isolated module; **not in the game** until X04: a seven-day summary that only reads. [Handoff](docs/upgrades/work/report/README.md). **Test game** passed (2027-01-01). Not checked by a person: the wording, a real phone |
| [U10 · Mobile performance](docs/upgrades/delivery.md#u10) | Claude (Trang's upgrade thread), 2027-01-01 | doing | A measuring tool and graphics presets, built and tested; **not in the game** until X05. [Handoff](docs/upgrades/work/mobile/README.md): measured on a cloud machine only. **Test game** passed (2027-01-01). Not checked: any real phone |
| [U11 · Install and offline regions](docs/upgrades/delivery.md#u11) | Claude (Trang's upgrade thread), 2027-01-01 | doing | A demonstration of installing and offline packs beside the game, built and tested; **not in the game** until X05. [Handoff](docs/upgrades/work/offline/README.md). **Test game** passed (2027-01-01). Not checked: a phone, browsers other than Chromium, the real site |
| [U12 · Chinese explanations](docs/upgrades/delivery.md#u12) | Claude (Trang's upgrade thread), 2027-01-01 | doing | Built and tested as an isolated module; **not in the game** until X04: 13 draft explanations. [Handoff](docs/upgrades/work/guide/README.md), [review list](docs/upgrades/work/guide/review.md). **Test game** passed (2027-01-01). **Not reviewed** by anyone who reads Chinese or Vietnamese |
| [X01 · Learning integration](docs/upgrades/release.md#x01) | Claude (Trang's upgrade thread), 2027-01-01 | doing | In the game: where the options are words (book sentences and look-alikes, a caught runaway word) the first answer notes which word was chosen; no grade or save change. Read-only views for X02 and X04. [Handoff](docs/upgrades/work/x01/README.md). The build, 577 unit tests and 598 browser tests (story, old saves, book, gate, square and others) passed here; **Test game** passed (2027-01-01). Missing for X02: the game cannot read back its old events. |
| [X02 · Activity catalogue integration](docs/upgrades/release.md#x02) | Claude (Trang's upgrade thread), 2027-01-01 | on main | In the game: “Buy or sell?” (for a player who mixes up 买 and 卖) and “Listen and say what it means”, both drafts the person approved. Also the other four word pairs and two reading exercises, which the person chose (2027-01-01); a pair shows only after that mix-up, and 请/清 cannot yet, since the game does not load level 6. [Handoff](docs/upgrades/work/x02/README.md). The build, 797 unit tests and 253 browser tests (story, route, missions, fonts and others) passed here. **Test game** passed for all of them (`688f6774`, 2027-01-01). Not checked: the wording by a person who reads Chinese and Vietnamese, a real phone |
| [X03 · World and companion integration](docs/upgrades/release.md#x03) | Claude (Trang's upgrade thread), 2027-01-01 | on main | In the game: flowers by the well, an awning over the bun stall, and now the ink companion and a villager’s greeting while walking the village. [Handoff](docs/upgrades/work/x03/README.md). The build, 795 unit tests and 700 browser tests (story, old saves, book, square, accounts and others) passed here; **Test game** passed (`68c25c0f`, 2027-01-01). Greeting lines are drafts nobody has reviewed. Not checked: a real phone |
| [X04 · Daily UI, report and guide integration](docs/upgrades/release.md#x04) | Claude (Trang's upgrade thread), 2027-01-01 | doing | In the game: a weekly report in the journal with the words the player keeps mixing up (X04b; the save keeps 30 days of first answers, the person's choice, 2027-01-01), and a story line and a look back at the day on the suggestion card (X04a). [Handoff](docs/upgrades/work/x04/README.md). The build, 619 unit tests and 465 browser tests (story, route, square, accounts and others) passed here; **Test game** passed (2027-01-01). Left: explanations (X04c, waits for a language review). |
| [X05 · Mobile and offline integration](docs/upgrades/release.md#x05) | Claude (Trang's upgrade thread), 2027-01-01 | doing | Graphics in the game: “Lighter graphics” on the title screen; on a cloud machine with the CPU slowed, a walking frame takes 17–33 ms instead of 83–100. [Handoff](docs/upgrades/work/x05/README.md). 487 browser tests (story, old saves, book, square, accounts and others) passed here; **Test game** passed (2027-01-01). Not checked: a real phone. Left: install and offline play, which wait for the account pilot. |
| [X06 · Cross-feature release](docs/upgrades/release.md#x06) | Claude (Trang's upgrade thread), 2027-01-01 | doing | For what is in the game: [readiness table](docs/upgrades/work/x06/README.md) and two cross-feature checks (old save, shared device). The checks and the build passed; **Test game** passed (2027-01-01). The pilot and rollout stay with the account release leads. |
| Learning efficiency roadmap | Codex, 2026-12-31 | on main | [Ten upgrades and assignment prompt](docs/learning-efficiency.md#dispatch). Documentation only. The E rows deliver isolated work and the I rows connect it. |
| [E01A · Choose an exercise for one word](docs/learning-efficiency.md#e01) | Claude (E01A thread), 2027-01-01 | on main | An isolated module; **not in the game** until I01. **Test game** passed (`e58dce6f`). [Handoff](docs/efficiency/e01a/handoff.md). Not checked by a person: the Vietnamese reasons, the numbers with real players, a real phone |
| [E01B · Skill histories and expected choices](docs/learning-efficiency.md#e01) | Claude (E01A thread), 2027-01-01 | on main | 21 example histories and a checker; **not in the game**. [Handoff](docs/efficiency/e01b/handoff.md). E01A agrees with all of them. **Test game** passed (`5aef0e0e`) |
| [E02A · Assemble stroke groups by touch or key](docs/learning-efficiency.md#e02) | Claude (E01A thread), 2027-01-01 | on main | A character puzzle on its own page; **not in the game**. [Handoff](docs/efficiency/e02a/handoff.md). **Test game** passed (`5aef0e0e`) |
| [E02B · Component puzzles and stroke checks](docs/learning-efficiency.md#e02) | Claude (E01A thread), 2027-01-01 | on main | Six puzzles and a checker; **not in the game**. [Handoff](docs/efficiency/e02b/handoff.md). **Test game** passed (`5aef0e0e`) |
| [E03A · Reveal readings and compare meanings](docs/learning-efficiency.md#e03) | Claude (E01A thread), 2027-01-01 | on main | The Hán Việt exercise on its own page; **not in the game**. [Handoff](docs/efficiency/e03a/handoff.md). **Test game** passed (`5aef0e0e`) |
| [E03B · Vietnamese examples and ambiguity checks](docs/learning-efficiency.md#e03) | Claude (E01A thread), 2027-01-01 | on main | Twelve examples and a checker, for a Vietnamese reader to look over; **not in the game**. [Handoff](docs/efficiency/e03b/handoff.md). **Test game** passed (`5aef0e0e`) |
| [E04A · Run branching text choices](docs/learning-efficiency.md#e04) | Claude (E01A thread), 2027-01-01 | on main | The conversation screen on its own page; **not in the game**. [Handoff](docs/efficiency/e04a/handoff.md). **Test game** passed (`5aef0e0e`) |
| [E04B · Night Market scripts and path checks](docs/learning-efficiency.md#e04) | Claude (E01A thread), 2027-01-01 | on main | Two talks and a checker; the new lines are drafts for review; **not in the game**. [Handoff](docs/efficiency/e04b/handoff.md). **Test game** passed (`5aef0e0e`) |
| [E05A · Select a fresh use for a due word](docs/learning-efficiency.md#e05) | Claude (E01A thread), 2027-01-01 | on main | The picker; **not in the game**. [Handoff](docs/efficiency/e05a/handoff.md). **Test game** passed (`5aef0e0e`) |
| [E05B · Context families and leakage checks](docs/learning-efficiency.md#e05) | Claude (E01A thread), 2027-01-01 | on main | Twelve sentences and a checker; drafts for a reader to look over; **not in the game**. [Handoff](docs/efficiency/e05b/handoff.md). **Test game** passed (`5aef0e0e`) |
| [E06A · Control assistance and reveal](docs/learning-efficiency.md#e06) | Claude (E01A thread), 2027-01-01 | on main | The help rules and a screen on its own page; **not in the game**. [Handoff](docs/efficiency/e06a/handoff.md). **Test game** passed (`5aef0e0e`) |
| [E06B · Language and help scenarios](docs/learning-efficiency.md#e06) | Claude (E01A thread), 2027-01-01 | on main | 54 cases and a checker; **not in the game**. [Handoff](docs/efficiency/e06b/handoff.md). **Test game** passed (`5aef0e0e`) |
| [E07A · Run optional clues and safe exits](docs/learning-efficiency.md#e07) | Claude (E01A thread), 2027-01-01 | on main | The quest rules and a screen on its own page; **not in the game**. [Handoff](docs/efficiency/e07a/handoff.md). **Test game** passed (`5aef0e0e`) |
| [E07B · Village clues and reachability checks](docs/learning-efficiency.md#e07) | Claude (E01A thread), 2027-01-01 | on main | Two clue chains and a checker; drafts for a reader to look over; **not in the game**. [Handoff](docs/efficiency/e07b/handoff.md). **Test game** passed (`5aef0e0e`) |
| [E08A · Read and revisit finished scenes](docs/learning-efficiency.md#e08) | Claude (E01A thread), 2027-01-01 | on main | The page reader on its own page; **not in the game**. [Handoff](docs/efficiency/e08a/handoff.md). **Test game** passed (`5aef0e0e`) |
| [E08B · Illustrated pages and spoiler checks](docs/learning-efficiency.md#e08) | Claude (E01A thread), 2027-01-01 | on main | Two three-page books and a checker; two new lines for review; **not in the game**. [Handoff](docs/efficiency/e08b/handoff.md). **Test game** passed (`5aef0e0e`) |
| [E09A · Build a short optional rematch](docs/learning-efficiency.md#e09) | Claude (E01A thread), 2027-01-01 | on main | The rematch deal; **not in the game**. [Handoff](docs/efficiency/e09a/handoff.md). **Test game** passed (`5aef0e0e`) |
| [E09B · Rosters and legal round checks](docs/learning-efficiency.md#e09) | Claude (E01A thread), 2027-01-01 | on main | Six rosters and a checker; **not in the game**. [Handoff](docs/efficiency/e09b/handoff.md). **Test game** passed (`5aef0e0e`) |
| [E10A · Shorten safe repeat actions](docs/learning-efficiency.md#e10) | Claude (E01A thread), 2027-01-01 | on main | The speed rules; **not in the game**. [Handoff](docs/efficiency/e10a/handoff.md). **Test game** passed (`5aef0e0e`) |
| [E10B · Timing traces and parity checks](docs/learning-efficiency.md#e10) | Claude (E01A thread), 2027-01-01 | on main | Normal and fast traces and a checker; all figures are simulated; **not in the game**. [Handoff](docs/efficiency/e10b/handoff.md). **Test game** passed (`5aef0e0e`) |
| [I01 · Practice selection](docs/learning-efficiency.md#i01) | Claude (E01A thread), 2027-01-01 | on main | In the game, switches on: mixed practice (`?fit=on`) and new sentences (`?fresh=on`) in the book. Also fixes the gap sentence breaking apart around a two-character word, for every player. [Handoff](docs/efficiency/i01/handoff.md). **Test game** passed (`688f6774`) and it is on the website. Not checked: a real phone. **On for everyone** (the person, 2027-01-01: "open all"); `?name=off` turns one off for a visit. **Test game** passed (`de42fc21`) and it is on the website. |
| [I02 · Book activities](docs/learning-efficiency.md#i02) | Claude (E01A thread), 2027-01-01 | on main | In the game, switches on: character puzzle, Hán Việt and storybooks in the book (`?build=on`, `?hanviet=on`, `?read=on`). [Handoff](docs/efficiency/i02/handoff.md). **Test game** passed (`688f6774`) and it is on the website. Not checked: a real phone. **On for everyone** (the person, 2027-01-01: "open all"); `?name=off` turns one off for a visit. **Test game** passed (`de42fc21`) and it is on the website. |
| [I03 · World activities](docs/learning-efficiency.md#i03) | Claude (E01A thread), 2027-01-01 | on main | In the game, switches on: talks, secrets and a rematch from a lantern button at rest in the village (`?talk=on`, `?quest=on`, `?rematch=on`). [Handoff](docs/efficiency/i03/handoff.md). **Test game** passed (`688f6774`) and it is on the website. Not checked: a real phone. **On for everyone** (the person, 2027-01-01: "open all"); `?name=off` turns one off for a visit. **Test game** passed (`de42fc21`) and it is on the website. |
| [I04 · Presentation controls](docs/learning-efficiency.md#i04) | Claude (E01A thread), 2027-01-01 | on main | In the game, switches on: Chinese only (`?help=on`) and quick travel (`?speed=on`). [Handoff](docs/efficiency/i04/handoff.md). **Test game** passed (`688f6774`) and it is on the website. Not checked: a real phone. **On for everyone** (the person, 2027-01-01: "open all"); `?name=off` turns one off for a visit. **Test game** passed (`de42fc21`) and it is on the website. Also touches `src/play/panel.ts` and one line of `src/upgrades/integration/x03/friends.ts`. |
| [I05 · Pilot and release](docs/learning-efficiency.md#i05) | Claude (E01A thread), 2027-01-01 | blocked | [Pilot and release notes](docs/efficiency/i05/notes.md) for all ten. No pilot has been run: it needs playtesters. The decision to show any of them is the person’s. Waiting for playtesters |

## Waiting for the person

- The person plays when every stage is done (their word, 2026-12-30). Until then, don't wait for them to play or approve: go on with the next stage.
- Play Stages 1 to 20, and say which are approved.
- Read the Vietnamese lines and the new Hán Việt readings of Stages 10 to 20.
- Have a native speaker listen to the recorded voice.
- Sign-in is on for everyone. Still to try: a phone. Then comes the [pilot](docs/accounts-pilot.md).
- Say whether the card of 时间表 becomes “bảng giờ; thời gian biểu” (B12 of the [Vietnamese review](docs/vietnamese-review-stages-54-63.md)).

## Latest

Newest first, at most 10 lines: date, who, what changed.

- 2027-01-01, Claude (E01A thread): the ten learning upgrades are live for every player; **Test game** passed (`de42fc21`). Not checked on a real phone.
- 2027-01-01, Claude, scheduled: Stages 84 to 88 are connected after Stage 83; their tests pass, waiting for **Test game**.
- 2027-01-01, Claude (E01A thread): the ten learning upgrades are switched **on for everyone** (the person: "open all"); 633 browser tests passed here, waiting for **Test game**.
- 2027-01-01, Claude (E01A thread): the learning efficiency upgrades I01 to I04 are on `main` with **Test game** passed and on the website, **all switched off**. Waiting for the person to try them.
- 2027-01-01, Claude, scheduled: Stages 79 to 83 are on `main` after Stage 78; every test passed there.
- 2027-01-01, Claude (E01A thread): the learning efficiency upgrades (I01 to I05) are in the game, **all switched off**; each has an address switch for trying it. Waiting for **Test game**.
- 2027-01-01, Claude (upgrade thread): four more word-pair practices and two reading exercises are in Today's practice, as unreviewed drafts.
- 2027-01-01, Claude (E01A thread): every E job of the learning efficiency plan is on `main` with **Test game** passed (`5aef0e0e`). They are separate modules; players do not meet them until the I jobs connect them.
- 2027-01-01, Claude (upgrade thread): the format and checker for grammar points and conversation topics are on `main`, so the data can now be written.
- 2027-01-01, Claude (E01A thread): every E job of the learning efficiency plan (E01 to E10) is built and tested as a separate module. Players do not meet them until the I jobs connect them, switched off.

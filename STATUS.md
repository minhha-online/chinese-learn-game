# Status

What is done, what is going on and what is left. Every AI reads this page first and updates it last (rules: `AGENTS.md`, "Status page").

**Status words:** `todo` nobody works on it · `doing` claimed · `blocked` waits for something · `on main` built, tested and reachable by playing from the start.
**Approved** is filled in only when the person says so.

## Going on now

| Work | Status | Who, since | What is left |
|---|---|---|---|
| Stage 44, A laugh behind the lens | doing | Claude, scheduled, 2026-12-31 | Built and connected after Stage 43 (`l3s43c_end -> l3s44a_intro`, [plan](design/stage-44-plan.md)), with Stages 44 to 48 in one push: the build, the unit tests, their browser tests and the story test pass. Waiting for **Test game** on `main`. Not checked by a person: voice, Vietnamese and Hán Việt readings, a real phone |
| Stage 45, Two sisters, one sleeve | doing | Claude, scheduled, 2026-12-31 | Built and connected after Stage 44 (`l3s44c_end -> l3s45a_intro`, [plan](design/stage-45-plan.md)), with Stages 44 to 48 in one push: the build, the unit tests, their browser tests and the story test pass. Waiting for **Test game** on `main`. Not checked by a person: voice, Vietnamese and Hán Việt readings, a real phone |
| Stage 46, Everyone was there | doing | Claude, scheduled, 2026-12-31 | Built and connected after Stage 45 (`l3s45c_end -> l3s46a_intro`, [plan](design/stage-46-plan.md)), with Stages 44 to 48 in one push: the build, the unit tests, their browser tests and the story test pass. Waiting for **Test game** on `main`. Not checked by a person: voice, Vietnamese and Hán Việt readings, a real phone |
| Stage 47, The name on the list | doing | Claude, scheduled, 2026-12-31 | Built and connected after Stage 46 (`l3s46c_end -> l3s47a_intro`, [plan](design/stage-47-plan.md)), with Stages 44 to 48 in one push: the build, the unit tests, their browser tests and the story test pass. Waiting for **Test game** on `main`. Not checked by a person: voice, Vietnamese and Hán Việt readings, a real phone |
| Stage 48, The guest nobody announced | doing | Claude, scheduled, 2026-12-31 | Built and connected after Stage 47 (`l3s47c_end -> l3s48a_intro`, [plan](design/stage-48-plan.md)), with Stages 44 to 48 in one push: the build, the unit tests, their browser tests and the story test pass. Waiting for **Test game** on `main`. Not checked by a person: voice, Vietnamese and Hán Việt readings, a real phone |
| Stage 49, The quiet bank | doing | Claude, 2026-12-30 | Built and tested on branch `claude/project-thread-vpd3ir-stage-49` ([plan](design/stage-49-plan.md)): its own 167 browser tests, the unit tests and the build pass. Waiting its turn: connects after Stage 48. Not checked by a person: the new voice clips by ear, the Vietnamese and Hán Việt, a real phone |
| Stage 50, A class of twenty-one | doing | Claude, 2026-12-30 | Built and tested on branch `claude/project-thread-lndyxd-stage-50` ([plan](design/stage-50-plan.md)): its own 161 browser tests, the unit tests and the build pass there. Waiting its turn: connects after Stage 49, whose `l3s49c_end` must lead on to `l3s50a_intro`; add its three chapters to the story test then. Not checked by a person: voice, Vietnamese and how it plays |
| Stage 51, The line under the picture | doing | Claude, 2026-12-30 | Built and tested on branch `claude/project-thread-vpd3ir-stage-51` ([plan](design/stage-51-plan.md)): its own 167 browser tests (6 failed at first; those 6 passed again after the last fix, the other 161 were not run again), the unit tests and the build pass. Waiting its turn: connects after Stage 50. Not checked by a person: voice, Vietnamese and Hán Việt readings, a real phone |
| Stage 52, The invitation that can say no | doing | Claude, 2026-12-30 | Built and tested on branch `claude/project-thread-0mlsdc-stage-52` ([plan](design/stage-52-plan.md)): 164 browser tests, the unit tests and the story test pass there. Waiting its turn: connects after Stage 51, whose last step must lead on to `l3s52a_intro`; add its three chapters to the story test then. Not checked by a person: voice, Vietnamese and 20 Hán Việt readings, a real phone |
| Stage 53, One second after | doing | Claude, 2026-12-30 | Built and tested on branch `claude/project-thread-vpd3ir-stage-53` ([plan](design/stage-53-plan.md)): its own 173 browser tests, the unit tests and the build pass. Waiting its turn: connects after Stage 52. Not checked by a person: the new voice clips by ear, the Vietnamese and Hán Việt, a real phone |
| Stage 54, The print that walks | doing | Claude, 2026-12-31 | Built and tested on branch `claude/project-thread-lndyxd-stage-54` ([plan](design/stage-54-plan.md)): its own 164 browser tests (3 failed at first; those 3 passed after the fix, the other 161 were not run again), the unit tests and the build pass there. Waiting its turn: connects after Stage 53, whose `l3s53c_end` must lead on to `rv_s54a_intro`; add its three chapters to the story test then. Not checked by a person: voice, Vietnamese and how it plays |
| Stage 55, A village under a dot | doing | Claude, 2026-12-31 | Built and tested on branch `claude/project-thread-lndyxd-stage-55` ([plan](design/stage-55-plan.md)): its own 159 browser tests (1 failed at first; it passed after the fix, and the others were not all run again), the unit tests and the build pass there. Waiting its turn: connects after Stage 54, whose `rv_s54c_end` must lead on to `rv_s55a_intro`; add its three chapters to the story test then. It also changes `src/play/panel.ts`: two loose characters of a line stay together. Not checked by a person: voice, Vietnamese and how it plays |
| Stage 56, The bus with no last stop | doing | Claude, 2026-12-31 | Built and tested on branch `claude/project-thread-lndyxd-stage-56` ([plan](design/stage-56-plan.md)): its own 159 browser tests (5 failed at first; those 5 and the rest of the second chapter passed after the fix, the others were not run again), the unit tests and the build pass there. Waiting its turn: connects after Stage 55, whose `rv_s55c_end` must lead on to `rv_s56a_intro`; add its three chapters to the story test then. It also changes `src/play/panel.ts` and the phone buttons in `index.html`: long lines and four sound buttons ran off a phone's screen, in Stages 36, 38, 42 and 47 too. Not checked by a person: voice, Vietnamese and how it plays |
| Stage 57, Sixty seconds to the hour | doing | Claude, 2026-12-31 | Built and tested on branch `claude/project-thread-lndyxd-stage-57` ([plan](design/stage-57-plan.md)): its own 159 browser tests, the unit tests and the build pass there. Waiting its turn: connects after Stage 56, whose `rv_s56c_end` must lead on to `rv_s57a_intro`; add its three chapters to the story test then. It also changes `tools/voice/make_voice.py`, so that 错过 is read with a full fourth tone. Not checked by a person: voice, Vietnamese and English texts, the look on a real phone |
| Stage 58, The circular detour | doing | Claude, 2026-12-31 | Built and tested on branch `claude/project-thread-lndyxd-stage-58` ([plan](design/stage-58-plan.md)): its own 159 browser tests, the unit tests and the build pass there. Waiting its turn: connects after Stage 57, whose `rv_s57c_end` must lead on to `rv_s58a_intro`; add its three chapters to the story test then. It also changes `tools/voice/make_voice.py`, so that 过了桥 and 得加油 are read right. Not checked by a person: voice, Vietnamese and English texts, the look on a real phone |
| Stage 59, The suitcase in the sky | doing | Claude, 2026-12-31 | Built and tested on branch `claude/project-thread-lndyxd-stage-59` ([plan](design/stage-59-plan.md)): its own 159 browser tests, the unit tests and the build pass there. Waiting its turn: connects after Stage 58, whose `rv_s58c_end` must lead on to `rv_s59a_intro`; add its three chapters to the story test then. It also changes `tools/voice/make_voice.py`, so that 待 dāi, 背 bēi, 过安检 and 还得 are read right. Not checked by a person: voice, Vietnamese and English texts, the look on a real phone |
| Stage 60, Twenty keys and no guests | doing | Claude, 2026-12-31 | Built and tested on branch `claude/project-thread-lndyxd-stage-60` ([plan](design/stage-60-plan.md)): its own 161 browser tests (2 failed at first, as those tests were set up wrong; they passed after the fix), the unit tests and the build pass there. Waiting its turn: connects after Stage 59, whose `rv_s59c_end` must lead on to `rv_s60a_intro`; add its three chapters to the story test then. It also changes `tools/voice/make_voice.py`, so that 空 kòng alone is read right. Not checked by a person: voice, Vietnamese and English texts, the look on a real phone |
| Stage 61, Return to nobody | doing | Claude, 2026-12-31 | Built and tested on branch `claude/project-thread-lndyxd-stage-61` ([plan](design/stage-61-plan.md)): its own 159 browser tests (the run was cut off by a usage limit and finished in a second run), the unit tests and the build pass there. Waiting its turn: connects after Stage 60, whose `rv_s60c_end` must lead on to `rv_s61a_intro`; add its three chapters to the story test then. It also changes `tools/voice/make_voice.py`, so that 没收到 and 得拿去 are read right. Not checked by a person: voice, Vietnamese and English texts, the look on a real phone |
| Stage 62, The waterfall on a stamp | doing | Claude, 2026-12-31 | Built and tested on branch `claude/project-thread-6gy73z` ([plan](design/stage-62-plan.md)): its own 159 browser tests (one sentence was reworded after the first run so that it wraps well on a phone, and the 39 tests of its first chapter were run again), the story test, the unit tests and the build pass there. Waiting its turn: connects after Stage 61, whose `rv_s61c_end` must lead on to `rv_s62a_intro`; add its three chapters to the story test then. It reuses the boat of `src/world/ferry.ts`. Not checked by a person: voice, Vietnamese and English texts, the look on a real phone |
| Stage 63, Rain on a dry day | doing | Claude, 2026-12-31 | On branch `claude/project-thread-vpd3ir-stage-63` ([plan](design/stage-63-plan.md)). Built there: three chapters, 20 new words, voices; its 160 browser tests and 186 unit tests passed. Waiting its turn: connects after Stage 62. Not checked by a person: voices, Vietnamese and Hán Việt, a real phone |
| Stage 64, Breakfast at midnight | doing | Claude, 2026-12-31 | Built on branch `claude/project-thread-b7tkkh` ([plan](design/stage-64-plan.md)), which starts from the Stage 63 branch: three chapters, 20 new words, voices. Its 160 browser tests, the story test, the 187 unit tests and the build pass there. Waiting its turn: connects after Stage 63, whose `rv_s63c_end` must lead on to `rv_s64a_intro`; add its three chapters to the story test then. Not checked by a person: voices, Vietnamese and Hán Việt, a real phone |
| Stage 65, The missing flavour | doing | Claude, 2026-12-31 | Built on branch `claude/project-thread-rrki91` ([plan](design/stage-65-plan.md)), which starts from the Stage 64 branch: three chapters, 20 new words, voices. Its 164 browser tests, the story test, the 188 unit tests and the build pass there. Waiting its turn: connects after Stage 64, whose `rv_s64c_end` must lead on to `rv_s65a_intro`; add its three chapters to the story test then. Not checked by a person: voices, Vietnamese and Hán Việt, a real phone |
| Stage 66, Two prices for one packet | doing | Claude, 2026-12-31 | Built on branch `claude/project-thread-fwpfjj` ([plan](design/stage-66-plan.md)), which starts from the Stage 65 branch: three chapters, 20 new words, voices. Its 167 browser tests (8 failed at first, one cause in the third chapter; the 60 tests of that chapter passed after the fix, the other 107 were not run again), the story test, the 189 unit tests and the build pass there. Waiting its turn: connects after Stage 65, whose `rv_s65c_end` must lead on to `rv_s66a_intro`; add its three chapters to the story test then. Not checked by a person: voices, Vietnamese and Hán Việt, a real phone |
| Stage 67, The weight of a shadow | doing | Claude, 2026-12-31 | Built on branch `claude/project-thread-bw45wx` ([plan](design/stage-67-plan.md)), which starts from the Stage 66 branch: three chapters, 20 new words, voices. Its 169 browser tests (5 failed at first, all wrong expectations in the test file; those 5 passed after the fix, the other 164 were not run again), the story test, the 190 unit tests and the build pass there. Waiting its turn: connects after Stage 66, whose `rv_s66c_end` must lead on to `rv_s67a_intro`; add its three chapters to the story test then. `tools/voice/make_voice.py` now reads 量 alone as liáng. Not checked by a person: voices, Vietnamese and Hán Việt, a real phone |
| Stage 68, The press that works overtime | doing | Claude, 2026-12-31 | Built on branch `claude/project-thread-qwyqkf` ([plan](design/stage-68-plan.md)), which starts from the Stage 67 branch: three chapters, 20 new words, voices. Its 169 browser tests (1 failed at first: the fourth board of `rv_s68c_stop` could not be reached; after the fix the tests of the third chapter passed again, those of the first two were not run again), the story test, the 191 unit tests and the build pass there. Waiting its turn: connects after Stage 67, whose `rv_s67c_end` must lead on to `rv_s68a_intro`; add its three chapters to the story test then. New: the place `factory` (the print room of Stage 51 by night), the character `printer`, and `tools/voice/make_voice.py` reads 一行 as háng. Not checked by a person: voices, Vietnamese and Hán Việt, a real phone |
| Stage 69, Read that line again | doing | Claude, 2026-12-31 | Built and tested on branch `claude/project-thread-7x044m` ([plan](design/stage-69-plan.md)), which starts from the Stage 68 branch: three chapters, 20 new words, voices. Its browser tests and the story test (243 together), the 192 unit tests and the build pass there. Waiting its turn: connects after Stage 68, whose `rv_s68c_end` must lead on to `rv_s69a_intro`; add its three chapters to the story test then. Not checked by a person: the new voice clips by ear, the Vietnamese and Hán Việt, a real phone |
| Stage 70, The witness in the mirror | doing | Claude, 2026-12-31 | Built and tested on branch `claude/project-thread-ay78jw` ([plan](design/stage-70-plan.md)), which includes the Stage 68 and 69 branches: three chapters, 20 new words, voices. The build and the 193 unit tests pass there, and so do the browser tests of Stages 69 and 70 and the story test (417 together). Waiting its turn: connects after Stage 69, whose `rv_s69c_end` must lead on to `rv_s70a_intro`; add its three chapters to the story test then. Stage 71 is entered from `rv_s70c_end`. New: `src/world/uniform.ts`, and `tools/voice/make_voice.py` says 小伙子 alone with a full huǒ. Not checked by a person: the new voice clips by ear, the Vietnamese and Hán Việt, a real phone |
| Stage 71, A family of postmarks | doing | Claude, 2026-12-31 | Built on branch `claude/project-thread-7njfms` ([plan](design/stage-71-plan.md)), which starts from the Stage 68 branch: three chapters, 20 new words, voices. The build and the 192 unit tests pass there; of its 169 browser tests 159 passed at first (one step of chapter B did not list the word 俩, and the fourth card of `rv_s71b_swap` and `rv_s71c_tail` could not be reached), and after the fixes the failed ones and the tests of the third chapter passed; the story test passes. Waiting its turn: connects after Stage 70, whose `rv_s70c_end` must lead on to `rv_s71a_intro`; add its three chapters to the story test then. New: the figure `nainai` (Xiaoman's grandmother), `src/world/family.ts`, and `tools/voice/make_voice.py` says the full second syllable of 父亲, 母亲, 父子, 母子 and 兄弟. Not checked by a person: voices, Vietnamese and Hán Việt, a real phone |
| Stage 72, A toast with an empty glass | doing | Claude, 2026-12-31 | Built on branch `claude/project-thread-fjj2qz` ([plan](design/stage-72-plan.md)), with the Stage 71 branch merged in: three chapters, 20 new words, voices. The build, the 193 unit tests, its 180 browser tests, Stage 71's 169 and the story test pass there. Waiting its turn: connects after Stage 71, whose `rv_s71c_end` must lead on to `rv_s72a_intro`; add its three chapters to the story test then. New: the figures `postman` and `postlady`, `src/world/toast.ts`, and `tools/voice/make_voice.py` says 我的计划 with a full 划 and 信上 with a light 上. It has not been tried with the Stage 69 and 70 branches. Not checked by a person: voices, Vietnamese and Hán Việt, a real phone |
| Stage 73, A bell in a dream | doing | Claude, 2026-12-31 | Built on branch `claude/project-thread-033bkc` ([plan](design/stage-73-plan.md)), which starts from the Stage 72 branch with Stage 71 merged in: three chapters, 20 new words, voices. The build, the 194 unit tests and its 166 browser tests pass there; the story test waits until it is linked. Waiting its turn: connects after Stage 72, whose `rv_s72c_end` must lead on to `rv_s73a_intro`; add its three chapters to the story test then. Its own end, `rv_s73c_end`, is where Stage 74 (`rv_s74a_intro`) follows. It uses the figure `nainai` for the grandmother. New: `src/world/bell.ts`, and `tools/voice/make_voice.py` says 干毛巾 with gān and 早晨 with a light end. Not checked by a person: voices, Vietnamese and Hán Việt, a real phone |
| Stage 74, The child after the bell | doing | Claude, 2026-12-31 | Built and tested on branch `claude/project-thread-sbvqjn` ([plan](design/stage-74-plan.md)), with the Stage 73 branch merged in: three chapters, 20 new words, voices. The build and the 195 unit tests pass there, and so do the browser tests of Stages 73 and 74 and the story test (415 together). Waiting its turn: connects after Stage 73, whose `rv_s73c_end` must lead on to `rv_s74a_intro`; add its three chapters to the story test then. Stage 75 is entered from `rv_s74c_end`. New: `src/world/rollcall.ts`, and `tools/voice/make_voice.py` says 教学 as jiàoxué and 教汉语 with jiāo. Not checked by a person: the new voice clips by ear, the Vietnamese and Hán Việt, a real phone, how hard it is to play |
| Stage 75, Two ways to say home | doing | Claude, 2026-12-31 | Built and tested on branch `claude/project-thread-vr3iyp-stage-75` ([plan](design/stage-75-plan.md)), which starts from the Stage 74 branch: three chapters, 20 new words, voices. The build and the 196 unit tests pass there, and so do its 177 browser tests, those of Stage 74 and the story test (the story test does not play this stage yet, as it is not linked). Waiting its turn: connects after Stage 74, whose `rv_s74c_end` must lead on to `rv_s75a_intro`; add its three chapters to the story test then. Stage 76 is entered from `rv_s75c_end`. New: `src/world/nickname.ts` and the figure `translator`. Not checked by a person: the new voice clips by ear, the Vietnamese and Hán Việt, a real phone, how hard it is to play |
| Stage 76, The exam nobody failed | doing | Claude, 2026-12-31 | Built and tested on branch `claude/project-thread-fm6t8f` ([plan](design/stage-76-plan.md)), which starts from the Stage 72 branch: three chapters, 20 new words, voices. The build and the 194 unit tests pass there, and so do its 171 browser tests (the story test was not run, as it is not linked). Waiting its turn: connects after Stage 75, whose `rv_s75c_end` must lead on to `rv_s76a_intro`; add its three chapters to the story test then. Stage 77 is entered from `rv_s76c_end`. The figures `graduate` (grown-up Rui) and `examiner` are there for later stages. Not checked by a person: the voices, the Vietnamese, the Hán Việt, a real phone |
| Stage 77, An interview with a machine | doing | Claude, 2026-12-31 | Built and tested on branch `claude/project-thread-18ntwe-stage-77` ([plan](design/stage-77-plan.md)), which starts from the Stage 73 branch with the Stage 76 branch merged in (it lacks 74 and 75): three chapters, 20 new words, voices. The build and the 196 unit tests pass there, and so do the browser tests of Stages 76 and 77 and the story test (412 together). Waiting its turn: connects after Stage 76, whose `rv_s76c_end` must lead on to `rv_s77a_intro`; add its three chapters to the story test then. Stage 78 is entered from `rv_s77c_end`. Rui is Stage 76's figure `graduate` ("Xiaorui" in English); `professor` is new, and so is `src/world/interview.ts`. Not checked by a person: the voices, the Vietnamese, the Hán Việt, a real phone |
| Stage 78, The form with no second line | doing | Claude, 2026-12-31 | Built and tested on branch `claude/project-thread-hukmea` ([plan](design/stage-78-plan.md)), which starts from the Stage 74 branch: three chapters, 20 new words, voices. The build and the 194 unit tests pass there, and so do its 176 browser tests (the story test was not run, as it is not linked). Waiting its turn: connects after Stage 77, whose `rv_s77c_end` must lead on to `rv_s78a_intro`; add its three chapters to the story test then. Stage 79 is entered from `rv_s78c_end`. Rui is the figure `graduate`, copied unchanged from the Stage 76 branch, so keep one copy when merging. New: `src/world/formdesk.ts`. Not checked by a person: the voices, the Vietnamese, the Hán Việt, a real phone, how hard it is to play |
| Stage 79, A story with two authors | doing | Claude, 2026-12-31 | Built and tested on branch `claude/project-thread-mbfwg8` ([plan](design/stage-79-plan.md)), which starts from the Stage 74 branch: three chapters, 20 new words, voices. The build and the 196 unit tests pass there, and so do its 168 browser tests and the story test (241 together). Waiting its turn: connects after Stage 78, whose `rv_s78c_end` must lead on to `rv_s79a_intro`; add its three chapters to the story test then. Stage 80 follows from `rv_s79c_end`. New: `src/world/magazine.ts`. Not checked by a person: voices, Vietnamese and Hán Việt, a real phone |
| Stage 80, A score across the river | doing | Claude, 2026-12-31 | Built and tested on branch `claude/project-thread-fzcy2g-stage-80` ([plan](design/stage-80-plan.md)), which starts from the Stage 79 branch: three chapters, 20 new words, voices. The build and the 197 unit tests pass there, and so do its browser tests and the story test (244 together; the story test does not play this stage yet, as it is not linked). Waiting its turn: connects after Stage 79, whose `rv_s79c_end` must lead on to `rv_s80a_intro`; add its three chapters to the story test then. Stage 81 follows from `rv_s80c_end`. New: `src/world/match.ts`; `tools/voice/make_voice.py` keeps the second tone of 赢得. The figures are `runner` and `medalist` (the two captains) and `teacher` (the coach). Small fault left: on a computer, 乒乓球 breaks in two on the word card at the end of the first chapter. Not checked by a person: voices, Vietnamese, Hán Việt, a real phone, length and difficulty. |
| Stage 81, Applause in an empty hall | doing | Claude, 2026-12-31 | Built and tested on branch `claude/project-thread-wpofm4` ([plan](design/stage-81-plan.md)), which starts from the Stage 79 branch: three chapters, 20 new words, voices. The build, the 197 unit tests and its 162 browser tests pass there (the story test was not run, as it is not linked). Waiting its turn: connects after Stage 80, whose `rv_s80c_end` must lead on to `rv_s81a_intro`; add its three chapters to the story test then. Stage 82 follows from `rv_s81c_end`. New: `src/world/recital.ts` (the place `recital`), the figures `singer`, `pianist` and `stagehand`, and `tools/voice/make_voice.py` says 弹 alone as tán. Not checked by a person: voices, Vietnamese and Hán Việt, a real phone, how hard it is to play |
| Stage 82, The extra actor | doing | Claude, 2026-12-31 | Built and tested on branch `claude/project-thread-x1nw0s` ([plan](design/stage-82-plan.md)), which starts from the Stage 79 branch: three chapters, 20 new words, voices. The build, the 197 unit tests, its 168 browser tests and the story test pass there (the story test does not play this stage yet, as it is not linked). Waiting its turn: connects after Stage 81, whose `rv_s81c_end` must lead on to `rv_s82a_intro`; add its three chapters to the story test then. Stage 83 follows from `rv_s82c_end`. New: `src/world/backstage.ts` (the place `backstage`), the figures `stager` and `comic`, and `tools/voice/make_voice.py` says 活泼 with a full 泼. Not checked by a person: voices, Vietnamese and Hán Việt, a real phone |
| Stage 83, The station that hears itself | doing | Claude, 2026-12-31 | Built and tested on branch `claude/project-thread-gijqlf` ([plan](design/stage-83-plan.md)), which starts from the Stage 82 branch: three chapters, 20 new words, voices. The build, the 198 unit tests, its 168 browser tests and the story test pass there (the story test does not play this stage yet, as it is not linked). Waiting its turn: connects after Stage 82, whose `rv_s82c_end` must lead on to `rv_s83a_intro`; add its three chapters to the story test then. Stage 84 follows from `rv_s83c_end`. Expect small merge conflicts with `main` in `tests/unit/holds.test.ts` and `tools/voice/make_voice.py`. New: `src/world/onair.ts` (the place `onair`) and the figure `reporter`. Not checked by a person: voices, Vietnamese and Hán Việt, a real phone |
| Stage 84, The nurse's weather board | doing | Claude, 2026-12-31 | Built and tested on branch `claude/project-thread-8vsd0t` ([plan](design/stage-84-plan.md)), which starts from the Stage 82 branch: three chapters, 20 new words, voices. The build, the 197 unit tests, its 165 browser tests and the story test pass there (the story test does not play this stage yet, as it is not linked). Waiting its turn: connects after Stage 83, whose `rv_s83c_end` must lead on to `rv_s84a_intro`; add its three chapters to the story test then. It was built without Stage 83's branch, so merge the two with care. Stage 85 follows from `rv_s84c_end`. New file `src/world/weatherboard.ts`; `make_voice.py` now says 肚子 as dùzi and 血 alone as xiě. Not checked by a person: voices, Vietnamese and Hán Việt, a real phone. |
| Stage 85, A relay with no runners | doing | Claude, 2026-12-31 | On branch `claude/project-thread-9vjwoz` ([plan](design/stage-85-plan.md)). Being built there; connects after Stage 84 |
| Stage 86, A forest on the wire | doing | Claude, 2026-12-31 | On branch `claude/project-thread-wq67si` ([plan](design/stage-86-plan.md)). Being built there; connects after Stage 85 |
| Stage 87, A river of labels | doing | Claude, 2026-12-31 | Built and tested on branch `claude/project-thread-4kg0v8` ([plan](design/stage-87-plan.md)), which starts from the Stage 83 branch: three chapters, 20 new words, voices. The build and the 199 unit tests pass there. Of its 171 browser tests, 170 passed and 1 failed in the full run (a message too short); it passed after the fix. After a later change to two picture boards, the 64 playthrough, sight and bin-board tests passed again and the rest were not rerun. The story test was not run, as it is not linked. Waiting its turn: connects after Stage 86, whose `rv_s86c_end` must lead on to `rv_s87a_intro`; add its three chapters to the story test then. The figure `graduate` is copied from the Stage 76 branch. Not checked by a person: the new voice clips by ear, the Vietnamese and Hán Việt, a real phone |
| Stage 88, The red announcement | doing | Claude, 2026-12-31 | On branch `claude/project-thread-lddbm1` ([plan](design/stage-88-plan.md)). Being built there; connects after Stage 87 |
| Stage 89, The survey of nobody | doing | Claude, 2026-12-31 | On branch `claude/project-thread-0kr8dw` ([plan](design/stage-89-plan.md)). Being built there; connects after Stage 88 |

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
| 44, A laugh behind the lens | doing | - | See "Going on now" |
| 45, Two sisters, one sleeve | doing | - | See "Going on now" |
| 46, Everyone was there | doing | - | See "Going on now" |
| 47, The name on the list | doing | - | See "Going on now" |
| 48, The guest nobody announced | doing | - | See "Going on now" |
| 49, The quiet bank | doing | - | See "Going on now" |
| 50, A class of twenty-one | doing | - | See "Going on now" |
| 51, The line under the picture | doing | - | See "Going on now" |
| 52, The invitation that can say no | doing | - | See "Going on now" |
| 53, One second after | doing | - | See "Going on now" |
| 54, The print that walks | doing | - | See "Going on now" |
| 55, A village under a dot | doing | - | See "Going on now" |
| 56, The bus with no last stop | doing | - | See "Going on now" |
| 57, Sixty seconds to the hour | doing | - | See "Going on now" |
| 58, The circular detour | doing | - | See "Going on now" |
| 59, The suitcase in the sky | doing | - | See "Going on now" |
| 60, Twenty keys and no guests | doing | - | See "Going on now" |
| 61, Return to nobody | doing | - | See "Going on now" |
| 62, The waterfall on a stamp | doing | - | See "Going on now" |
| 63, Rain on a dry day | doing | - | See "Going on now" |
| 64, Breakfast at midnight | doing | - | See "Going on now" |
| 65, The missing flavour | doing | - | See "Going on now" |
| 66, Two prices for one packet | doing | - | See "Going on now" |
| 67, The weight of a shadow | doing | - | See "Going on now" |
| 68, The press that works overtime | doing | - | See "Going on now" |
| 69, Read that line again | doing | - | See "Going on now" |
| 70, The witness in the mirror | doing | - | See "Going on now" |
| 71, A family of postmarks | doing | - | See "Going on now" |
| 72, A toast with an empty glass | doing | - | See "Going on now" |
| 73, A bell in a dream | doing | - | See "Going on now" |
| 74, The child after the bell | doing | - | See "Going on now" |
| 75, Two ways to say home | doing | - | See "Going on now" |
| 76, The exam nobody failed | doing | - | See "Going on now" |
| 77, An interview with a machine | doing | - | See "Going on now" |
| 78, The form with no second line | doing | - | See "Going on now" |
| 79, A story with two authors | doing | - | See "Going on now" |
| 80, A score across the river | doing | - | See "Going on now" |
| 81, Applause in an empty hall | doing | - | See "Going on now" |
| 82, The extra actor | doing | - | See "Going on now" |
| 83, The station that hears itself | doing | - | See "Going on now" |
| 84, The nurse's weather board | doing | - | See "Going on now" |
| 85, A relay with no runners | doing | - | See "Going on now" |
| 86, A forest on the wire | doing | - | See "Going on now" |
| 87, A river of labels | doing | - | See "Going on now" |
| 88, The red announcement | doing | - | See "Going on now" |
| 89, The survey of nobody | doing | - | See "Going on now" |
| 90, A rule in the margin | todo | - | [Plan](design/stage-90-plan.md) ready. Connect after Stage 89 |
| 91, Three tables and one task | todo | - | [Plan](design/stage-91-plan.md) ready. Connect after Stage 90 |
| 92, A bowl for every bank | todo | - | [Plan](design/stage-92-plan.md) ready. Connect after Stage 91 |
| 93, The day between two dates | todo | - | [Plan](design/stage-93-plan.md) ready. Connect after Stage 92 |
| 94, The two ends of a letter | todo | - | [Plan](design/stage-94-plan.md) ready. Connect after Stage 93 |
| 95, The apology in the sorting tray | todo | - | [Plan](design/stage-95-plan.md) ready. Connect after Stage 94 |
| 96, A jar of rain | todo | - | [Plan](design/stage-96-plan.md) ready. Connect after Stage 95 |
| 97, If the line is quiet | todo | - | [Plan](design/stage-97-plan.md) ready. Connect after Stage 96 |
| 98, The extra copy | todo | - | [Plan](design/stage-98-plan.md) ready. Connect after Stage 97 |
| 99, The race with two finish lines | todo | - | [Plan](design/stage-99-plan.md) ready. Connect after Stage 98 |
| 100, A hundred voices | todo | - | [Plan](design/stage-100-plan.md) ready. Connect after Stage 99 |
| 101, The echo in the wire | todo | - | [Plan](design/stage-101-plan.md) ready. Connect after Stage 100 |
| 102, Lanterns on the night shift | todo | - | [Plan](design/stage-102-plan.md) ready. Connect after Stage 101 |
| 103, A letter addressed to you | todo | - | [Plan](design/stage-103-plan.md) ready. Connect after Stage 102 |

## Data and other work

| Work | Owner | Status | What is left |
|---|---|---|---|
| [P0.1 My Words](docs/word-review-plan.md#p01-my-words) | Claude, roadmap thread, 2026-12-31 | on main | **Test game** passed (`cade412`). Not checked: by a person, on a real phone, Vietnamese wording |
| [P0.2 Flashcards on demand](docs/word-review-plan.md#p02-flashcards-on-demand) | Claude, roadmap thread, 2026-12-31 | on main | **Test game** passed (`cade412`). Not checked: by a person, on a real phone, Vietnamese wording |
| [P1.1 Daily review](docs/word-review-plan.md#p11-daily-review) | Claude, roadmap thread, 2026-12-31 | on main | **Test game** passed (`2d796ed`). Not checked: by a person, on a real phone, Vietnamese wording |
| [P1.2 Journey and learning progress](docs/word-review-plan.md#p12-journey-and-learning-progress) | Claude, roadmap thread, 2026-12-31 | on main | **Test game** passed (`2d796ed`). Not checked: by a person, on a real phone, Vietnamese wording |
| [P2 Further practice and exploration](docs/word-review-plan.md#p2-further-practice-and-exploration) | Claude, roadmap thread, 2026-12-31 | on main | Whole roadmap done, with a ribbon on the old tree for each day of practice. **Test game** passed (`79fd5f3`). Not checked: by a person, on a real phone, Vietnamese wording, the walk to the tree |
| Word lists, HSK 1 to 9 | Antigravity | on main | Correct mistakes as they are found |
| Format and checker for grammar and topics | Claude | todo | Asked for in [issue 2](https://github.com/minhha-online/chinese-learn-game/issues/2) |
| Play online: https://minhha-online.github.io/chinese-learn-game/ | Claude | on main | Updates by itself after every push that passes the tests |
| Handover between stages: whose turn it is, clashing names, free stages (`tools/handover/`, rules in `AGENTS.md`) | Claude | on main | Shown in the issue [Handover board](https://github.com/minhha-online/chinese-learn-game/issues/3), which updates itself |
| Faster **Test game**: tests shared evenly over the 20 machines (`tests/integration/share.ts`), and no waiting for pictures nobody looks at | Claude | on main | A full run took 10.5 minutes instead of 27 to 35. A new check calls `p.look()` before its own `page.screenshot`; `p.shot()` does it by itself |
| Grammar and topic data | Antigravity | blocked | Waits for the format above |
| Stage migration documentation | Codex | on main | [Stage index](docs/stages.md) and [plan](docs/stage-migration-plan.md) published. Checked file links and chapter order. |
| Stage migration implementation | Claude, 2026-12-31 | doing | Done: 0.1, 0.2, all of Phases 1 and 2, 3.1, 3.2 (`src/story/resume.ts`) and 3.3 (`src/play/meadow/`: timers, support and lifecycle; `picnic.ts` still passes the old names on). No stage folder has moved. Next: 3.4, separate scene installation, after **Test game** passes with 3.3 |

## Waiting for the person

- The person plays when every stage is done (their word, 2026-12-30). Until then, don't wait for them to play or approve: go on with the next stage.
- Play Stages 1 to 20, and say which are approved.
- Read the Vietnamese lines and the new Hán Việt readings of Stages 10 to 20.
- Have a native speaker listen to the recorded voice.

## Latest

Newest first, at most 10 lines: date, who, what changed.

- 2026-12-31, Claude, roadmap thread: the old tree gets a ribbon for each day of practice, on `main`, **Test game** passed. The word-review roadmap is done.
- 2026-12-31, Claude: Stage 87, A river of labels, is built and tested on its branch and waits its turn after Stage 86.
- 2026-12-31, Claude: claimed Stage 89.
- 2026-12-31, Claude: claimed Stage 88.
- 2026-12-31, Claude: Stage 84 is built and tested on its branch and waits its turn after Stage 83.
- 2026-12-31, Claude: Stage 75, Two ways to say home, is built and tested on its branch. It waits to be connected after Stage 74.
- 2026-12-31, Claude, scheduled: Stages 44 to 48 are connected after Stage 43 in one push, with 100 new words.
- 2026-12-31, Claude: claimed Stage 87.
- 2026-12-31, Claude, migration: 3.3 pushed, the meadow's lifecycle is in `src/play/meadow/`.
- 2026-12-31, Claude: Stage 81 is built and tested on its branch and waits its turn after Stage 80.

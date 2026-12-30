# Status

What is done, what is going on and what is left. Every AI reads this page first and updates it last (rules: `AGENTS.md`, "Status page").

**Status words:** `todo` nobody works on it · `doing` claimed · `blocked` waits for something · `on main` built, tested and reachable by playing from the start.
**Approved** is filled in only when the person says so.

## Going on now

| Work | Status | Who, since | What is left |
|---|---|---|---|
| Stage 25, The minute that went missing | doing | Claude, 2026-12-30 | **Connecting now: Claude, scheduled, 2026-12-30 18:55 UTC.** Built and connected after Stage 24 (`qc_end -> ma_intro`), from branch `claude/beautiful-mendel-axhj4v` ([plan](design/stage-25-plan.md)). Waiting for **Test game** on `main`. Its last step is `mc_end`. Not checked by a person: voice, Vietnamese and 20 Hán Việt readings, a real phone |
| Stage 26, The first driver's kitchen | doing | Claude, 2026-12-30 | Built and tested on branch `claude/epic-dirac-4kkywy` ([plan](design/stage-26-plan.md)): the build, the unit tests, its own 155 browser tests, the gate's and the story test pass; its 95 voice clips are made (Stages 9, 19 and 21 share code with it: their tests passed before the clips and the last fix at the gate). Waiting its turn: connects after Stage 25, whose `mc_end` must lead on to `ga_intro`; add its three chapters to the story test then. Stage 25's `tests/unit/voice.test.ts` must then also find `过:hsk2_0047`, the second 过. Not checked by a person: voice (above all 过 alone, guo and guò), Vietnamese and 20 Hán Việt readings, a real phone |
| Stage 27, Ten thousand journeys | doing | Claude, 2026-12-30 | Built and tested on branch `claude/project-thread-vpd3ir` ([plan](design/stage-27-plan.md)): its own 158 browser tests, the unit tests and the build pass there; the story test waits for Stage 26. Waiting its turn: connects after Stage 26. Not checked by a person: voice, Vietnamese and 20 Hán Việt readings, a real phone |
| Stage 28, One more minute | doing | Claude, 2026-12-30 | Built and tested on branch `claude/wonderful-allen-i5bjxl` ([plan](design/stage-28-plan.md)): build, unit tests, its own browser tests, those of Stage 19 and the story test pass there. Waiting its turn: connects after Stage 27, whose last step must lead on to `za_intro`. **When connecting:** keep `book.key` from Stage 26 in `src/play/ask.ts`, and check that both 过 can be learned in the Land 2 ticket book, or it never reaches 198/198. Not checked by a person: voice, Vietnamese and 18 Hán Việt readings, a real phone |
| Stage 29, The letter that came back | doing | Claude, 2026-12-30 | Built and tested on branch `claude/project-thread-vpd3ir-stage-29` ([plan](design/stage-29-plan.md)): its own 157 browser tests, the unit tests and the build pass there; the story test waits for Stage 28. Waiting its turn: connects after Stage 28. Not checked by a person: voice, Vietnamese and Hán Việt readings, a real phone |
| Stage 30, Yesterday's train | doing | Antigravity, 2026-12-30 | Built and tested on branch `antigravity/stage-30` ([plan](design/stage-30-plan.md)): 90 new voice clips (180 mp3s incl. slow; `check_voice.py` clean), build (`dist/` and `dist-single/`), unit tests (17 files, 138 tests), and all 142 of its browser tests (`tests/integration/land3stage30.spec.ts`) pass there. **Waiting its turn:** connects after Stage 29; `l3s30c_end` left unlinked for Stage 31. Branch adds minimal HSK 3 loading and backwards-compatible `ids` override support for `hsk3_0087` (*děi*, leaving `hsk2_0032` *de* and `hsk3_0083` *dé* untouched) plus `Heard.miss` in `craft.ts`, touching shared files (`data/stages/stages.json`, `src/content/{land1,content}.ts`, `src/audio.ts`, `src/play/{ask,cards,craft,mend,order,panel,play}.ts`, `src/world/{models,picnic}.ts`, `src/stages/picnic.ts`, `src/game/holds.ts`, `data/voice_list.json`, `tools/voice/make_voice.py`) to reconcile when Stage 29 lands. Not checked by a person: voice, Vietnamese and 20 Hán Việt readings, a real phone |
| Stage 31, North on the back | doing | Claude, 2026-12-30 | Built and tested on branch `claude/project-thread-vpd3ir-stage-31` ([plan](design/stage-31-plan.md)): its own 161 browser tests, the unit tests and the build pass. Waiting its turn: connects after Stage 30. Not checked by a person: the new voice clips by ear, the Vietnamese and Hán Việt, a real phone |
| Stage 32, The crossing that never ends | doing | Claude, 2026-12-30 | Built and tested on branch `claude/vigilant-davinci-04g64a` ([plan](design/stage-32-plan.md)): its own 157 browser tests, the story test, the unit tests and the build pass there. Waiting its turn: connects after Stage 31, whose `l3s31c_end` must lead on to `l3s32a_intro`. Not checked by a person: voice, Vietnamese and 20 Hán Việt readings, a real phone |
| Stage 33, Room zero | doing | Claude, 2026-12-30 | Built and tested on branch `claude/loving-mayer-b1gbx8` ([plan](design/stage-33-plan.md)): its own 164 browser tests, the unit tests, the story test and the build pass there. Waiting its turn: connects after Stage 32, whose `l3s32c_end` must lead on to `l3s33a_intro`. The branch already holds Stages 27 and 29. Not checked by a person: voice, Vietnamese and 20 Hán Việt readings (卡 and 层 are the least sure), a real phone |
| Stage 34, A house in a suitcase | doing | Claude, 2026-12-30 | Built and tested on branch `claude/project-thread-lndyxd` ([plan](design/stage-34-plan.md)): its own 159 browser tests, the unit tests, the story test and the build pass there. Waiting its turn: connects after Stage 33, whose `l3s33c_end` must lead on to `l3s34a_intro`; add its three chapters to the story test then. Not checked by a person: voice, Vietnamese and how it plays |
| Stage 35, Dinner for an empty chair | doing | Claude, 2026-12-30 | Built and tested on branch `claude/modest-bohr-a0150w` ([plan](design/stage-35-plan.md)): the build, the unit tests and its own 163 browser tests pass there. Waiting its turn: connects after Stage 34, whose last step must lead on to `l3s35a_intro`; add its three chapters to the story test then. It stands on Stage 29's branch, so the board lists clashes with Stages 27 and 29 until those are on `main`. Not checked by a person: voice, Vietnamese and 20 Hán Việt readings, a real phone |
| Stage 36, A cake by the half kilo | doing | Claude, 2026-12-30 | Built and tested on branch `claude/project-thread-vpd3ir-stage-36` ([plan](design/stage-36-plan.md)): its own 172 browser tests, the unit tests and the build pass. Waiting its turn: connects after Stage 35. Not checked by a person: the new voice clips by ear, the Vietnamese and Hán Việt, a real phone |
| Stage 37, The coat with nobody in it | doing | Claude, 2026-12-30 | Built and tested on branch `claude/friendly-turing-1nzuq7` ([plan](design/stage-37-plan.md)): its own 162 browser tests, the story test, the unit tests and the build pass there. Waiting its turn: connects after Stage 36, whose last step must lead on to `l3s37a_intro`; add its three chapters to the story test then. Not checked by a person: voice, Vietnamese and 20 Hán Việt readings, a real phone |
| Stage 38, The panda's second shadow | doing | Claude, 2026-12-30 | Built and tested on branch `claude/project-thread-vpd3ir-stage-38` ([plan](design/stage-38-plan.md)): its own 168 browser tests, the unit tests and the build pass. Waiting its turn: connects after Stage 37. Not checked by a person: the new voice clips by ear, the Vietnamese and Hán Việt, a real phone |
| Stage 39, Four seasons before lunch | doing | Claude, 2026-12-30 | Built and tested on branch `claude/project-thread-lndyxd-stage-39` ([plan](design/stage-39-plan.md)): its own 159 browser tests, the unit tests and the build pass there. Waiting its turn: connects after Stage 38, whose `l3s38c_end` must lead on to `l3s39a_intro`; add its three chapters to the story test then. Not checked by a person: voice, Vietnamese and how it plays |
| Stage 40, The class that never graduates | doing | Claude, 2026-12-30 | Built and tested on branch `claude/peaceful-cerf-ktfjwr` ([plan](design/stage-40-plan.md)): the build, the unit tests, its own browser tests and the story test pass there. Waiting its turn: connects after Stage 39, whose last step must lead on to `l3s40a_intro`; add its three chapters to the story test then. Not checked by a person: voice, Vietnamese and 20 Hán Việt readings, a real phone |
| Stage 41, The borrowed ending | doing | Claude, 2026-12-30 | Built and tested on branch `claude/charming-cannon-i6w1lf` ([plan](design/stage-41-plan.md)): the build, the unit tests, its own 162 browser tests, the story test and those of the morning gate and Stages 9, 21 and 29 pass there. Waiting its turn: connects after Stage 40, whose last step must lead on to `l3s41a_intro`; add its three chapters to the story test then. The branch already holds Stages 27 and 29. Not checked by a person: voice (above all 还, huán), Vietnamese and 19 Hán Việt readings, a real phone |
| Stage 42, The other winner | doing | Claude, 2026-12-30 | Built and tested on branch `claude/project-thread-lndyxd-stage-42` ([plan](design/stage-42-plan.md)): its own 159 browser tests, the unit tests and the build pass there. Waiting its turn: connects after Stage 41, whose `l3s41c_end` must lead on to `l3s42a_intro`; add its three chapters to the story test then. Not checked by a person: voice, Vietnamese and how it plays |
| Stage 43, The visitor's toothbrush | doing | Claude, 2026-12-30 | Built and tested on branch `claude/project-thread-vpd3ir-stage-43` ([plan](design/stage-43-plan.md)): its own 167 browser tests, the unit tests and the build pass. Waiting its turn: connects after Stage 42. Not checked by a person: the new voice clips by ear, the Vietnamese and Hán Việt, a real phone |
| Stage 44, A laugh behind the lens | doing | Claude, 2026-12-30 | Built and tested on branch `claude/nice-cerf-fu30i5` ([plan](design/stage-44-plan.md)): the build, the unit tests, its own browser tests and the story test pass there, and so do the older stages' tests of finishing a chapter and of cards, which share code with it. Waiting its turn: connects after Stage 43, whose last step must lead on to `l3s44a_intro`; add its three chapters to the story test then. The branch also loads HSK 3 words and changes shared files, to reconcile with the stages before it. Not checked by a person: voice, Vietnamese and 20 Hán Việt readings, a real phone |
| Stage 45, Two sisters, one sleeve | doing | Claude, 2026-12-30 | On branch `claude/adoring-volta-noh0oa` ([plan](design/stage-45-plan.md)). Built and tested there: its own browser tests, those of Stage 29, the picnic, journey, class photo and font tests, the story test, the unit tests and both builds pass. Waiting its turn: connects after Stage 44, whose last step must lead on to `l3s45a_intro`; add its three chapters to the story test then, and link `l3s45c_end` to `l3s46a_intro` when Stage 46 connects. Not checked by a person: voice, Vietnamese and 20 Hán Việt readings, a real phone |
| Stage 46, Everyone was there | doing | Claude, 2026-12-30 | Built and tested on branch `claude/quirky-lamport-merm6e` ([plan](design/stage-46-plan.md)): its own 166 browser tests, those of Stage 29, the story test, the unit tests and the build pass there. Waiting its turn: connects after Stage 45, whose last step must lead on to `l3s46a_intro`. Not checked by a person: voice, Vietnamese and 20 Hán Việt readings, a real phone |
| Stage 47, The name on the list | doing | Claude, 2026-12-30 | Built and tested on branch `claude/project-thread-lndyxd-stage-47` ([plan](design/stage-47-plan.md)): its own 163 browser tests, the unit tests and the build pass there. Waiting its turn: connects after Stage 46, whose `l3s46c_end` must lead on to `l3s47a_intro`; add its three chapters to the story test then. Not checked by a person: voice, Vietnamese and how it plays |
| Stage 48, The guest nobody announced | doing | Claude, 2026-12-30 | Built and tested on branch `claude/project-thread-0mlsdc` ([plan](design/stage-48-plan.md)): 161 browser tests, the unit tests and the story test pass there. Waiting its turn: connects after Stage 47, whose last step must lead on to `l3s48a_intro`; add its three chapters to the story test then. Not checked by a person: voice, Vietnamese and 20 Hán Việt readings, a real phone |
| Stage 49, The quiet bank | doing | Claude, 2026-12-30 | Built and tested on branch `claude/project-thread-vpd3ir-stage-49` ([plan](design/stage-49-plan.md)): its own 167 browser tests, the unit tests and the build pass. Waiting its turn: connects after Stage 48. Not checked by a person: the new voice clips by ear, the Vietnamese and Hán Việt, a real phone |
| Stage 50, A class of twenty-one | doing | Claude, 2026-12-30 | Built and tested on branch `claude/project-thread-lndyxd-stage-50` ([plan](design/stage-50-plan.md)): its own 161 browser tests, the unit tests and the build pass there. Waiting its turn: connects after Stage 49, whose `l3s49c_end` must lead on to `l3s50a_intro`; add its three chapters to the story test then. Not checked by a person: voice, Vietnamese and how it plays |
| Stage 51, The line under the picture | doing | Claude, 2026-12-30 | Built and tested on branch `claude/project-thread-vpd3ir-stage-51` ([plan](design/stage-51-plan.md)): its own 167 browser tests (6 failed at first; those 6 passed again after the last fix, the other 161 were not run again), the unit tests and the build pass. Waiting its turn: connects after Stage 50. Not checked by a person: voice, Vietnamese and Hán Việt readings, a real phone |
| Stage 52, The invitation that can say no | doing | Claude, 2026-12-30 | Built and tested on branch `claude/project-thread-0mlsdc-stage-52` ([plan](design/stage-52-plan.md)): 164 browser tests, the unit tests and the story test pass there. Waiting its turn: connects after Stage 51, whose last step must lead on to `l3s52a_intro`; add its three chapters to the story test then. Not checked by a person: voice, Vietnamese and 20 Hán Việt readings, a real phone |
| Stage 53, One second after | doing | Claude, 2026-12-30 | Built and tested on branch `claude/project-thread-vpd3ir-stage-53` ([plan](design/stage-53-plan.md)): its own 173 browser tests, the unit tests and the build pass. Waiting its turn: connects after Stage 52. Not checked by a person: the new voice clips by ear, the Vietnamese and Hán Việt, a real phone |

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
| 25, The minute that went missing | doing | - | See "Going on now" |
| 26, The first driver's kitchen | doing | - | See "Going on now" |
| 27, Ten thousand journeys | doing | - | See "Going on now" |
| 28, One more minute | doing | - | See "Going on now" |
| 29, The letter that came back | doing | - | See "Going on now" |
| 30, Yesterday's train | doing | - | See "Going on now" |
| 31, North on the back | doing | - | See "Going on now" |
| 32, The crossing that never ends | doing | - | See "Going on now" |
| 33, Room zero | doing | - | See "Going on now" |
| 34, A house in a suitcase | doing | - | See "Going on now" |
| 35, Dinner for an empty chair | doing | - | See "Going on now" |
| 36, A cake by the half kilo | doing | - | See "Going on now" |
| 37, The coat with nobody in it | doing | - | See "Going on now" |
| 38, The panda's second shadow | doing | - | See "Going on now" |
| 39, Four seasons before lunch | doing | - | See "Going on now" |
| 40, The class that never graduates | doing | - | See "Going on now" |
| 41, The borrowed ending | doing | - | See "Going on now" |
| 42, The other winner | doing | - | See "Going on now" |
| 43, The visitor's toothbrush | doing | - | See "Going on now" |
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

## Data and other work

| Work | Owner | Status | What is left |
|---|---|---|---|
| Word lists, HSK 1 to 9 | Antigravity | on main | Correct mistakes as they are found |
| Format and checker for grammar and topics | Claude | todo | Asked for in [issue 2](https://github.com/minhha-online/chinese-learn-game/issues/2) |
| Play online: https://minhha-online.github.io/chinese-learn-game/ | Claude | on main | Updates by itself after every push that passes the tests |
| Handover between stages: whose turn it is, clashing names, free stages (`tools/handover/`, rules in `AGENTS.md`) | Claude | on main | Shown in the issue [Handover board](https://github.com/minhha-online/chinese-learn-game/issues/3), which updates itself |
| Faster **Test game**: tests shared evenly over the 20 machines (`tests/integration/share.ts`), and no waiting for pictures nobody looks at | Claude | on main | A full run took 10.5 minutes instead of 27 to 35. A new check calls `p.look()` before its own `page.screenshot`; `p.shot()` does it by itself |
| Grammar and topic data | Antigravity | blocked | Waits for the format above |
| HSK 4 story and plans, Stages 54–103 | Codex, 2026-12-30 | doing | Design and vocabulary audit only. No stage implementation claims |

## Waiting for the person

- The person plays when every stage is done (their word, 2026-12-30). Until then, don't wait for them to play or approve: go on with the next stage.
- Play Stages 1 to 20, and say which are approved.
- Read the Vietnamese lines and the new Hán Việt readings of Stages 10 to 20.
- Have a native speaker listen to the recorded voice.

## Latest

Newest first, at most 10 lines: date, who, what changed.

- 2026-12-30, Claude: Stage 53, the last planned stage, is built and tested on its branch, and waits to connect after Stage 52.
- 2026-12-30, Claude, scheduled: Stage 25 is connected after Stage 24 (`qc_end -> ma_intro`), with 20 new words; its own tests, Stage 24's, the gate's and the story test pass, and **Test game** on `main` comes next. In the checks, the state of An's watch is now `place.hands`, as `place.watch` belongs to Stage 24.
- 2026-12-30, Claude: Stages 47 and 50 are built and tested on their branches, with 197 new voice clips, and wait to connect after Stages 46 and 49.
- 2026-12-30, Claude: Stages 49 and 51 are built and tested on their branches, and wait to connect after Stages 48 and 50.
- 2026-12-30, Claude: Stage 44 is built and tested on its branch, with 101 new voice clips, and waits to connect after Stage 43.
- 2026-12-30, Claude: Stage 45 is built and tested on its branch, with 100 new voice lines, and waits to connect after Stage 44.
- 2026-12-30, Claude: Stage 52 is built and tested on its branch, with 103 new voice clips, and waits to connect after Stage 51. The handover board no longer reports names as clashing when a later stage was built on top of an earlier one.
- 2026-12-30, Claude: Stage 24 is on `main` after Stage 23 (`xc_end -> qa_intro`), with 20 new words; every test passed there.
- 2026-12-30, Claude: Stage 48 is built and tested on its branch, with 97 new voice clips, and waits to connect after Stage 47.
- 2026-12-30, Claude: Stage 42 is built and tested on its branch and waits to connect after Stage 41. Its branch also fixes the morning gate, which credited an answer about 得 to another word written the same.

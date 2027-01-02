# Status

What is done, what is going on and what is left. Every AI reads this page first and updates it last (rules: `AGENTS.md`, "Status page").

**Status words:** `todo` nobody works on it · `doing` claimed · `blocked` waits for something · `on main` built, tested and reachable by playing from the start.
**Approved** is filled in only when the person says so.

## Going on now

| Work | Status | Who, since | What is left |
|---|---|---|---|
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
| 84, The nurse's weather board | on main | - | Not checked by a person: voice, Vietnamese and Hán Việt readings, a real phone |
| 85, A relay with no runners | on main | - | Not checked by a person: voice, Vietnamese and Hán Việt readings, a real phone |
| 86, A forest on the wire | on main | - | Not checked by a person: voice, Vietnamese and Hán Việt readings, a real phone |
| 87, A river of labels | on main | - | Not checked by a person: voice, Vietnamese and Hán Việt readings, a real phone |
| 88, The red announcement | on main | - | Not checked by a person: voice, Vietnamese and Hán Việt readings, a real phone |
| 89, The survey of nobody | on main | - | Not checked by a person: voice, Vietnamese and Hán Việt readings, a real phone |
| 90, A rule in the margin | on main | - | Not checked by a person: voice, Vietnamese and Hán Việt readings, a real phone |
| 91, Three tables and one task | on main | - | Not checked by a person: voice, Vietnamese and Hán Việt readings, a real phone |
| 92, A bowl for every bank | on main | - | Not checked by a person: voice, Vietnamese and Hán Việt readings, a real phone |
| 93, The day between two dates | on main | - | Not checked by a person: voice, Vietnamese and Hán Việt readings, a real phone |
| 94, The two ends of a letter | on main | - | Not checked by a person: voice, Vietnamese and Hán Việt readings, a real phone |
| 95, The apology in the sorting tray | on main | - | Not checked by a person: voice, Vietnamese and Hán Việt readings, a real phone |
| 96, A jar of rain | on main | - | Not checked by a person: voice, Vietnamese and Hán Việt readings, a real phone |
| 97, If the line is quiet | on main | - | Not checked by a person: voice, Vietnamese and Hán Việt readings, a real phone |
| 98, The extra copy | on main | - | Not checked by a person: voice, Vietnamese and Hán Việt readings, a real phone |
| 99, The race with two finish lines | on main | - | Not checked by a person: voice, Vietnamese and Hán Việt readings, a real phone |
| 100, A hundred voices | on main | - | Not checked by a person: voice, Vietnamese and Hán Việt readings, a real phone |
| 101, The echo in the wire | on main | - | Not checked by a person: voice, Vietnamese and Hán Việt readings, a real phone |
| 102, Lanterns on the night shift | on main | - | Not checked by a person: voice, Vietnamese and Hán Việt readings, a real phone |
| 103, A letter addressed to you | on main | - | Not checked by a person: voice, Vietnamese and Hán Việt readings, a real phone |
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
| [P2 Further practice and exploration](docs/word-review-plan.md#p2-further-practice-and-exploration) | Claude, roadmap thread, 2026-12-31 | on main | P0–P2 shipped, including a ribbon on the old tree for each day of practice. **Test game** passed (`79fd5f3`). Not checked: by a person, on a real phone, Vietnamese wording, the walk to the tree |
| [P3 · Beginner exploration plan](docs/word-review-plan.md#p3-beginner-exploration-and-larger-maps) | Codex, 2027-01-02 | on main | Documentation only (`658c51c`). P3.1–P3.5 describe proposed work. Keep the existing P2 walk and I03 activities. |
| [P3.1 · Check the opening and tree walk](docs/word-review-plan.md#p31) | Claude (exploration thread), 2027-01-02 | doing | **Test game** passed (`5e402f4c`). The scripted check is done: on an upright phone the first listening test now shows all three things, and edge arrows stay off the top bar ([results](docs/word-review-plan.md#p31-results-scripted-2027-01-02-from-4a38f48e)). Left: a beginner on a real phone |
| [P3.2 · Tea for Two](docs/word-review-plan.md#p32) | Claude (exploration thread), 2027-01-02 | on main | **On for everyone** (the person asked, 2027-01-02). **Test game** passed (`5e402f4c`). Not checked: a person, a real phone, the Vietnamese and English drafts |
| [P3.3 · Clues at real village places](docs/word-review-plan.md#p33) | Claude (exploration thread), 2027-01-02 | on main | **On for everyone** (the person asked, 2027-01-02). **Test game** passed (`5e402f4c`). The bench has no place in the village, so its clue keeps to the buttons. Not checked: a person, a real phone |
| [P3.4 · Decide whether to expand](docs/word-review-plan.md#p34) | Claude (exploration thread), 2027-01-02 | blocked | The [observer's sheet](docs/exploration/pilot.md) and both ways of doing the errand are ready. Waits for about ten consenting beginners. P3.5 (the riverside path) and P4 wait for this |
| [P4–P12 · Exploration roadmap](docs/word-review-plan.md#exploration-roadmap) | Codex, 2027-01-02 | on main | Plan only (`85b2e19`). Follow P3.4 and P3.5 before extending the route. Reuse finished work and check the [phase dependencies](docs/word-review-plan.md#exploration-roadmap) before claiming implementation. |
| [P5.1 · Inspect village objects](docs/word-review-plan.md#p5) | Claude (exploration thread), 2027-01-02 | on main | **On for everyone** (the person asked, 2027-01-02). **Test game** passed (`5e402f4c`). A tap on five village things shows and says their words. Not checked on a real phone. |
| [P5.2 · Enter and leave the tea shop](docs/word-review-plan.md#p5) | Claude (exploration thread), 2027-01-02 | on main | **On for everyone** (the person asked, 2027-01-02). **Test game** passed (`5e402f4c`). A house beside the tea stall is a tea shop: look at five things, pour 茶 or 水, carry it to the table. Not checked on a real phone. |
| [P6 · The tea seller’s day](docs/word-review-plan.md#p6) | Claude (exploration thread), 2027-01-02 | on main | **On for everyone** (the person asked, 2027-01-02). **Test game** passed (`7ee818e9`). Not checked on a real phone. The tea seller is at the stall in the morning and by the old tree in the evening, greets by what was said before and remembers a shared cup. |
| [P8.1 · Fill a dry channel, float a boat](docs/word-review-plan.md#p8) | Claude (exploration thread), 2027-01-02 | on main | **On for everyone** (the person asked, 2027-01-02). **Test game** passed (`7ee818e9`). Not checked on a real phone. 水 floats a boat in a dry channel by the village gate. |
| [P8.2 · More characters to use: 开, 大 and 小, 上 and 下](docs/word-review-plan.md#p8) | Claude (exploration thread), 2027-01-02 | on main | **On for everyone** (the person asked, 2027-01-02). **Test game** passed (`7ee818e9`). Not checked on a real phone. 开, 大 and 小, 上 and 下 change things by the village gate. |
| [P9 · Find a painted tile and keep it](docs/word-review-plan.md#p9) | Claude (exploration thread), 2027-01-02 | on main | **On for everyone** (the person asked, 2027-01-02). **Test game** passed (`7ee818e9`). Not checked on a real phone. An old sign leads to a painted tile behind the old tree, kept in a box in the Journey. Not checked: two real devices. |
| [P10.1 · An order at the bun stall](docs/word-review-plan.md#p10) | Claude (exploration thread), 2027-01-02 | on main | **On for everyone** (the person asked, 2027-01-02). **Test game** passed (`7ee818e9`). Not checked on a real phone. A buyer asks for one to three 包子. The order sentences use the device's voice. |
| [P10.2 · Cook an order](docs/word-review-plan.md#p10) | Claude (exploration thread), 2027-01-02 | on main | **On for everyone** (the person asked, 2027-01-02). **Test game** passed (`5b747721`). Not checked on a real phone. |
| [P10.3 · Grow and pick flowers](docs/word-review-plan.md#p10) | Claude (exploration thread), 2027-01-02 | on main | **On for everyone** (the person asked, 2027-01-02). **Test game** passed (`5b747721`). Not checked on a real phone. |
| [P11.1 · A room to put the tile in](docs/word-review-plan.md#p11) | Claude (exploration thread), 2027-01-02 | on main | **On for everyone** (the person asked, 2027-01-02). **Test game** passed (`7ee818e9`). Not checked on a real phone. The painted tile goes on the table, by the window or under the chair. Not checked: two real devices. |
| [P11.2 · The ink companion at home](docs/word-review-plan.md#p11) | Claude (exploration thread), 2027-01-02 | on main | **On for everyone** (the person asked, 2027-01-02). **Test game** passed (`5b747721`). Not checked on a real phone. |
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
| Write from memory in the book: all the words, the ones not known yet, a quick ten, or words the player picks; then the wrong ones again (Trang's request) | Claude (writing practice thread), 2027-01-02 | on main | In the online game: `src/book/choose.ts`. **Test game** passed (`d7f43e83`). Not checked: by a person, on a real phone, Vietnamese wording |
| [Journal, Hanzi and listening upgrade](docs/hanzi-journal/IMPLEMENTATION.md), J1–J6 and A1–A4 | Claude (journal thread), 2027-01-02 | doing | Claimed at Trang's request. Changes `src/book/`, new files for the journal, Hanzi and listening, and adds to `src/audio.ts` (not its pause-on-leaving code). A5 is not claimed |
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
| Mobile app and offline roadmap | Codex, 2027-01-02 | on main | [M01–M10 and implementation prompt](docs/mobile-app-and-offline.md#implementation-prompt). Documentation only. Existing U10, U11 and X05 claims stay in place. |
| [M01 · Mobile and offline baseline](docs/mobile-app-and-offline.md#m01) | Claude (mobile thread), 2027-01-02 | on main | [Baseline](docs/mobile/baseline.md). Documentation only. The offline demo's file list does not fit the published (sign-in) build, and 20 Land 4 weather words have no recording. No phone tried. |
| [M02 · Accounts and recovery](docs/mobile-app-and-offline.md#m02) | Claude (mobile thread), 2027-01-02 | blocked | [Accounts](docs/mobile/accounts.md): recovery and shared-device checks with test accounts; a signed-in learner is no longer shown a guest game when the account fails to load. 306 story, village and old-save tests and the account tests pass. Open: real devices and the pilot ([list](docs/mobile/device-checks.md)). **Test game** passed (`8c24dbf6`). |
| [M03 · Install from the home screen](docs/mobile-app-and-offline.md#m03) | Claude (mobile thread), 2027-01-02 | blocked | [Install button](docs/mobile/install.md) and manifest on test builds only, off in the official game; 313 browser tests passed. The upgrade thread, which holds X05, agreed to the change in the build files. Left: install on a real iPhone and Android phone. **Test game** passed (`8c24dbf6`). Waits for a real phone. |
| [M04 · Verified packs](docs/mobile-app-and-offline.md#m04) | Claude (mobile thread), 2027-01-02 | doing | [Packs](docs/mobile/packs.md): the file list now comes from the build, and the plain and sign-in builds both start offline and play the tutorial. One pack per land, **not offered** until each is played offline; each land's recordings were checked by playing its chapters with only its packs. Extends U11's offline files, which the upgrade thread said it leaves to this task. Not on in the published game. No phone tried. |
| [M05 · Manage downloads](docs/mobile-app-and-offline.md#m05) | Claude (mobile thread), 2027-01-02 | blocked | [Downloads](docs/mobile/downloads.md): sizes, stages, updates, repair and download all on the offline page; its tests pass. Nothing is on in the published game. Open: the in-game screen goes with turning offline on. Waits for offline play to be turned on. |
| [M06 · Speed and battery](docs/mobile-app-and-offline.md#m06) | Claude (mobile thread), 2027-01-02 | blocked | [Speed](docs/mobile/speed.md): measured on a computer only; lighter graphics walks at 33 ms there against 83–200, and startup has not grown. Open: a real phone. Waits for a real phone. |
| [M07 · Resume after interruptions](docs/mobile-app-and-offline.md#m07) | Claude (mobile thread), 2027-01-02 | on main | [Resume](docs/mobile/resume.md): sound and held input stop when the game is left; closing it mid-writing or after an answer loses nothing. 310 tests pass. Open: a real phone (calls, screen lock, low memory). **Test game** passed (`8c24dbf6`). |
| [M08 · Phone controls and layout](docs/mobile-app-and-offline.md#m08) | Claude (mobile thread), 2027-01-02 | on main | [Layout](docs/mobile/layout.md): fixed a writing sheet too small to use on a small phone held sideways; touch writing and rotation checked on emulated phones. No real phone tried. A square cut off on a sideways phone with the browser bar showing is fixed; **Test game** passed (`8c24dbf6`). Not checked: a real phone. |
| [M09 · Updates and rollback](docs/mobile-app-and-offline.md#m09) | Claude (mobile thread), 2027-01-02 | doing | [Updates](docs/mobile/updates.md): update and rollback rehearsed on a local test site; two update faults fixed; 307 tests pass. Nothing is on in the published game. Open: signed in with offline packs, a published test site, a real phone. |
| [Phone checks without a phone](tools/phones/README.md) | Claude (phone-testing thread), 2027-01-02 | doing | Plays the game on a simulated iPhone and a simulated Android phone on GitHub: title, touch writing, resume, home screen, offline. Being built on branch `claude/project-thread-eehg4s`. Real-device rows stay open. |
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
| [E07A · Run optional clues and safe exits](docs/learning-efficiency.md#e07) | Claude (E01A thread), 2027-01-01 | on main | I03 uses the quest rules and place buttons in the village lantern. A separate preview remains available. [Handoff](docs/efficiency/e07a/handoff.md). **Test game** passed (`5aef0e0e`) |
| [E07B · Village clues and reachability checks](docs/learning-efficiency.md#e07) | Claude (E01A thread), 2027-01-01 | on main | I03 uses both clue chains. The checker validates the graph. The draft text still needs a reader. [Handoff](docs/efficiency/e07b/handoff.md). **Test game** passed (`5aef0e0e`) |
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
| [I05 · Pilot and release](docs/learning-efficiency.md#i05) | Claude (E01A thread), 2027-01-01 | blocked | [Pilot and release notes](docs/efficiency/i05/notes.md) for all ten. All ten are enabled. The learner pilot still needs playtesters. |

## Waiting for the person

- The person plays when every stage is done (their word, 2026-12-30). Until then, don't wait for them to play or approve: go on with the next stage.
- Play Stages 1 to 20, and say which are approved.
- Read the Vietnamese lines and the new Hán Việt readings of Stages 10 to 20.
- Have a native speaker listen to the recorded voice.
- Sign-in is on for everyone. Still to try: a phone. Then comes the [pilot](docs/accounts-pilot.md).
- Say whether the card of 时间表 becomes “bảng giờ; thời gian biểu” (B12 of the [Vietnamese review](docs/vietnamese-review-stages-54-63.md)).

## Latest

Newest first, at most 10 lines: date, who, what changed.

- 2027-01-02, Codex: [Implementation brief and prompt](docs/hanzi-journal/IMPLEMENTATION.md) for the [journal](docs/hanzi-journal/README.md) and [audio demo](docs/hanzi-journal/audio.md). Documentation only. Game integration, voice review and real-device checks remain.
- 2027-01-02, Claude (test speed thread): **Test game** is now **quick by day and full by night** (the person's choice): quick until 11 PM, every test at 11:03 PM instead of 10:03 PM ([the rule for every AI](AGENTS.md)). Whoever repairs a failed night starts after 1:00 AM, and waits if the full run is still going. This replaces the 10 PM plan. The first quick run passed in 12 minutes (`5b747721`); the first 11:03 PM full run has not happened yet.
- 2027-01-02, Claude (exploration thread): all the village extras (P3.2 to P11.2) are **switched on for everyone** (the person asked); their buttons fold into one **Dạo làng** button. **Test game** passed (`5b747721`) and they are live.
- 2027-01-02, Claude (mobile thread): sound and held keys now stop when the game is left for another app (M07, [notes](docs/mobile/resume.md)). Waiting for **Test game**.
- 2027-01-02, Claude (mobile thread): a signed-in player whose account fails to load is now asked to try again, not shown a guest game (M02). The offline download page shows sizes, updates and repairs files (M05). **Test game** passed (`8c24dbf6`).
- 2027-01-02, Claude (phone-testing thread): the game's code is now open source under MIT, as the person agreed; the word lists (non-commercial source), story and recordings are not ([what it covers](LICENSE-NOTES.md)).
- 2027-01-02, Claude (mobile thread): M03, an [Install button](docs/mobile/install.md) for the home screen is pushed, **switched off** in the official game. Not tried on a real phone. Waiting for **Test game**.
- 2027-01-02, Claude (writing practice thread): “Write from memory” in the book lets the player write all words, the ones not known yet, or words picked by hand, then only the wrong ones again; **Test game** passed (`d7f43e83`). Not checked on a real phone.
- 2027-01-02, Claude (mobile thread): writing works on a small phone held sideways (M08, [layout](docs/mobile/layout.md)); waiting for **Test game**.
- 2027-01-02, Claude (mobile thread): [offline packs](docs/mobile/packs.md) are made from the build, and the sign-in build now starts offline in the demonstration (M04, land packs not yet played offline).

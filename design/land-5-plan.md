# Land 5 · The Library of First Drafts

**HSK 5 · Stages 104–183 · 240 chapters · 1,591 vocabulary entries**

[Find a stage](#stage-index) · [New words](land-5-words.csv) · [Earlier words and story links](land-5-review.csv) · [Build in parallel](#build-in-parallel) · [Coverage check](#coverage-check)

## Open the boat

Xiaoman lifts the paper boat out of her boot. A line of tiny print runs along the keel. It tells the story of everyone at the well. It even knows what the player did with yesterday's letter. Then the Word-Eater turns the boat over. On the other side it says the player made a different choice.

“Which one did you eat?” Pigsy asks.

“Neither,” says the Word-Eater. “I think somebody's been writing the endings for us.”

The boat unfolds into a ferry. Its youngest passenger is **Mo (小墨)**, a printer carrying a book with blank covers. He is making one short edition of the entire journey so that every home can afford a copy. His press keeps the first entry under each heading and sets aside later ones as duplicates. That once saved paper. Now it loses corrections, changing circumstances, different readings of the same character and the right to leave a question unanswered.

The player must build an edition that opens from either end. One cover asks **发生了什么？** (What happened?). The other asks **谁是这样说的？** (Who told it this way?). The same page can carry two accounts. A careful comparison can also show that one claim is false. A private page stays closed. The final blank is the hinge.

## The eight crossings

| Stages | What moves the plot | What the learner can now do |
|---|---|---|
| 104–113 | A return ticket dated tomorrow leads through a storm to a floating library. | Follow an itinerary across time zones, distinguish prediction from observation and identify the correct recipient. |
| 114–123 | The Word-Eater's real signature leads to an invented home. Two versions of a family recipe survive there. | Trace ownership, compare processes and describe the same family from two speakers' positions. |
| 124–133 | Lin's second picture, the sick dragon's reputation and the last runner's story challenge the museum catalogue. | Separate viewpoint, metaphor, staged dialogue and documented events. |
| 134–143 | Rui discovers that a shared spelling hides distinct readings. A survey hides the people who never got a form. | Interpret speech in context, test a claim, inspect a source and qualify a numerical conclusion. |
| 144–153 | Follow the edition from factory to night market. A buyer asks for the ending she was promised. | Read work orders, contracts and complaints while preserving each speaker's intent. |
| 154–163 | Mo admits his role. The Word-Eater offers to help him. A council approves a two-column trial. | Disagree with care, report obligations and compare results against the stated goal. |
| 164–173 | Old drawings show that the Word-Eater rescued the library before it stole a name. Both accounts stay. | Reconstruct chronology, test counterfactuals and distinguish a missing record from a cause. |
| 174–183 | An folds one sheet into a reversible book. The bus waits once more. The guest at the well chooses the final page. | Defend a revision using evidence, communicate constraints and summarise without speaking for someone else. |

## What carries over

| Earlier land | A decision or puzzle that matters again | Payoff |
|---|---|---|
| [1 · The village](land-1-spec.md) | In 114 and 165 keep the Stage 10 name the player gave the Word-Eater. Revisit the night school, the rain dragon's need for rest and the clock that could not leave Sunday. | In 156 the named friend offers Mo the help once offered to it. In 183 the first empty chair is offered to the reader. |
| [2 · The bus](land-2-plan.md) | In 106 and 177 reverse the caller's position like the door in Stage 20. A route from one speaker is a return trip for another. | In 182 reuse 等 from the first stop. Wait for the last footstep before the ferry leaves. No real-time delay. |
| [3 · The photographs](land-3-plan.md) | In 124–127 retain the ferryman's refusal, the player's actual role and both photographs. Use a neutral reconstruction when a role was never persisted. | In 172 the owner can withdraw the portrait. The family keeps the original. The reader sees a sleeve, never invented private text. |
| [4 · Echo Village](land-4-plan.md) | In 104 and 179 read the actual Stage 103 reply. In 137 and 143 preserve zero, missing and unasked as different observations. Reuse the independent radio channels in 170. | In 180 a blank wish is a valid choice. The book can leave a page open without treating silence as consent. |

### Reply states

Check the incoming implementation when it reaches main. The built Stage 103 branch uses `rv_s103c_end` and `save.at.s103_reply`. Keep its practice route, replay, village rest and 997-word record accessible. Add Continue into 104 when the handover tool permits. Never edit a waiting predecessor on its owner's branch.

| Earlier value | 104 at the boot | 179 at collection |
|---|---|---|
| yes | Show the player's stamped slip. The book's claim that it was never answered is contradicted. | Confirm that a reply exists without asking for it twice. |
| visit | Show the request token. The claim that a visit already happened is unsupported. | Offer to arrange a visit. Record no completed visit merely from the request. |
| wait | Keep the folded slip shut. Mo's claim that the answer was yes is wrong. | Leave the reply pending unless the player deliberately answers through the existing flow. |
| Missing or unknown | Show only the library parcel and an unmarked sleeve. Never invent an old choice. | Keep the history unknown. The caller's own request still advances the story. |

The library parcel is always distinct from the personal slip. Preserve the active profile and existing save architecture. The three endings in 183 (write, invite, leave space) concern the book alone. Test the twelve combinations of incoming state and ending, including reload, profile isolation and offline play. Do not add a new account requirement.

## Stage index

Each row opens an independent brief. The earlier scene is the one to replay before building the new puzzle. The [review register](land-5-review.csv) names one precise ID per earlier HSK level per stage. These 320 placements are retrieval practice outside the 1,591 new entries.

| Stage brief | Revisit | New IDs | Entry and exit |
|---|---|---|---|
| [104 · A boat in a boot](stage-104-plan.md) | [103 · A letter addressed to you](stage-103-plan.md) | 20 | `l5s104a_intro` → `l5s104c_end` |
| [105 · The silent oar](stage-105-plan.md) | [49 · The quiet bank](stage-49-plan.md) | 20 | `l5s105a_intro` → `l5s105c_end` |
| [106 · The return half](stage-106-plan.md) | [19 · The stop that ran away](stage-19-plan.md) | 20 | `l5s106a_intro` → `l5s106c_end` |
| [107 · A crash in the margin](stage-107-plan.md) | [32 · The crossing that never ends](stage-32-plan.md) | 20 | `l5s107a_intro` → `l5s107c_end` |
| [108 · The day that took off twice](stage-108-plan.md) | [59 · The suitcase in the sky](stage-59-plan.md) | 20 | `l5s108a_intro` → `l5s108c_end` |
| [109 · Addresses along a crease](stage-109-plan.md) | [55 · A village under a dot](stage-55-plan.md) | 20 | `l5s109a_intro` → `l5s109c_end` |
| [110 · Three forecasts and a monkey](stage-110-plan.md) | [63 · Rain on a dry day](stage-63-plan.md) | 20 | `l5s110a_intro` → `l5s110c_end` |
| [111 · A garden in the spine](stage-111-plan.md) | [86 · A forest on the wire](stage-86-plan.md) | 20 | `l5s111a_intro` → `l5s111c_end` |
| [112 · The keeper who looked away](stage-112-plan.md) | [38 · The panda's second shadow](stage-38-plan.md) | 20 | `l5s112a_intro` → `l5s112c_end` |
| [113 · The night entrance](stage-113-plan.md) | [13 · The Night School](stage-13-plan.md) | 20 | `l5s113a_intro` → `l5s113c_end` |
| [114 · Who signed for me?](stage-114-plan.md) | [10 · The Child With No Name](stage-10-plan.md) | 20 | `l5s114a_intro` → `l5s114c_end` |
| [115 · The room between pages](stage-115-plan.md) | [33 · Room zero](stage-33-plan.md) | 20 | `l5s115a_intro` → `l5s115c_end` |
| [116 · The shop that sells yesterday](stage-116-plan.md) | [64 · Breakfast at midnight](stage-64-plan.md) | 20 | `l5s116a_intro` → `l5s116c_end` |
| [117 · A recipe for two kitchens](stage-117-plan.md) | [9 · The Festival of Returning Lanterns](stage-9-plan.md) | 20 | `l5s117a_intro` → `l5s117c_end` |
| [118 · Four flavours of home](stage-118-plan.md) | [65 · The missing flavour](stage-65-plan.md) | 20 | `l5s118a_intro` → `l5s118c_end` |
| [119 · The anniversary that came early](stage-119-plan.md) | [72 · A toast with an empty glass](stage-72-plan.md) | 20 | `l5s119a_intro` → `l5s119c_end` |
| [120 · Four names for two people](stage-120-plan.md) | [26 · The first driver's kitchen](stage-26-plan.md) | 20 | `l5s120a_intro` → `l5s120c_end` |
| [121 · The loose knot](stage-121-plan.md) | [45 · Two sisters, one sleeve](stage-45-plan.md) | 20 | `l5s121a_intro` → `l5s121c_end` |
| [122 · Costumes without owners](stage-122-plan.md) | [12 · The Costume Shop](stage-12-plan.md) | 20 | `l5s122a_intro` → `l5s122c_end` |
| [123 · A house that fits a frame](stage-123-plan.md) | [34 · A house in a suitcase](stage-34-plan.md) | 20 | `l5s123a_intro` → `l5s123c_end` |
| [124 · An exhibition of absences](stage-124-plan.md) | [50 · A class of twenty-one](stage-50-plan.md) | 20 | `l5s124a_intro` → `l5s124c_end` |
| [125 · The painter's blind corner](stage-125-plan.md) | [44 · A laugh behind the lens](stage-44-plan.md) | 20 | `l5s125a_intro` → `l5s125c_end` |
| [126 · The second after the shutter](stage-126-plan.md) | [53 · One second after](stage-53-plan.md) | 20 | `l5s126a_intro` → `l5s126c_end` |
| [127 · A line too many](stage-127-plan.md) | [51 · The line under the picture](stage-51-plan.md) | 20 | `l5s127a_intro` → `l5s127c_end` |
| [128 · Rain like applause](stage-128-plan.md) | [96 · A jar of rain](stage-96-plan.md) | 20 | `l5s128a_intro` → `l5s128c_end` |
| [129 · The dragon's day off](stage-129-plan.md) | [15 · The sick dragon](stage-15-plan.md) | 20 | `l5s129a_intro` → `l5s129c_end` |
| [130 · Two curtain calls](stage-130-plan.md) | [82 · The extra actor](stage-82-plan.md) | 20 | `l5s130a_intro` → `l5s130c_end` |
| [131 · The live replay](stage-131-plan.md) | [83 · The station that hears itself](stage-83-plan.md) | 20 | `l5s131a_intro` → `l5s131c_end` |
| [132 · The winner who stopped](stage-132-plan.md) | [42 · The other winner](stage-42-plan.md) | 20 | `l5s132a_intro` → `l5s132c_end` |
| [133 · The exam with two keys](stage-133-plan.md) | [76 · The exam nobody failed](stage-76-plan.md) | 20 | `l5s133a_intro` → `l5s133c_end` |
| [134 · The voice in the type](stage-134-plan.md) | [75 · Two ways to say home](stage-75-plan.md) | 20 | `l5s134a_intro` → `l5s134c_end` |
| [135 · A shelf for the same name](stage-135-plan.md) | [41 · The borrowed ending](stage-41-plan.md) | 20 | `l5s135a_intro` → `l5s135c_end` |
| [136 · According to whom?](stage-136-plan.md) | [46 · Everyone was there](stage-46-plan.md) | 20 | `l5s136a_intro` → `l5s136c_end` |
| [137 · The missing measurement](stage-137-plan.md) | [87 · A river of labels](stage-87-plan.md) | 20 | `l5s137a_intro` → `l5s137c_end` |
| [138 · How heavy is a sentence?](stage-138-plan.md) | [67 · The weight of a shadow](stage-67-plan.md) | 20 | `l5s138a_intro` → `l5s138c_end` |
| [139 · The reader with brass eyes](stage-139-plan.md) | [77 · An interview with a machine](stage-77-plan.md) | 20 | `l5s139a_intro` → `l5s139c_end` |
| [140 · The shelf behind the screen](stage-140-plan.md) | [33 · Room zero](stage-33-plan.md) | 20 | `l5s140a_intro` → `l5s140c_end` |
| [141 · A search for nothing](stage-141-plan.md) | [22 · The pupil too big for the photograph](stage-22-plan.md) | 20 | `l5s141a_intro` → `l5s141c_end` |
| [142 · Page two of the news](stage-142-plan.md) | [46 · Everyone was there](stage-46-plan.md) | 20 | `l5s142a_intro` → `l5s142c_end` |
| [143 · Most of which readers?](stage-143-plan.md) | [89 · The survey of nobody](stage-89-plan.md) | 20 | `l5s143a_intro` → `l5s143c_end` |
| [144 · One more press run](stage-144-plan.md) | [68 · The press that works overtime](stage-68-plan.md) | 20 | `l5s144a_intro` → `l5s144c_end` |
| [145 · A chair with a new address](stage-145-plan.md) | [47 · The name on the list](stage-47-plan.md) | 20 | `l5s145a_intro` → `l5s145c_end` |
| [146 · The book nobody bought](stage-146-plan.md) | [4 · Night Market](land-1-spec.md) | 20 | `l5s146a_intro` → `l5s146c_end` |
| [147 · The cost of one empty line](stage-147-plan.md) | [36 · A cake by the half kilo](stage-36-plan.md) | 20 | `l5s147a_intro` → `l5s147c_end` |
| [148 · The parcel that chased the train](stage-148-plan.md) | [61 · Return to nobody](stage-61-plan.md) | 20 | `l5s148a_intro` → `l5s148c_end` |
| [149 · Please stay on the line](stage-149-plan.md) | [17 · The phone call home](stage-17-plan.md) | 20 | `l5s149a_intro` → `l5s149c_end` |
| [150 · A signature on tracing paper](stage-150-plan.md) | [90 · A rule in the margin](stage-90-plan.md) | 20 | `l5s150a_intro` → `l5s150c_end` |
| [151 · The alley above the alley](stage-151-plan.md) | [32 · The crossing that never ends](stage-32-plan.md) | 20 | `l5s151a_intro` → `l5s151c_end` |
| [152 · The rehearsal with no ending](stage-152-plan.md) | [88 · The red announcement](stage-88-plan.md) | 20 | `l5s152a_intro` → `l5s152c_end` |
| [153 · The folded visitor pass](stage-153-plan.md) | [43 · The visitor's toothbrush](stage-43-plan.md) | 20 | `l5s153a_intro` → `l5s153c_end` |
| [154 · An editor's long night](stage-154-plan.md) | [15 · The sick dragon](stage-15-plan.md) | 20 | `l5s154a_intro` → `l5s154c_end` |
| [155 · A quiet page](stage-155-plan.md) | [95 · The apology in the sorting tray](stage-95-plan.md) | 20 | `l5s155a_intro` → `l5s155c_end` |
| [156 · The partner with sharp teeth](stage-156-plan.md) | [10 · The Child With No Name](stage-10-plan.md) | 20 | `l5s156a_intro` → `l5s156c_end` |
| [157 · A lesson in stopping](stage-157-plan.md) | [1 · 72 Transformations](land-1-spec.md) | 20 | `l5s157a_intro` → `l5s157c_end` |
| [158 · Everyone in the chair](stage-158-plan.md) | [100 · A hundred voices](stage-100-plan.md) | 20 | `l5s158a_intro` → `l5s158c_end` |
| [159 · The city outside the border](stage-159-plan.md) | [55 · A village under a dot](stage-55-plan.md) | 20 | `l5s159a_intro` → `l5s159c_end` |
| [160 · When a rule becomes a habit](stage-160-plan.md) | [47 · The name on the list](stage-47-plan.md) | 20 | `l5s160a_intro` → `l5s160c_end` |
| [161 · The two-column prototype](stage-161-plan.md) | [91 · Three tables and one task](stage-91-plan.md) | 20 | `l5s161a_intro` → `l5s161c_end` |
| [162 · The fastest wrong answer](stage-162-plan.md) | [68 · The press that works overtime](stage-68-plan.md) | 20 | `l5s162a_intro` → `l5s162c_end` |
| [163 · The pear with two labels](stage-163-plan.md) | [65 · The missing flavour](stage-65-plan.md) | 20 | `l5s163a_intro` → `l5s163c_end` |
| [164 · The receipt from before](stage-164-plan.md) | [93 · The day between two dates](stage-93-plan.md) | 20 | `l5s164a_intro` → `l5s164c_end` |
| [165 · Before anybody called me](stage-165-plan.md) | [10 · The Child With No Name](stage-10-plan.md) | 20 | `l5s165a_intro` → `l5s165c_end` |
| [166 · The fan under the glass](stage-166-plan.md) | [1 · 72 Transformations](land-1-spec.md) | 20 | `l5s166a_intro` → `l5s166c_end` |
| [167 · Two currents in one hull](stage-167-plan.md) | [87 · A river of labels](stage-87-plan.md) | 20 | `l5s167a_intro` → `l5s167c_end` |
| [168 · The page that would not burn](stage-168-plan.md) | [88 · The red announcement](stage-88-plan.md) | 20 | `l5s168a_intro` → `l5s168c_end` |
| [169 · What if both happened?](stage-169-plan.md) | [97 · If the line is quiet](stage-97-plan.md) | 20 | `l5s169a_intro` → `l5s169c_end` |
| [170 · The line between editions](stage-170-plan.md) | [101 · The echo in the wire](stage-101-plan.md) | 20 | `l5s170a_intro` → `l5s170c_end` |
| [171 · The delegate who stepped down](stage-171-plan.md) | [100 · A hundred voices](stage-100-plan.md) | 20 | `l5s171a_intro` → `l5s171c_end` |
| [172 · The empty sleeve](stage-172-plan.md) | [52 · The invitation that can say no](stage-52-plan.md) | 20 | `l5s172a_intro` → `l5s172c_end` |
| [173 · A gap is not a cause](stage-173-plan.md) | [101 · The echo in the wire](stage-101-plan.md) | 20 | `l5s173a_intro` → `l5s173c_end` |
| [174 · A portrait of a reader](stage-174-plan.md) | [13 · The Night School](stage-13-plan.md) | 20 | `l5s174a_intro` → `l5s174c_end` |
| [175 · A reading under the lanterns](stage-175-plan.md) | [18 · The lanterns return](stage-18-plan.md) | 19 | `l5s175a_intro` → `l5s175c_end` |
| [176 · A hundred stories on one leaf](stage-176-plan.md) | [111 · A garden in the spine](stage-111-plan.md) | 19 | `l5s176a_intro` → `l5s176c_end` |
| [177 · Which end is the beginning?](stage-177-plan.md) | [20 · A door with two outsides](stage-20-plan.md) | 19 | `l5s177a_intro` → `l5s177c_end` |
| [178 · One bell too soon](stage-178-plan.md) | [16 · The broken clock](stage-16-plan.md) | 19 | `l5s178a_intro` → `l5s178c_end` |
| [179 · What the slip actually said](stage-179-plan.md) | [103 · A letter addressed to you](stage-103-plan.md) | 19 | `l5s179a_intro` → `l5s179c_end` |
| [180 · A vote for an empty square](stage-180-plan.md) | [171 · The delegate who stepped down](stage-171-plan.md) | 19 | `l5s180a_intro` → `l5s180c_end` |
| [181 · The last binding lesson](stage-181-plan.md) | [5 · Lightning Workshop](land-1-spec.md) | 19 | `l5s181a_intro` → `l5s181c_end` |
| [182 · Wait for the last footstep](stage-182-plan.md) | [28 · One more minute](stage-28-plan.md) | 19 | `l5s182a_intro` → `l5s182c_end` |
| [183 · The page we keep](stage-183-plan.md) | [9 · The Festival of Returning Lanterns](stage-9-plan.md) | 19 | `l5s183a_intro` → `l5s183c_end` |

## How a chapter plays

1. **Bring back one thing.** At the beginning, let the player operate the old prop with the HSK 1 word. Change the instruction with the HSK 2 word. At the next chapter, use the HSK 3 word to identify context. At the last, ask the player to qualify a claim using the HSK 4 word. Reintroduce an unfamiliar item with help. Never make remembering a years-old scene a prerequisite.
2. **Show a consequence.** Start with the first group of three or four new words. Demonstrate a change before explaining it. Let a wrong instruction cause a reversible consequence, then repeat only that decision. Reveal the next group after an intervening action. Use recorded Mandarin, optional pinyin, Vietnamese, English and Hán Việt help. Offer rest before exceeding 12 new words in a sitting.
3. **Change the evidence.** In the last chapter make the player use a complete Mandarin statement to decide what belongs on a page. Switch the speaker, date, condition or object on the second run. Keep the visual arrangement from giving the answer away. No scored speech, timers, mandatory text entry or forced emotional choices.
4. **Make a page.** View the draft beside the evidence. Mark it as observed, attributed, corrected or left open with words and shapes as well as colour. Demonstrate how the specific edit changes the next scene. A player may revisit the chapter without duplicating a reward or overwriting an old choice.

### Every ID earns its own practice

Use the chapter table as an authoring bank. Reuse the repository example and its recorded sense where applicable. Eight single-target variants remove a repeated answer in the source sentence. Record those variants independently. The stage exchanges are original drafts. Scaffold unfamiliar surrounding words without crediting future targets. For bound forms leave enough of the host visible, and for abstract words change a whole clause or the source of a claim.

| Encounter for each ID | Task and evidence |
|---|---|
| Read | Carry out the printed instruction (T6) or repair a caption that contradicts the scene (T5). Change positions on replay. |
| Listen | Hide the printed line. Serve a request (T7) or compare the spoken statement with a new scene (T9). Replay and text help remain available. Do not count reading help as independent listening. |
| Recall | Restore the complete missing target in a changed context (T12). A meaning cue or exact dictation can remove ambiguity. No visible answer or choices. Tracing earns practice, then another independent turn. |

Schedule **4,773 opportunities** before retries, spread across play and review. Alternate scored kinds. Accept other valid phrasings and elicit the target in a clearer context. Track by ID through `book.byId`, `book.key(word)` and `spelled(key)`. Never display an internal ID to the learner or make them choose between identical written characters without context.

Use the existing My Words, daily review, flashcards, Today's practice and per-word records. Preserve earlier queues and keep story completion, learned status and later-day recall distinct. Use the current learned rule, inspect independently passed kinds for skill coverage and revisit missing turns in the village. Test 1,590/1,591, then a guided final item, then its unaided retry. Reopen an earlier level to confirm that neither progress nor the daily ribbon was reset. Do not award mastery from a story ending.

### Same spelling, separate records

Fifteen HSK 5 entries share a spelling with another reading. Test each pair in both directions with all five levels loaded. Pass one, reload and inspect both IDs, audio, pinyin and due dates. In particular the book's problem with duplicates must never become the player's save problem.

| Character | Independent records | HSK 5 stages |
|---|---|---|
| 倒 | hsk4_0127 dào · hsk5_0239 dǎo | 110 |
| 处 | hsk5_0166 chù · hsk5_0167 chǔ | 105, 134 |
| 头 | hsk2_0143 tóu · hsk5_1140 tou | 160 |
| 好 | hsk1_0072 hǎo · hsk5_0465 hào | 133 |
| 当 | hsk4_0124 dāng · hsk5_0227 dàng | 156 |
| 数 | hsk4_0684 shù · hsk5_1049 shǔ | 138 |
| 看 | hsk1_0099 kàn · hsk5_0653 kān | 112 |
| 系 | hsk5_0519 jì · hsk5_1213 xì | 106, 174 |
| 背 | hsk4_0021 bēi · hsk5_0036 bèi | 126 |
| 行 | hsk3_0399 xíng · hsk5_0460 háng | 127 |
| 调 | hsk5_0271 diào · hsk5_1111 tiáo | 145, 170 |
| 量 | hsk4_0462 liáng · hsk5_0696 liàng | 110 |

## Build in parallel

**Prompt for one owner** · Replace N with a free stage number.

> Read the latest main, AGENTS.md, STATUS.md, docs/stages.md and design/land-5-plan.md. Check the handover board. Create your own branch and claim Stage N only using the tool. Follow design/stage-N-plan.md, the linked earlier scene and the newest integrated example. Keep your world, dialogue, assets and focused tests stage-local. Build, test and push the branch. Use turn and connect before integrating. Protect the single story, previous choices and all word IDs. Record the checks you ran and what still needs human review.

1. Check the [board](https://github.com/minhha-online/chinese-learn-game/issues/3) and current [rules](../AGENTS.md). Use one checkout per AI. The handover command makes the real claim. A refusal stops the claim. Paths and branches in these briefs are proposals, never reservations. Always recheck live clashes. The later owner renames.
2. Stage 104 verifies lazy loading, review, shared spelling, audio and strokes for HSK 5. Reuse the existing systems. Claim shared changes separately when needed. Keep the literal plan path in the first three lines of the module. Use literal step keys and put scenery in its own world file via addScene. Use FONT and checkSight for named figures at desktop and phone sizes. Preserve all active branches.
3. While waiting, push the tested branch and put “Waiting its turn” in its status row. Only that row changes on main for that stage. Use a branch-local fixture for earlier evidence. Never ship a hidden starting route or edit the preceding owner's work. Check for a scheduled connection before acting.
4. Only when `node tools/handover/handover.mjs turn N` clears the stage, run `node tools/handover/handover.mjs connect N "Your name"`. Stop on refusal. Pull main into your branch. If using the permitted batch mode, follow AGENTS.md for up to five consecutive stages, each in its own commit and linked in order. The incoming owner wires the real previous exit and preserves Rest. Leave the next link to its owner.
5. Update the real transitions in the story and old-save tests. Run `npm run index:stages`, inspect the entry in [docs/stages.md](../docs/stages.md), then `npm run check:stages`. Before game-code pushes use the current required build, unit and Playwright checks on fresh dist, including the focused stages and full story path. Monitor Test game, fix failures, and mark only proven work on main. Never grant player approval. Check recordings, translations, strokes, physical phone layouts and learner pacing separately.

## Coverage check

Run this Python from the repository root after changing the plan or source words. A list change requires a real curriculum update. This checks the plan and review links, not gameplay.

```python
import csv, json
from pathlib import Path
from collections import Counter

design = Path("design")
def records(name):
    with (design / name).open(encoding="utf-8") as f:
        return list(csv.DictReader(f))
def source(level):
    files = sorted(Path("assets/data/chinese").glob(f"words_hsk{level}_*.json"))
    return [w for f in files for w in json.loads(f.read_text(encoding="utf-8"))]

bank = source(5)
by_id = {w["id"]: w for w in bank}
rows = records("land-5-words.csv")
review = records("land-5-review.csv")
prior = {w["id"]: w for level in range(1, 5) for w in source(level)}
assert len(bank) == len(by_id) == len(rows) == 1591
assert Counter(r["ID"] for r in rows) == Counter(by_id.keys())
assert len(review) == 320
variants = {"hsk5_0006":"知道你回家了，我就安心了。","hsk5_0091":"请给我一册新书。","hsk5_0096":"请把充电器插好。","hsk5_0587":"今天时间很紧。","hsk5_0656":"我们不能只靠运气。","hsk5_0776":"请摸一下这块布。","hsk5_1111":"请把音量调低一点。","hsk5_1324":"她轻轻地摇头。"}
for n in range(104,184):
    doc = (design / f"stage-{n}-plan.md").read_text(encoding="utf-8")
    sizes = (7,7,6) if n < 175 else (7,6,6)
    assert doc.count("| hsk5_") == sum(sizes)
    for ch,size in zip("ABC",sizes):
        part = doc.split(f"## {n}{ch} · ")[1].split("\n## ")[0]
        batch = [r for r in rows if r["Stage"] == str(n) and r["Chapter"] == ch]
        assert len(batch) == size == part.count("| hsk5_")
        assert Counter(r["Group"] for r in batch) == {"1":size-3, "2":3}
        for r in batch:
            key = r["ID"]
            w = by_id[key]
            h,p = w["hanzi"], w["pinyin"]
            assert w["hsk_level"] == 5 and (h,p) == (r["Hanzi"],r["Pinyin"]),key
            assert (w["meaning"]["vi"],w["meaning"]["en"]) == (r["Vietnamese"],r["English"]),key
            line,gap = r["Practice"],r["Recall"]
            assert line == variants.get(key,w["example"]["hanzi"]),key
            assert line.count(h) == 1 and gap == line.replace(h,"＿"),key
            group = part.split(f"### Group {r['Group']} · ")[1].split("\n### ")[0]
            assert f"| {key} | {h} · {p} | {line} | {gap} |" in group,key
    revisit = [r for r in review if r["Stage"] == str(n)]
    assert sorted(r["Level"] for r in revisit) == list("1234")
    for r in revisit:
        old = prior[r["ID"]]
        assert old["hsk_level"] == int(r["Level"])
        assert 0 < int(r["EarlierStage"]) < n
        assert (old["hanzi"],old["pinyin"]) == (r["Hanzi"],r["Pinyin"])
        assert r["ID"] in doc and f"Stage {r['EarlierStage']} ·" in doc
print("OK · 1,591 IDs · 80 stages · 240 chapters · 320 earlier word placements")
```

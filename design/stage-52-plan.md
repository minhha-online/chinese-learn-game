# Stage 52 · The invitation that can say no

[Land 3](land-3-plan.md) · [AI handoff rules](land-3-plan.md#working-in-parallel) · [Vocabulary](land-3-words.csv) · [Previous](stage-51-plan.md) · [Next](stage-53-plan.md)

**Set** · Paper theatre with two working shutters<br>
**Keep in view** · Lin and two guests<br>
**Load** · 20 new IDs over three chapters. Let the player rest at every chapter boundary.

## Starting position

It writes “Who else would like to join us?” The ink shows through on the back of the letter from the well. Lin asks for a way to answer either yes or no.

The original camera takes a picture the instant anyone enters its frame. Lin has brought a different shutter. It needs a rule for when to open.

> **你想照相吗？**<br>
> Bạn có muốn chụp ảnh không?<br>
> Would you like to be in the photo?

Use the dialogue above with help when the scene reaches it. Introduce the first group through an action before showing its translation. Play one change of roles or props before the next group. For each row, stage a reading action, a hidden-text listening check and a later unassisted writing turn. Use the [shared scoring rules](land-3-plan.md#teaching-every-entry).

**Audio and save check** · hsk3_0471 zhǐ means only. Preserve hsk1_0287 zhī.

## 52A · Two invitations

Offer a guest either seat or a place beside the camera. Compare 如果 and 的话 in alternative phrasings. Let the guest choose. A mechanical hand tries to assign both jobs until the player separates the two options.

### Group 1 · 选　选择　或　或者

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk3_0410 | 选 · xuǎn | 请选一个。 | 请＿一个。 |
| hsk3_0411 | 选择 · xuǎnzé | 这是我的选择。 | 这是我的＿。 |
| hsk3_0182 | 或 · huò | 今天或明天都可以。 | 今天＿明天都可以。 |
| hsk3_0183 | 或者 · huòzhě | 坐车或者走路都可以。 | 坐车＿走路都可以。 |

### Group 2 · 如果　的话　只要

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk3_0317 | 如果 · rúguǒ | 如果下雨，我们就回家。 | ＿下雨，我们就回家。 |
| hsk3_0086 | 的话 · dehuà | 有时间的话，请来。 | 有时间＿，请来。 |
| hsk3_0476 | 只要 · zhǐyào | 只要你来，我就高兴。 | ＿你来，我就高兴。 |

**Checkpoint** · `l3s52a_end` · Two places offered.

## 52B · Necessary or enough

Run two toy lamps. One lights whenever a card is inserted. The other needs a card and a switch. Compare 只要有卡就能开 with 只有拿到卡才能开. Test both without a card and with a card alone. Use 只 as zhǐ in the count.

### Group 1 · 只有　只　只能　只是

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk3_0477 | 只有 · zhǐyǒu | 只有他来了。 | ＿他来了。 |
| hsk3_0471 | 只 · zhǐ | 我只要一张票。 | 我＿要一张票。 |
| hsk3_0473 | 只能 · zhǐnéng | 我只能走路。 | 我＿走路。 |
| hsk3_0475 | 只是 · zhǐshì | 我只是有点儿累。 | 我＿有点儿累。 |

### Group 2 · 可　可是　怕

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk3_0230 | 可 · kě | 我想去，可我没有时间。 | 我想去，＿我没有时间。 |
| hsk3_0235 | 可是 · kěshì | 我想去，可是下雨了。 | 我想去，＿下雨了。 |
| hsk3_0288 | 怕 · pà | 我怕冷。 | 我＿冷。 |

**Checkpoint** · `l3s52b_end` · Two rules demonstrated.

## 52C · Ask first

Replay 行, 不行 and 不用 in context. Choose what happens to the camera after each answer. If a guest declines, draw the curtain before the shutter can move and offer a non-photo role. Try another guest without asking the first again.

### Group 1 · 不行　不用　行

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk3_0042 | 不行 · bùxíng | 现在还不行。 | 现在还＿。 |
| hsk3_0043 | 不用 · búyòng | 不用等我。 | ＿等我。 |
| hsk3_0399 | 行 · xíng | 这样行吗？ | 这样＿吗？ |

### Group 2 · 怎么办　怎样　有用

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk3_0462 | 怎么办 · zěnmebàn | 怎么办？ | ＿？ |
| hsk3_0463 | 怎样 · zěnyàng | 你想怎样做？ | 你想＿做？ |
| hsk3_0447 | 有用 · yǒuyòng | 这张地图很有用。 | 这张地图很＿。 |

**Checkpoint** · `l3s52c_end` · Consent recorded.

## Closing scene

Lin says yes. The ferryman would rather hold the light. The Word-Eater volunteers to press the button, then looks at the empty place this would leave.

## Handoff and tests

- Claim only Stage 52 in [STATUS.md](../STATUS.md) with your own branch and checkout. Suggested branch `hsk3/stage-52`, module `src/stages/land3stage52.ts`, test `tests/integration/land3stage52.spec.ts`. Reserve `l3s52` for local step and dialogue IDs. Check these proposed names against current main.
- **Entry** · l3s51c_end → `l3s52a_intro`. The incoming owner wires this only after Stage 51 is on main and the latest completed Test game there passes. Use the actual endpoint if it changed.
- **Exit** · `l3s52c_end` → l3s53a_intro. Leave the outgoing link for the Stage 53 owner. Preserve Rest and resume.
- **Specific test** · Test a refusal, a yes and a changed mind before the shutter. Silence never authorises a photo. Keep the two lamp rules separate from consent.
- **Regression** · Restore each checkpoint on the same save, swap the controls on replay, and check both help languages. Exercise a miss followed by guided recovery and an unaided turn. Use checkSight for the listed actors when visible on phone and desktop. Verify all 20 ID records including the last one. Run the current [repository checks](../AGENTS.md) and add the real incoming transition to the shared story test when connecting.

## As built

- **Module** `src/stages/land3stage52.ts` (steps `l3s52a_*`, `l3s52b_*`, `l3s52c_*`), set and props `src/world/shutter.ts` (prefix `iv`, place `shutter`), lines `data/stages/shutter_lines.json` (`l3s52_*`), test `tests/integration/land3stage52.spec.ts`. Lin is the figure `lin` of Stage 49. The two guests are the ferryman and the Word-Eater, called by its saved name.
- **52A** `l3s52a_places`: a guest wants the chair, the lamp, or either of the two. The first says it with 如果, the second says the same with 的话. The mechanical hand is one of the four answers and always puts a guest in both places; every wrong answer shows it, until the player separates the two.
- **52B** `l3s52b_test`: two lamps, four tries in any order, no word at stake. The green lamp also lights by its cord with no card, so for it a card is enough and not needed; the purple one needs a card and a switch. Without the cord, 只有拿到卡才能开 would be true of both lamps. `l3s52b_rules` then reads out one rule for each, and 只 (zhǐ) counts one card.
- **52C** `l3s52c_ask`: the Word-Eater is asked and says nothing, Lin says yes, the ferryman would rather hold the lamp, and Lin changes her mind before the click. The answers are to open the shutter, to draw the curtain and offer the lamp, to wait, or to let the mechanical hand press, which is never right. Nobody is asked twice before the next guest has had a turn. The silent round counts for no word.
- **只** zhǐ is `只:hsk3_0471` everywhere. 只 zhī (hsk1_0287) keeps its own record, and a test checks that these chapters leave it alone. `tools/voice/make_voice.py` says the one zhǐ and the other zhī.
- **The two lamp rules** are about lamps only. The chapter ends with Lin saying that people have to be asked.
- **Entry and exit** `l3s52a_intro` is not linked yet: Stage 51's last step must lead to it. `l3s52c_end` has no `next`: Stage 53 links it.
- **Base** The branch holds Stage 49's branch, for Lin and for the loading of the HSK 3 lists.
- **Checked** 2026-12-30: 164 browser tests (one phone line broke between 我 and 就; its two steps now keep each clause on one row, and that test and those of the two steps pass again), 147 unit tests, 2432 voice clips. Pictures: [phone and desktop](../production/qa/evidence/stage-52-session-1/). Not checked by a person: voice, Vietnamese, 20 Hán Việt readings, a real phone.

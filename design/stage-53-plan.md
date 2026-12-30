# Stage 53 · One second after

[Land 3](land-3-plan.md) · [AI handoff rules](land-3-plan.md#working-in-parallel) · [Vocabulary](land-3-words.csv) · [Previous](stage-52-plan.md)

**Set** · Village well and folding portrait<br>
**Keep in view** · Lin, An, ferryman and Word-Eater<br>
**Load** · 17 new IDs over three chapters. Let the player rest at every chapter boundary.

## Starting position

Lin says yes. The ferryman would rather hold the light. The Word-Eater volunteers to press the button, then looks at the empty place this would leave.

The red bus comes round the well. Everyone the player met has brought a picture. They overlap so precisely that there is room for just one new frame.

> **咱们一块儿照相吧。**<br>
> Chúng mình cùng chụp ảnh nhé.<br>
> Let's take a picture together.

Use the dialogue above with help when the scene reaches it. Introduce the first group through an action before showing its translation. Play one change of roles or props before the next group. For each row, stage a reading action, a hidden-text listening check and a later unassisted writing turn. Use the [shared scoring rules](land-3-plan.md#teaching-every-entry).

## 53A · A place by choice

Read the suggestions about when to get up and where to stand. Listen to what each person is willing to do. Place the ferryman outside the frame with the lamp. Give the player the same choice. Both paths reach the shutter.

### Group 1 · 起　该　应该　最好

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk3_0296 | 起 · qǐ | 明天要早起。 | 明天要早＿。 |
| hsk3_0135 | 该 · gāi | 该回家了。 | ＿回家了。 |
| hsk3_0426 | 应该 · yīnggāi | 我们应该等她。 | 我们＿等她。 |
| hsk3_0493 | 最好 · zuìhǎo | 最好现在去。 | ＿现在去。 |

### Group 2 · 当然　一定　愿意

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk3_0074 | 当然 · dāngrán | 当然可以。 | ＿可以。 |
| hsk3_0422 | 一定 · yídìng | 我一定来。 | 我＿来。 |
| hsk3_0450 | 愿意 · yuànyì | 你愿意来吗？ | 你＿来吗？ |

**Checkpoint** · `l3s53a_end` · Places chosen.

## 53B · What matters most

Read who the picture is for and why it is being taken. Restore 子 in 桌子 to unfold the birthday table beneath the camera. A missing suffix leaves a tiny table drawn on the ticket. Put the camera down and let the timer do the work.

### Group 1 · 为　为了　主要　重要

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk3_0373 | 为 · wèi | 我为你拍照。 | 我＿你拍照。 |
| hsk3_0374 | 为了 · wèile | 为了见你，我来了。 | ＿见你，我来了。 |
| hsk3_0484 | 主要 · zhǔyào | 这是主要问题。 | 这是＿问题。 |
| hsk3_0481 | 重要 · zhòngyào | 你很重要。 | 你很＿。 |

### Group 2 · 中　子　咱们

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk3_0479 | 中 · zhōng | 我在学习中遇到了问题。 | 我在学习＿遇到了问题。 |
| hsk3_0487 | 子 · zi | 票在桌子上。 | 票在桌＿上。 |
| hsk3_0461 | 咱们 · zánmen | 咱们走吧。 | ＿走吧。 |

**Checkpoint** · `l3s53b_end` · Timer on the table.

## 53C · Stay for the second picture

Repair the invitation with 一块儿. Restore 终于 and 最后 from memory, then let the first picture develop. Leave the camera running for one more illustrated second. Everybody steps out of their pose and turns towards one another.

### Group 1 · 一块儿　终于　最后

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk3_0425 | 一块儿 · yíkuàir | 我们一块儿去吧。 | 我们＿去吧。 |
| hsk3_0482 | 终于 · zhōngyú | 你终于来了！ | 你＿来了！ |
| hsk3_0494 | 最后 · zuìhòu | 最后一个是我。 | ＿一个是我。 |

**Checkpoint** · `l3s53c_end` · Two pictures and a returned letter.

## Closing scene

Lin chooses the second picture. The Word-Eater copies the invitation onto the back of the spare print and folds it around the ticket. An drops it into the well. Far below, a hand from the morning the journey began catches it. This time the player can see the hand belongs to them. A fresh sheet rises with one wet footprint at its edge.

## Handoff and tests

- Claim only Stage 53 in [STATUS.md](../STATUS.md) with your own branch and checkout. Suggested branch `hsk3/stage-53`, module `src/stages/land3stage53.ts`, test `tests/integration/land3stage53.spec.ts`. Reserve `l3s53` for local step and dialogue IDs. Check these proposed names against current main.
- **Entry** · l3s52c_end → `l3s53a_intro`. The incoming owner wires this only after Stage 52 is on main and the latest completed Test game there passes. Use the actual endpoint if it changed.
- **Exit** · `l3s53c_end` → village and review. Keep the last image and the village review accessible. Do not bind a future stage.
- **Specific test** · Test both player roles, no duplicate letter on reload, village return, and independent practice with one entry still missing. Leave the footprint for the next land without inventing its destination.
- **Regression** · Restore each checkpoint on the same save, swap the controls on replay, and check both help languages. Exercise a miss followed by guided recovery and an unaided turn. Use checkSight for the listed actors when visible on phone and desktop. Verify all 17 ID records including the last one. Run the current [repository checks](../AGENTS.md) and add the real incoming transition to the shared story test when connecting.

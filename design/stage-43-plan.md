# Stage 43 · The visitor's toothbrush

[Land 3](land-3-plan.md) · [AI handoff rules](land-3-plan.md#working-in-parallel) · [Vocabulary](land-3-words.csv) · [Previous](stage-42-plan.md) · [Next](stage-44-plan.md)

**Set** · Clinic reception and overnight bag<br>
**Keep in view** · Former runner and nurse<br>
**Load** · 20 new IDs over three chapters. Let the player rest at every chapter boundary.

## Starting position

The runner kept the picture because Lin stayed with her all the way to the clinic. She points out a familiar pattern on a sleeve at the edge.

The nurse remembers two overnight bags and only one patient. The smaller bag contains a toothbrush with a folded photograph wrapped around it.

> **请放心，她已经出院了。**<br>
> Xin cứ yên tâm, cô ấy đã xuất viện rồi.<br>
> Don't worry. She's been discharged.

Use the dialogue above with help when the scene reaches it. Introduce the first group through an action before showing its translation. Play one change of roles or props before the next group. For each row, stage a reading action, a hidden-text listening check and a later unassisted writing turn. Use the [shared scoring rules](land-3-plan.md#teaching-every-entry).

## 43A · Two different dates

Follow the patient's admission and discharge notes. Match the recorded report to the fever or cold scene without inferring a diagnosis. A swapped date rolls the bed back into reception.

### Group 1 · 病人　住院　出院　发烧

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk3_0032 | 病人 · bìngrén | 他是病人。 | 他是＿。 |
| hsk3_0486 | 住院 · zhùyuàn | 她住院了。 | 她＿了。 |
| hsk3_0067 | 出院 · chūyuàn | 明天可以出院。 | 明天可以＿。 |
| hsk3_0124 | 发烧 · fāshāo | 我发烧了。 | 我＿了。 |

### Group 2 · 感冒　健康　腿

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk3_0143 | 感冒 · gǎnmào | 我感冒了。 | 我＿了。 |
| hsk3_0195 | 健康 · jiànkāng | 身体很健康。 | 身体很＿。 |
| hsk3_0360 | 腿 · tuǐ | 我的腿疼。 | 我的＿疼。 |

**Checkpoint** · `l3s43a_end` · Dates in order.

## 43B · The overnight bag

Hear requests for foot support or a toothbrush. Put each personal item beside its owner's wash kit. A swapped kit gives Pigsy two brushes and no cup. Correct only the exchanged pair.

### Group 1 · 脚　嘴　牙　刷

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk3_0199 | 脚 · jiǎo | 我的脚疼。 | 我的＿疼。 |
| hsk3_0492 | 嘴 · zuǐ | 请张开嘴。 | 请张开＿。 |
| hsk3_0414 | 牙 · yá | 我的牙疼。 | 我的＿疼。 |
| hsk3_0340 | 刷 · shuā | 早上要刷牙。 | 早上要＿牙。 |

### Group 2 · 牙刷　洗澡　照顾

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk3_0418 | 牙刷 · yáshuā | 我的牙刷呢？ | 我的＿呢？ |
| hsk3_0409 | 洗澡 · xǐzǎo | 我要洗澡。 | 我要＿。 |
| hsk3_0467 | 照顾 · zhàogù | 她在照顾我。 | 她在＿我。 |

**Checkpoint** · `l3s43b_end` · Visitor identified.

## 43C · A call from home

Compare a worried caller with a reassuring reply. Play the message that has just arrived and hear where the visitor went. Use 刚 and 刚刚 in natural complete lines without forcing a distinction.

### Group 1 · 关心　担心　放心

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk3_0154 | 关心 · guānxīn | 谢谢你的关心。 | 谢谢你的＿。 |
| hsk3_0075 | 担心 · dānxīn | 请别担心。 | 请别＿。 |
| hsk3_0121 | 放心 · fàngxīn | 您放心吧。 | 您＿吧。 |

### Group 2 · 需要　刚　刚刚

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk3_0413 | 需要 · xūyào | 我需要休息。 | 我＿休息。 |
| hsk3_0139 | 刚 · gāng | 他刚走。 | 他＿走。 |
| hsk3_0141 | 刚刚 · gānggāng | 我刚刚到。 | 我＿到。 |

**Checkpoint** · `l3s43c_end` · Studio address copied.

## Closing scene

The visitor was Lin. She left the camera at her studio and brought nothing to the hospital except a toothbrush and a picture of home.

## Handoff and tests

- Claim only Stage 43 in [STATUS.md](../STATUS.md) with your own branch and checkout. Suggested branch `hsk3/stage-43`, module `src/stages/land3stage43.ts`, test `tests/integration/land3stage43.spec.ts`. Reserve `l3s43` for local step and dialogue IDs. Check these proposed names against current main.
- **Entry** · l3s42c_end → `l3s43a_intro`. The incoming owner wires this only after Stage 42 is on main and the latest completed Test game there passes. Use the actual endpoint if it changed.
- **Exit** · `l3s43c_end` → l3s44a_intro. Leave the outgoing link for the Stage 44 owner. Preserve Rest and resume.
- **Specific test** · Match objects and speakers only. Give no medical advice or score for inferring an illness. Preserve both bags after rest.
- **Regression** · Restore each checkpoint on the same save, swap the controls on replay, and check both help languages. Exercise a miss followed by guided recovery and an unaided turn. Use checkSight for the listed actors when visible on phone and desktop. Verify all 20 ID records including the last one. Run the current [repository checks](../AGENTS.md) and add the real incoming transition to the shared story test when connecting.

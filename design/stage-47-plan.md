# Stage 47 · The name on the list

[Land 3](land-3-plan.md) · [AI handoff rules](land-3-plan.md#working-in-parallel) · [Vocabulary](land-3-words.csv) · [Previous](stage-46-plan.md) · [Next](stage-48-plan.md)

**Set** · Town office and long meeting table<br>
**Keep in view** · Manager and clerk<br>
**Load** · 20 new IDs over three chapters. Let the player rest at every chapter boundary.

## Starting position

The town office has a list of every person invited to the next picture. Someone has signed for the photographer.

Lin appears on the list twice. In one column she is a guest. In the other she must be behind the camera. The clerk has ticked both jobs for the same moment.

> **我们得想个办法。**<br>
> Mình phải nghĩ ra cách thôi.<br>
> We have to find a way.

Use the dialogue above with help when the scene reaches it. Introduce the first group through an action before showing its translation. Play one change of roles or props before the next group. For each row, stage a reading action, a hidden-text listening check and a later unassisted writing turn. Use the [shared scoring rules](land-3-plan.md#teaching-every-entry).

## 47A · The impossible shift

Read the office calendar and hear which colleague is on leave. Seat the available people at the meeting. Pigsy's empty coat attends in his place when the weekday is wrong.

### Group 1 · 办公室　经理　同事　工作日

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk3_0010 | 办公室 · bàngōngshì | 他在办公室。 | 他在＿。 |
| hsk3_0216 | 经理 · jīnglǐ | 经理来了。 | ＿来了。 |
| hsk3_0357 | 同事 · tóngshì | 她是我的同事。 | 她是我的＿。 |
| hsk3_0149 | 工作日 · gōngzuòrì | 今天是工作日。 | 今天是＿。 |

### Group 2 · 休假　会议　开会

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk3_0407 | 休假 · xiūjià | 我在休假。 | 我在＿。 |
| hsk3_0181 | 会议 · huìyì | 会议开始了。 | ＿开始了。 |
| hsk3_0225 | 开会 · kāihuì | 我们在开会。 | 我们在＿。 |

**Checkpoint** · `l3s47a_end` · Meeting seated.

## 47B · One name, two jobs

Listen to the decision, then sort names by responsibility. Put the two slips bearing Lin's name together. The chair behind the camera and the guest chair snap together like magnets.

### Group 1 · 同意　决定　名单　办

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk3_0358 | 同意 · tóngyì | 我同意。 | 我＿。 |
| hsk3_0221 | 决定 · juédìng | 我决定回去。 | 我＿回去。 |
| hsk3_0270 | 名单 · míngdān | 请看名单。 | 请看＿。 |
| hsk3_0007 | 办 · bàn | 这件事我来办。 | 这件事我来＿。 |

### Group 2 · 办法　解决　难题

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk3_0009 | 办法 · bànfǎ | 我有一个办法。 | 我有一个＿。 |
| hsk3_0206 | 解决 · jiějué | 问题解决了。 | 问题＿了。 |
| hsk3_0279 | 难题 · nántí | 这是个难题。 | 这是个＿。 |

**Checkpoint** · `l3s47b_end` · Conflict marked.

## 47C · A way to finish

Compare the two proposed methods against the spoken requirement. Allow one person to start the timer and another to check the list. Finish the meeting only after both jobs are covered.

### Group 1 · 方法　干　打算

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk3_0118 | 方法 · fāngfǎ | 这个方法很好。 | 这个＿很好。 |
| hsk3_0136 | 干 · gàn | 你在干什么？ | 你在＿什么？ |
| hsk3_0079 | 打算 · dǎsuàn | 我打算回家。 | 我＿回家。 |

### Group 2 · 要求　完成　结束

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk3_0417 | 要求 · yāoqiú | 你有什么要求？ | 你有什么＿？ |
| hsk3_0367 | 完成 · wánchéng | 我完成了作业。 | 我＿了作业。 |
| hsk3_0210 | 结束 · jiéshù | 会议结束了。 | 会议＿了。 |

**Checkpoint** · `l3s47c_end` · Invitation released.

## Closing scene

The office prints an invitation, not an assignment. A visiting student volunteers to take it to Lin at the New Year party.

## Handoff and tests

- Claim only Stage 47 in [STATUS.md](../STATUS.md) with your own branch and checkout. Suggested branch `hsk3/stage-47`, module `src/stages/land3stage47.ts`, test `tests/integration/land3stage47.spec.ts`. Reserve `l3s47` for local step and dialogue IDs. Check these proposed names against current main.
- **Entry** · l3s46c_end → `l3s47a_intro`. The incoming owner wires this only after Stage 46 is on main and the latest completed Test game there passes. Use the actual endpoint if it changed.
- **Exit** · `l3s47c_end` → l3s48a_intro. Leave the outgoing link for the Stage 48 owner. Preserve Rest and resume.
- **Specific test** · Give the two jobs distinct time slots in a second run. Do not reject a feasible schedule merely because one name appears twice.
- **Regression** · Restore each checkpoint on the same save, swap the controls on replay, and check both help languages. Exercise a miss followed by guided recovery and an unaided turn. Use checkSight for the listed actors when visible on phone and desktop. Verify all 20 ID records including the last one. Run the current [repository checks](../AGENTS.md) and add the real incoming transition to the shared story test when connecting.

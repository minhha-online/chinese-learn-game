# Stage 42 · The other winner

[Land 3](land-3-plan.md) · [AI handoff rules](land-3-plan.md#working-in-parallel) · [Vocabulary](land-3-words.csv) · [Previous](stage-41-plan.md) · [Next](stage-43-plan.md)

**Set** · Gym, court and finish camera<br>
**Keep in view** · Runner and An<br>
**Load** · 20 new IDs over three chapters. Let the player rest at every chapter boundary.

## Starting position

A pencilled arrow points to the last runner. The credit below the finish picture says 林老师, Teacher Lin.

The fastest runner has a trophy. The last runner has a framed photograph of somebody who isn't in it. She says Lin earned the other prize.

> **她得了第一名。**<br>
> Cô ấy giành hạng nhất.<br>
> She took first place.

Use the dialogue above with help when the scene reaches it. Introduce the first group through an action before showing its translation. Play one change of roles or props before the next group. For each row, stage a reading action, a hidden-text listening check and a later unassisted writing turn. Use the [shared scoring rules](land-3-plan.md#teaching-every-entry).

**Audio and save check** · hsk3_0083 dé means obtain. Preserve hsk2_0032 de and hsk3_0087 děi.

## 42A · A mixed-up court

Hear which athlete wants which court. Exchange the tennis and badminton labels, then place the right sport on the event programme. Wrong equipment sends an enormous shuttle drifting across the net.

### Group 1 · 体育　体育馆　球场　运动会

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk3_0355 | 体育 · tǐyù | 今天有体育课。 | 今天有＿课。 |
| hsk3_0356 | 体育馆 · tǐyùguǎn | 体育馆开门了。 | ＿开门了。 |
| hsk3_0308 | 球场 · qiúchǎng | 球场在哪儿？ | ＿在哪儿？ |
| hsk3_0456 | 运动会 · yùndònghuì | 运动会开始了。 | ＿开始了。 |

### Group 2 · 运动员　羽毛球　网球

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk3_0457 | 运动员 · yùndòngyuán | 她是运动员。 | 她是＿。 |
| hsk3_0455 | 羽毛球 · yǔmáoqiú | 我们打羽毛球吧。 | 我们打＿吧。 |
| hsk3_0370 | 网球 · wǎngqiú | 他会打网球。 | 他会打＿。 |

**Checkpoint** · `l3s42a_end` · Courts labelled.

## 42B · Two scores

Read the result and listen for who won first place. Show 得了第一名 beside the winner and 得分 beside the point counter. Replay the last rally in slow motion. A swapped score rolls back one point.

### Group 1 · 比赛　参加　得分　得

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk3_0036 | 比赛 · bǐsài | 比赛开始了。 | ＿开始了。 |
| hsk3_0046 | 参加 · cānjiā | 我想参加。 | 我想＿。 |
| hsk3_0085 | 得分 · défēn | 他得分了。 | 他＿了。 |
| hsk3_0083 | 得 · dé | 她得了第一名。 | 她＿了第一名。 |

### Group 2 · 成绩　锻炼　练

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk3_0058 | 成绩 · chéngjì | 你的成绩很好。 | 你的＿很好。 |
| hsk3_0108 | 锻炼 · duànliàn | 我每天锻炼。 | 我每天＿。 |
| hsk3_0245 | 练 · liàn | 我想再练一次。 | 我想再＿一次。 |

**Checkpoint** · `l3s42b_end` · Result certified.

## 42C · A slower replay

Match the practice diary to the improving results. Use the finish camera to follow the last runner instead of the winner. Someone behind the lens puts it down to help her.

### Group 1 · 练习　坚持　努力

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk3_0249 | 练习 · liànxí | 我们一起练习。 | 我们一起＿。 |
| hsk3_0192 | 坚持 · jiānchí | 他每天坚持跑步。 | 他每天＿跑步。 |
| hsk3_0284 | 努力 · nǔlì | 她很努力。 | 她很＿。 |

### Group 2 · 提高　水平　得到

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk3_0352 | 提高 · tígāo | 我的成绩提高了。 | 我的成绩＿了。 |
| hsk3_0342 | 水平 · shuǐpíng | 她的水平很高。 | 她的＿很高。 |
| hsk3_0084 | 得到 · dédào | 我得到了帮助。 | 我＿了帮助。 |

**Checkpoint** · `l3s42c_end` · Runner's sleeve visible.

## Closing scene

The runner kept the picture because Lin stayed with her all the way to the clinic. She points out a familiar pattern on a sleeve at the edge.

## Handoff and tests

- Claim only Stage 42 in [STATUS.md](../STATUS.md) with your own branch and checkout. Suggested branch `hsk3/stage-42`, module `src/stages/land3stage42.ts`, test `tests/integration/land3stage42.spec.ts`. Reserve `l3s42` for local step and dialogue IDs. Check these proposed names against current main.
- **Entry** · l3s41c_end → `l3s42a_intro`. The incoming owner wires this only after Stage 41 is on main and the latest completed Test game there passes. Use the actual endpoint if it changed.
- **Exit** · `l3s42c_end` → l3s43a_intro. Leave the outgoing link for the Stage 43 owner. Preserve Rest and resume.
- **Specific test** · Confirm dé against the two other records for 得. Practice and competition scores stay separate when the rally is replayed.
- **Regression** · Restore each checkpoint on the same save, swap the controls on replay, and check both help languages. Exercise a miss followed by guided recovery and an unaided turn. Use checkSight for the listed actors when visible on phone and desktop. Verify all 20 ID records including the last one. Run the current [repository checks](../AGENTS.md) and add the real incoming transition to the shared story test when connecting.

# Stage 49 · The quiet bank

[Land 3](land-3-plan.md) · [AI handoff rules](land-3-plan.md#working-in-parallel) · [Vocabulary](land-3-words.csv) · [Previous](stage-48-plan.md) · [Next](stage-50-plan.md)

**Set** · Ferry dock and paper river<br>
**Keep in view** · Lin and the ferryman<br>
**Load** · 20 new IDs over three chapters. Let the player rest at every chapter boundary.

## Starting position

The parcel contains a photograph of a ferry. On the back Lin has written that this is where she goes when she wants a quiet hour.

The waterway is silent for the first time. Lin is beside the ferry, sketching the little waves a passenger leaves behind. She recognises the ticket before she recognises the player.

> **好久不见。**<br>
> Lâu rồi không gặp.<br>
> Long time no see.

Use the dialogue above with help when the scene reaches it. Introduce the first group through an action before showing its translation. Play one change of roles or props before the next group. For each row, stage a reading action, a hidden-text listening check and a later unassisted writing turn. Use the [shared scoring rules](land-3-plan.md#teaching-every-entry).

## 49A · A silent crossing

Read the landscape signs. Hear which bank looks out to sea and which faces the mountain. Choose the quiet landing. The wrong dock produces an enthusiastic duck, then restores the boat.

### Group 1 · 河　海　船　山

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk3_0166 | 河 · hé | 河里有鱼。 | ＿里有鱼。 |
| hsk3_0160 | 海 · hǎi | 我想去看海。 | 我想去看＿。 |
| hsk3_0062 | 船 · chuán | 我们坐船吧。 | 我们坐＿吧。 |
| hsk3_0321 | 山 · shān | 山很高。 | ＿很高。 |

### Group 2 · 环境　生活　安静

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk3_0177 | 环境 · huánjìng | 这里的环境很好。 | 这里的＿很好。 |
| hsk3_0327 | 生活 · shēnghuó | 我喜欢这里的生活。 | 我喜欢这里的＿。 |
| hsk3_0003 | 安静 · ānjìng | 请安静。 | 请＿。 |

**Checkpoint** · `l3s49a_end` · Ferry tied up.

## 49B · An ordinary weekend

Listen to Lin's weekly routine and arrange the diary. Compare a usual habit with the one weekend she stayed home. Let 常 and 常常 share an answer when either fits.

### Group 1 · 习惯　平时　周末　常

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk3_0396 | 习惯 · xíguàn | 我习惯早上跑步。 | 我＿早上跑步。 |
| hsk3_0293 | 平时 · píngshí | 你平时做什么？ | 你＿做什么？ |
| hsk3_0483 | 周末 · zhōumò | 周末见。 | ＿见。 |
| hsk3_0054 | 常 · cháng | 我常来这里。 | 我＿来这里。 |

### Group 2 · 常常　总　总是

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk3_0057 | 常常 · chángcháng | 她常常来。 | 她＿来。 |
| hsk3_0490 | 总 · zǒng | 他总说好。 | 他＿说好。 |
| hsk3_0491 | 总是 · zǒngshì | 她总是第一个来。 | 她＿第一个来。 |

**Checkpoint** · `l3s49b_end` · Diary open.

## 49C · Until the last passenger

Hold the ferry in the story until the named passenger arrives. Use 一直 for the span and 直到 for the endpoint. Let the player tap to skip the wait after setting both markers.

### Group 1 · 一直　直到　久

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk3_0438 | 一直 · yìzhí | 我一直在等你。 | 我＿在等你。 |
| hsk3_0474 | 直到 · zhídào | 我直到晚上才回家。 | 我＿晚上才回家。 |
| hsk3_0218 | 久 · jiǔ | 你等了多久？ | 你等了多＿？ |

### Group 2 · 好久　见面　遇见

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk3_0163 | 好久 · hǎojiǔ | 好久不见！ | ＿不见！ |
| hsk3_0196 | 见面 · jiànmiàn | 我们明天见面。 | 我们明天＿。 |
| hsk3_0454 | 遇见 · yùjiàn | 我遇见她了。 | 我＿她了。 |

**Checkpoint** · `l3s49c_end` · Lin joins the walk.

## Closing scene

Lin takes the ticket. “You invited the photographer. Did anyone count the one holding the invitation?” She asks the player to bring it to the old classroom.

## Handoff and tests

- Claim only Stage 49 in [STATUS.md](../STATUS.md) with your own branch and checkout. Suggested branch `hsk3/stage-49`, module `src/stages/land3stage49.ts`, test `tests/integration/land3stage49.spec.ts`. Reserve `l3s49` for local step and dialogue IDs. Check these proposed names against current main.
- **Entry** · l3s48c_end → `l3s49a_intro`. The incoming owner wires this only after Stage 48 is on main and the latest completed Test game there passes. Use the actual endpoint if it changed.
- **Exit** · `l3s49c_end` → l3s50a_intro. Leave the outgoing link for the Stage 50 owner. Preserve Rest and resume.
- **Specific test** · A skipped animation must still preserve the correct start and end. Introduce Lin in person here, never earlier in the present-day route.
- **Regression** · Restore each checkpoint on the same save, swap the controls on replay, and check both help languages. Exercise a miss followed by guided recovery and an unaided turn. Use checkSight for the listed actors when visible on phone and desktop. Verify all 20 ID records including the last one. Run the current [repository checks](../AGENTS.md) and add the real incoming transition to the shared story test when connecting.

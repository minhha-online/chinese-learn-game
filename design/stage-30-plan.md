# Stage 30 · Yesterday's train

[Land 3](land-3-plan.md) · [AI handoff rules](land-3-plan.md#working-in-parallel) · [Vocabulary](land-3-words.csv) · [Previous](stage-29-plan.md) · [Next](stage-31-plan.md)

**Set** · Departure board and tiny platform<br>
**Keep in view** · Attendant and An<br>
**Load** · 20 new IDs over three chapters. Let the player rest at every chapter boundary.

## Starting position

The case clicks open. A ticket for a train that left yesterday sticks out of the lining. An holds it against the light. The station printed on it grows big enough to enter.

The board says the train left yesterday. A second announcement says it has yet to leave. Pigsy tries to board both yesterdays and collides with himself in a mirror.

> **我们得走了。**<br>
> Mình phải đi rồi.<br>
> We have to go.

Use the dialogue above with help when the scene reaches it. Introduce the first group through an action before showing its translation. Play one change of roles or props before the next group. For each row, stage a reading action, a hidden-text listening check and a later unassisted writing turn. Use the [shared scoring rules](land-3-plan.md#teaching-every-entry).

**Audio and save check** · hsk3_0087 děi means must. Preserve hsk2_0032 de and hsk3_0083 dé.

## 30A · The split board

Sort flight and rail announcements by what can take off or run late. Hand the attendant the requested document. A passport opens a tiny plane window, leaving the ticket barrier closed.

### Group 1 · 出发　高铁　晚点　起飞

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk3_0063 | 出发 · chūfā | 几点出发？ | 几点＿？ |
| hsk3_0144 | 高铁 · gāotiě | 我们坐高铁。 | 我们坐＿。 |
| hsk3_0368 | 晚点 · wǎndiǎn | 车晚点了。 | 车＿了。 |
| hsk3_0301 | 起飞 · qǐfēi | 飞机起飞了。 | 飞机＿了。 |

### Group 2 · 检票　护照　检查

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk3_0197 | 检票 · jiǎnpiào | 开始检票了。 | 开始＿了。 |
| hsk3_0184 | 护照 · hùzhào | 请给我看护照。 | 请给我看＿。 |
| hsk3_0191 | 检查 · jiǎnchá | 请检查一下。 | 请＿一下。 |

**Checkpoint** · `l3s30a_end` · Rail barrier open.

## 30B · Nine minus five

Turn a clock to 差五分九点. Hear the last check the traveller must make. A nine-oh-five setting plays an empty platform and rewinds the minute hand. Mark 得 as děi in this obligation.

### Group 1 · 必须　得　迟到　刻

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk3_0037 | 必须 · bìxū | 我必须走了。 | 我＿走了。 |
| hsk3_0087 | 得 · děi | 我得走了。 | 我＿走了。 |
| hsk3_0061 | 迟到 · chídào | 他迟到了。 | 他＿了。 |
| hsk3_0229 | 刻 · kè | 现在八点一刻。 | 现在八点一＿。 |

### Group 2 · 差　才　急

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk3_0051 | 差 · chà | 差五分九点。 | ＿五分九点。 |
| hsk3_0044 | 才 · cái | 他九点才来。 | 他九点＿来。 |
| hsk3_0186 | 急 · jí | 别急。 | 别＿。 |

**Checkpoint** · `l3s30b_end` · Clock at 8:55.

## 30C · A long exposure

Compare 马上 with the passenger's wait of 半天. Let An hold the camera until the second announcement finishes. Restore 照片 on the sleeve and take one picture of both boards.

### Group 1 · 着急　马上　半天

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk3_0468 | 着急 · zháojí | 我很着急。 | 我很＿。 |
| hsk3_0266 | 马上 · mǎshàng | 我马上到。 | 我＿到。 |
| hsk3_0014 | 半天 · bàntiān | 我等了半天。 | 我等了＿。 |

### Group 2 · 相机　照片　拍照

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk3_0383 | 相机 · xiàngjī | 相机在哪儿？ | ＿在哪儿？ |
| hsk3_0469 | 照片 · zhàopiàn | 这是我的照片。 | 这是我的＿。 |
| hsk3_0289 | 拍照 · pāizhào | 我们拍照吧。 | 我们＿吧。 |

**Checkpoint** · `l3s30c_end` · First photograph.

## Closing scene

In the photograph, yesterday is the date on a poster. The train arrives today. A street map shows through the paper in reverse.

## Handoff and tests

- Claim only Stage 30 in [STATUS.md](../STATUS.md) with your own branch and checkout. Suggested branch `hsk3/stage-30`, module `src/stages/land3stage30.ts`, test `tests/integration/land3stage30.spec.ts`. Reserve `l3s30` for local step and dialogue IDs. Check these proposed names against current main.
- **Entry** · l3s29c_end → `l3s30a_intro`. The incoming owner wires this only after Stage 29 is on main and the latest completed Test game there passes. Use the actual endpoint if it changed.
- **Exit** · `l3s30c_end` → l3s31a_intro. Leave the outgoing link for the Stage 31 owner. Preserve Rest and resume.
- **Specific test** · At 8:55 the gate opens once. Check the recorded děi and leave the dé and de records unchanged.
- **Regression** · Restore each checkpoint on the same save, swap the controls on replay, and check both help languages. Exercise a miss followed by guided recovery and an unaided turn. Use checkSight for the listed actors when visible on phone and desktop. Verify all 20 ID records including the last one. Run the current [repository checks](../AGENTS.md) and add the real incoming transition to the shared story test when connecting.

# Stage 29 · The letter that came back

[Land 3](land-3-plan.md) · [AI handoff rules](land-3-plan.md#working-in-parallel) · [Vocabulary](land-3-words.csv) · [Previous](stage-28-plan.md) · [Next](stage-30-plan.md)

**Set** · Well, mail slots, platform<br>
**Keep in view** · An and the Word-Eater<br>
**Load** · 20 new IDs over three chapters. Let the player rest at every chapter boundary.

## Starting position

The birthday photo is complete. A blank ticket waits at the village well.

An lays the ticket on the birthday photo. A gust tips it into the well. It floats back dry, folded into a letter. The handwriting inside matches the caption the Word-Eater wrote last night. It swears it has never written an invitation.

> **你收到我的信了吗？**<br>
> Bạn nhận được thư của mình chưa?<br>
> Did you get my letter?

Use the dialogue above with help when the scene reaches it. Introduce the first group through an action before showing its translation. Play one change of roles or props before the next group. For each row, stage a reading action, a hidden-text listening check and a later unassisted writing turn. Use the [shared scoring rules](land-3-plan.md#teaching-every-entry).

## 29A · Two sides of a ticket

Fold one sheet into one envelope. Read the return instruction, hear who received it and slide the envelope into that person's hands. Confuse 收 and 发 and the ticket hops back into the player's pocket.

### Group 1 · 张　纸　信　封

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk3_0465 | 张 · zhāng | 请给我一张票。 | 请给我一＿票。 |
| hsk3_0472 | 纸 · zhǐ | 这是什么纸？ | 这是什么＿？ |
| hsk3_0397 | 信 · xìn | 谁写的信？ | 谁写的＿？ |
| hsk3_0129 | 封 · fēng | 这封信给你。 | 这＿信给你。 |

### Group 2 · 收到　收　发

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk3_0338 | 收到 · shōudào | 我收到了。 | 我＿了。 |
| hsk3_0336 | 收 · shōu | 请收好。 | 请＿好。 |
| hsk3_0114 | 发 · fā | 我发给你。 | 我＿给你。 |

**Checkpoint** · `l3s29a_end` · Folded letter.

## 29B · The wrong inbox

Follow a spoken mailbox number, then match its email to the missing case. Open the wrong box and Pigsy's lunch advert unfolds across the wall. Swap the two numbers before the second delivery.

### Group 1 · 邮件　邮箱　号码　丢

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk3_0442 | 邮件 · yóujiàn | 我在看邮件。 | 我在看＿。 |
| hsk3_0446 | 邮箱 · yóuxiāng | 我的邮箱在哪儿？ | 我的＿在哪儿？ |
| hsk3_0164 | 号码 · hàomǎ | 你的号码是多少？ | 你的＿是多少？ |
| hsk3_0096 | 丢 · diū | 我的票丢了。 | 我的票＿了。 |

### Group 2 · 不见　带　箱子

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk3_0040 | 不见 · bújiàn | 票不见了。 | 票＿了。 |
| hsk3_0072 | 带 · dài | 请带上它。 | 请＿上它。 |
| hsk3_0386 | 箱子 · xiāngzi | 箱子在这儿。 | ＿在这儿。 |

**Checkpoint** · `l3s29b_end` · Brass case recovered.

## 29C · Who meets whom

Read the pickup point and take the luggage there. A station attendant calls a different origin. Switch the origin and destination stamps to see the letter loop, then correct just the destination.

### Group 1 · 行李　接　来自

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk3_0400 | 行李 · xíngli | 这是我的行李。 | 这是我的＿。 |
| hsk3_0203 | 接 · jiē | 我来接你。 | 我来＿你。 |
| hsk3_0241 | 来自 · láizì | 我来自中国。 | 我＿中国。 |

### Group 2 · 地点　地方　奇怪

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk3_0093 | 地点 · dìdiǎn | 见面地点在哪儿？ | 见面＿在哪儿？ |
| hsk3_0094 | 地方 · dìfang | 这是什么地方？ | 这是什么＿？ |
| hsk3_0302 | 奇怪 · qíguài | 真奇怪！ | 真＿！ |

**Checkpoint** · `l3s29c_end` · Platform stamp.

## Closing scene

The case clicks open. A ticket for a train that left yesterday sticks out of the lining. An holds it against the light. The station printed on it grows big enough to enter.

## Handoff and tests

- Claim only Stage 29 in [STATUS.md](../STATUS.md) with your own branch and checkout. Suggested branch `hsk3/stage-29`, module `src/stages/land3stage29.ts`, test `tests/integration/land3stage29.spec.ts`. Reserve `l3s29` for local step and dialogue IDs. Check these proposed names against current main.
- **Entry** · Stage 28's actual final step → `l3s29a_intro`. The incoming owner wires this only after Stage 28 is on main and the latest completed Test game there passes. Use the actual endpoint if it changed.
- **Exit** · `l3s29c_end` → l3s30a_intro. Leave the outgoing link for the Stage 30 owner. Preserve Rest and resume.
- **Specific test** · Swap sender and recipient. Only the addressed passenger should release the latch.
- **Regression** · Restore each checkpoint on the same save, swap the controls on replay, and check both help languages. Exercise a miss followed by guided recovery and an unaided turn. Use checkSight for the listed actors when visible on phone and desktop. Verify all 20 ID records including the last one. Run the current [repository checks](../AGENTS.md) and add the real incoming transition to the shared story test when connecting.

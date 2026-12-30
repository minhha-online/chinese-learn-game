# Stage 34 · A house in a suitcase

[Land 3](land-3-plan.md) · [AI handoff rules](land-3-plan.md#working-in-parallel) · [Vocabulary](land-3-words.csv) · [Previous](stage-33-plan.md) · [Next](stage-35-plan.md)

**Set** · Apartment cutaway on the hotel floor<br>
**Keep in view** · Neighbour and Word-Eater<br>
**Load** · 20 new IDs over three chapters. Let the player rest at every chapter boundary.

## Starting position

Behind the screen is a full-sized house. A neighbour is trying to carry it out one chair at a time.

The neighbour has wrapped everything in white paper. She says the house must look exactly as it did the day the picture was taken. Even the dust is numbered.

> **请把箱子放在门口。**<br>
> Hãy đặt chiếc hòm ở cửa.<br>
> Please put the case by the door.

Use the dialogue above with help when the scene reaches it. Introduce the first group through an action before showing its translation. Play one change of roles or props before the next group. For each row, stage a reading action, a hidden-text listening check and a later unassisted writing turn. Use the [shared scoring rules](land-3-plan.md#teaching-every-entry).

**Audio and save check** · hsk3_0089 dì is the ground. Leave hsk2_0033 de untouched.

## 34A · The big move

Read the moving labels and hear where the sofa belongs. Push the miniature house along the outline of the neighbourhood. A wrong address puts two sofas in a lift and leaves the floor plan intact.

### Group 1 · 搬　搬家　房子　屋子

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk3_0008 | 搬 · bān | 请帮我搬一下。 | 请帮我＿一下。 |
| hsk3_0013 | 搬家 · bānjiā | 明天搬家。 | 明天＿。 |
| hsk3_0123 | 房子 · fángzi | 房子很大。 | ＿很大。 |
| hsk3_0377 | 屋子 · wūzi | 屋子里有人。 | ＿里有人。 |

### Group 2 · 小区　邻居　沙发

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk3_0387 | 小区 · xiǎoqū | 这是我们的小区。 | 这是我们的＿。 |
| hsk3_0254 | 邻居 · línjū | 她是我的邻居。 | 她是我的＿。 |
| hsk3_0320 | 沙发 · shāfā | 请坐沙发。 | 请坐＿。 |

**Checkpoint** · `l3s34a_end` · Sofa delivered.

## 34B · Who moved the box

Act out 把箱子放在门口 and compare it with 箱子被他搬走了. Reverse the actor and the box sprouts legs and carries Pigsy. Restore the correct order to separate packed and unpacked things.

### Group 1 · 冰箱　洗衣机　放　把

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk3_0034 | 冰箱 · bīngxiāng | 牛奶在冰箱里。 | 牛奶在＿里。 |
| hsk3_0408 | 洗衣机 · xǐyījī | 洗衣机在哪儿？ | ＿在哪儿？ |
| hsk3_0115 | 放 · fàng | 请放在这儿。 | 请＿在这儿。 |
| hsk3_0006 | 把 · bǎ | 请把门打开。 | 请＿门打开。 |

### Group 2 · 被　分开　打扫

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk3_0017 | 被 · bèi | 门被他打开了。 | 门＿他打开了。 |
| hsk3_0130 | 分开 · fēnkāi | 两个包要分开。 | 两个包要＿。 |
| hsk3_0078 | 打扫 · dǎsǎo | 我来打扫。 | 我来＿。 |

**Checkpoint** · `l3s34b_end` · Two piles sorted.

## 34C · The dust drawing

Sweep only the areas named dirty. Hear what is on the ground and compare two clean outlines. Restore 地 as dì on the floor plan. A plate-shaped blank remains between them.

### Group 1 · 扫　脏　干净

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk3_0319 | 扫 · sǎo | 我来扫。 | 我来＿。 |
| hsk3_0460 | 脏 · zāng | 衣服很脏。 | 衣服很＿。 |
| hsk3_0142 | 干净 · gānjìng | 这里很干净。 | 这里很＿。 |

### Group 2 · 地　大小　帮助

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk3_0089 | 地 · dì | 纸在地上。 | 纸在＿上。 |
| hsk3_0080 | 大小 · dàxiǎo | 大小怎么样？ | ＿怎么样？ |
| hsk3_0011 | 帮助 · bāngzhù | 谢谢你的帮助。 | 谢谢你的＿。 |

**Checkpoint** · `l3s34c_end` · Table outline uncovered.

## Closing scene

The neighbour remembers a dinner. She has packed the table and every plate but forgotten who used to sit in the empty space.

## Handoff and tests

- Claim only Stage 34 in [STATUS.md](../STATUS.md) with your own branch and checkout. Suggested branch `hsk3/stage-34`, module `src/stages/land3stage34.ts`, test `tests/integration/land3stage34.spec.ts`. Reserve `l3s34` for local step and dialogue IDs. Check these proposed names against current main.
- **Entry** · l3s33c_end → `l3s34a_intro`. The incoming owner wires this only after Stage 33 is on main and the latest completed Test game there passes. Use the actual endpoint if it changed.
- **Exit** · `l3s34c_end` → l3s35a_intro. Leave the outgoing link for the Stage 35 owner. Preserve Rest and resume.
- **Specific test** · Replay one move in both voices. Check 地 as ground against HSK 2 地 and preserve actor and object after a retry.
- **Regression** · Restore each checkpoint on the same save, swap the controls on replay, and check both help languages. Exercise a miss followed by guided recovery and an unaided turn. Use checkSight for the listed actors when visible on phone and desktop. Verify all 20 ID records including the last one. Run the current [repository checks](../AGENTS.md) and add the real incoming transition to the shared story test when connecting.

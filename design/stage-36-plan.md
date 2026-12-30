# Stage 36 · A cake by the half kilo

[Land 3](land-3-plan.md) · [AI handoff rules](land-3-plan.md#working-in-parallel) · [Vocabulary](land-3-words.csv) · [Previous](stage-35-plan.md) · [Next](stage-37-plan.md)

**Set** · Market scale beside the bank<br>
**Keep in view** · Vendor and An<br>
**Load** · 20 new IDs over three chapters. Let the player rest at every chapter boundary.

## Starting position

The voice belongs to the cook. The missing guest always stood up to take pictures before the first bite. Her favourite cake is still at the market.

The baker has two orders for the same cake. One says two jin, the other one kilogram. Pigsy has already found a second fork.

> **两斤就是一公斤。**<br>
> Hai cân Trung Quốc bằng một ki-lô-gam.<br>
> Two jin weigh one kilogram.

Use the dialogue above with help when the scene reaches it. Introduce the first group through an action before showing its translation. Play one change of roles or props before the next group. For each row, stage a reading action, a hidden-text listening check and a later unassisted writing turn. Use the [shared scoring rules](land-3-plan.md#teaching-every-entry).

## 36A · One price twice

Match the bank card to the payment instruction. Put 五角 and 五毛 on the same price mark, then compare 两斤 and 一公斤 on a mainland Chinese scale. A duplicate order tilts the stall.

### Group 1 · 银行　银行卡　信用卡　角

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk3_0428 | 银行 · yínháng | 银行在前面。 | ＿在前面。 |
| hsk3_0429 | 银行卡 · yínhángkǎ | 这是我的银行卡。 | 这是我的＿。 |
| hsk3_0406 | 信用卡 · xìnyòngkǎ | 我有信用卡。 | 我有＿。 |
| hsk3_0198 | 角 · jiǎo | 还差五角。 | 还差五＿。 |

### Group 2 · 毛　斤　公斤

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk3_0265 | 毛 · máo | 只要五毛钱。 | 只要五＿钱。 |
| hsk3_0214 | 斤 · jīn | 我要两斤。 | 我要两＿。 |
| hsk3_0147 | 公斤 · gōngjīn | 一公斤多少钱？ | 一＿多少钱？ |

**Checkpoint** · `l3s36a_end` · One order confirmed.

## 36B · Fruit on the scale

Listen for fresh fruit and a total. Read the request before adding sugar. When Pigsy asks for a sweeter melon, turn the scale to see the two labels belong to the same basket.

### Group 1 · 一共　香蕉　西瓜　新鲜

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk3_0423 | 一共 · yígòng | 一共十元。 | ＿十元。 |
| hsk3_0384 | 香蕉 · xiāngjiāo | 我要香蕉。 | 我要＿。 |
| hsk3_0395 | 西瓜 · xīguā | 西瓜真大。 | ＿真大。 |
| hsk3_0405 | 新鲜 · xīnxiān | 水果很新鲜。 | 水果很＿。 |

### Group 2 · 糖　加　甜

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk3_0348 | 糖 · táng | 不要糖。 | 不要＿。 |
| hsk3_0190 | 加 · jiā | 请加一点儿水。 | 请＿一点儿水。 |
| hsk3_0350 | 甜 · tián | 真甜！ | 真＿！ |

**Checkpoint** · `l3s36b_end` · Fresh fruit packed.

## 36C · A cold parcel

Choose the requested kind of ice or ice cream and compare two nearly equal cakes. Keep the cake whose receipt matches the first order. Restore 极 in the baker's enthusiastic verdict.

### Group 1 · 蛋糕　冰　冰激凌

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk3_0073 | 蛋糕 · dàngāo | 今天有蛋糕。 | 今天有＿。 |
| hsk3_0030 | 冰 · bīng | 水里有冰。 | 水里有＿。 |
| hsk3_0031 | 冰激凌 · bīngjīlíng | 我想吃冰激凌。 | 我想吃＿。 |

### Group 2 · 种　差不多　极

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk3_0478 | 种 · zhǒng | 你喜欢哪种？ | 你喜欢哪＿？ |
| hsk3_0052 | 差不多 · chàbuduō | 大小差不多。 | 大小＿。 |
| hsk3_0185 | 极 · jí | 好吃极了！ | 好吃＿了！ |

**Checkpoint** · `l3s36c_end` · Cake box sealed.

## Closing scene

Inside the lid is a tailor's pattern. A person has been cut neatly out of the centre, leaving just two paper shoes.

## Handoff and tests

- Claim only Stage 36 in [STATUS.md](../STATUS.md) with your own branch and checkout. Suggested branch `hsk3/stage-36`, module `src/stages/land3stage36.ts`, test `tests/integration/land3stage36.spec.ts`. Reserve `l3s36` for local step and dialogue IDs. Check these proposed names against current main.
- **Entry** · l3s35c_end → `l3s36a_intro`. The incoming owner wires this only after Stage 35 is on main and the latest completed Test game there passes. Use the actual endpoint if it changed.
- **Exit** · `l3s36c_end` → l3s37a_intro. Leave the outgoing link for the Stage 37 owner. Preserve Rest and resume.
- **Specific test** · Check that equivalent units never compete as exclusive answers. Show a scale demonstration before the unscored equivalence line.
- **Regression** · Restore each checkpoint on the same save, swap the controls on replay, and check both help languages. Exercise a miss followed by guided recovery and an unaided turn. Use checkSight for the listed actors when visible on phone and desktop. Verify all 20 ID records including the last one. Run the current [repository checks](../AGENTS.md) and add the real incoming transition to the shared story test when connecting.

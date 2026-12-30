# Stage 38 · The panda's second shadow

[Land 3](land-3-plan.md) · [AI handoff rules](land-3-plan.md#working-in-parallel) · [Vocabulary](land-3-words.csv) · [Previous](stage-37-plan.md) · [Next](stage-39-plan.md)

**Set** · Animal park and garden gate<br>
**Keep in view** · Keeper and panda<br>
**Load** · 20 new IDs over three chapters. Let the player rest at every chapter boundary.

## Starting position

The outline fits neither puppet. A tiny paw print in the lining points to the animal park where the owner once worked.

The panda has one body and two shadows. The smaller shadow keeps climbing a tree the larger one has outgrown.

> **它长大了。**<br>
> Nó lớn rồi.<br>
> It's grown up.

Use the dialogue above with help when the scene reaches it. Introduce the first group through an action before showing its translation. Play one change of roles or props before the next group. For each row, stage a reading action, a hidden-text listening check and a later unassisted writing turn. Use the [shared scoring rules](land-3-plan.md#teaching-every-entry).

**Audio and save check** · hsk3_0464 zhǎng means grow. Keep hsk2_0014 cháng separate.

## 38A · A roll call in hoofbeats

Follow the keeper's spoken list to put the horse, cow and sheep beside their name boards. Pigsy steps into the last empty frame. Feed the animal the keeper actually raises.

### Group 1 · 动物　动物园　大熊猫　马

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk3_0103 | 动物 · dòngwù | 我喜欢动物。 | 我喜欢＿。 |
| hsk3_0104 | 动物园 · dòngwùyuán | 我们去动物园。 | 我们去＿。 |
| hsk3_0081 | 大熊猫 · dàxióngmāo | 我看到大熊猫了。 | 我看到＿了。 |
| hsk3_0262 | 马 · mǎ | 这是我的马。 | 这是我的＿。 |

### Group 2 · 牛　羊　养

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk3_0283 | 牛 · niú | 那是牛。 | 那是＿。 |
| hsk3_0415 | 羊 · yáng | 羊在吃东西。 | ＿在吃东西。 |
| hsk3_0416 | 养 · yǎng | 我养了一只猫。 | 我＿了一只猫。 |

**Checkpoint** · `l3s38a_end` · Keeper's list complete.

## 38B · Through the garden

Read the signs for grass, lawn and garden. Use 园 inside both 公园 and 花园, then follow a shadow under a tree. A wrong path arranges the trees like a picture frame.

### Group 1 · 可爱　草　草地　树

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk3_0232 | 可爱 · kě'ài | 它真可爱！ | 它真＿！ |
| hsk3_0047 | 草 · cǎo | 马在吃草。 | 马在吃＿。 |
| hsk3_0048 | 草地 · cǎodì | 请走到草地上。 | 请走到＿上。 |
| hsk3_0339 | 树 · shù | 我在树下。 | 我在＿下。 |

### Group 2 · 公园　园　花园

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk3_0148 | 公园 · gōngyuán | 公园在前面。 | ＿在前面。 |
| hsk3_0448 | 园 · yuán | 请进园。 | 请进＿。 |
| hsk3_0179 | 花园 · huāyuán | 花园很大。 | ＿很大。 |

**Checkpoint** · `l3s38b_end` · Two shadows aligned.

## 38C · Then and now

Replay the cub climbing and the adult jumping down. Put 长大 beside the older image. Give a frightened keeper time to look. The two shadows finally move on different dates.

### Group 1 · 爬　跳　长

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk3_0287 | 爬 · pá | 猫会爬树。 | 猫会＿树。 |
| hsk3_0351 | 跳 · tiào | 它跳得很高。 | 它＿得很高。 |
| hsk3_0464 | 长 · zhǎng | 小猫长大了。 | 小猫＿大了。 |

### Group 2 · 常见　喜爱　害怕

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk3_0055 | 常见 · chángjiàn | 这种鸟很常见。 | 这种鸟很＿。 |
| hsk3_0379 | 喜爱 · xǐ'ài | 大家都喜爱它。 | 大家都＿它。 |
| hsk3_0161 | 害怕 · hàipà | 别害怕。 | 别＿。 |

**Checkpoint** · `l3s38c_end` · Dated paw prints.

## Closing scene

These are two pictures of the same panda, taken years apart. The keeper hands over a calendar with every season printed on one day.

## Handoff and tests

- Claim only Stage 38 in [STATUS.md](../STATUS.md) with your own branch and checkout. Suggested branch `hsk3/stage-38`, module `src/stages/land3stage38.ts`, test `tests/integration/land3stage38.spec.ts`. Reserve `l3s38` for local step and dialogue IDs. Check these proposed names against current main.
- **Entry** · l3s37c_end → `l3s38a_intro`. The incoming owner wires this only after Stage 37 is on main and the latest completed Test game there passes. Use the actual endpoint if it changed.
- **Exit** · `l3s38c_end` → l3s39a_intro. Leave the outgoing link for the Stage 39 owner. Preserve Rest and resume.
- **Specific test** · Verify zhǎng in 长大. The record for cháng must not move. A correct picture pair survives a day change.
- **Regression** · Restore each checkpoint on the same save, swap the controls on replay, and check both help languages. Exercise a miss followed by guided recovery and an unaided turn. Use checkSight for the listed actors when visible on phone and desktop. Verify all 20 ID records including the last one. Run the current [repository checks](../AGENTS.md) and add the real incoming transition to the shared story test when connecting.

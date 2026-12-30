# Stage 39 · Four seasons before lunch

[Land 3](land-3-plan.md) · [AI handoff rules](land-3-plan.md#working-in-parallel) · [Vocabulary](land-3-words.csv) · [Previous](stage-38-plan.md) · [Next](stage-40-plan.md)

**Set** · A revolving garden and sundial<br>
**Keep in view** · Keeper and Word-Eater<br>
**Load** · 20 new IDs over three chapters. Let the player rest at every chapter boundary.

## Starting position

These are two pictures of the same panda, taken years apart. The keeper hands over a calendar with every season printed on one day.

The garden is trying to be every picture in the album at once. Snow lands on a summer umbrella and the tree drops leaves as soon as they open.

> **天气越来越冷了。**<br>
> Trời ngày càng lạnh.<br>
> It's getting colder.

Use the dialogue above with help when the scene reaches it. Introduce the first group through an action before showing its translation. Play one change of roles or props before the next group. For each row, stage a reading action, a hidden-text listening check and a later unassisted writing turn. Use the [shared scoring rules](land-3-plan.md#teaching-every-entry).

## 39A · Four garden doors

Arrange the four seasons around a turning wheel from the spoken starting point. Turn it again with a different starting season. A misplaced winter freezes just its own door.

### Group 1 · 四季　季节　季　春天

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk3_0345 | 四季 · sìjì | 这里四季都很热。 | 这里＿都很热。 |
| hsk3_0213 | 季节 · jìjié | 你喜欢哪个季节？ | 你喜欢哪个＿？ |
| hsk3_0188 | 季 · jì | 这是最热的一季。 | 这是最热的一＿。 |
| hsk3_0065 | 春天 · chūntiān | 春天来了。 | ＿来了。 |

### Group 2 · 夏天　秋天　冬天

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk3_0391 | 夏天 · xiàtiān | 夏天很热。 | ＿很热。 |
| hsk3_0309 | 秋天 · qiūtiān | 我喜欢秋天。 | 我喜欢＿。 |
| hsk3_0102 | 冬天 · dōngtiān | 冬天很冷。 | ＿很冷。 |

**Checkpoint** · `l3s39a_end` · Wheel aligned.

## 39B · The weather machine

Read the flower and moon captions and listen for wind or rain. Give the keeper the requested rain gear. Let the umbrella turn inside out as a safe retry. Keep the moon separate from any one season.

### Group 1 · 开花　太阳　月亮　风

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk3_0224 | 开花 · kāihuā | 树开花了。 | 树＿了。 |
| hsk3_0347 | 太阳 · tàiyáng | 太阳出来了。 | ＿出来了。 |
| hsk3_0453 | 月亮 · yuèliang | 月亮在哪儿？ | ＿在哪儿？ |
| hsk3_0128 | 风 · fēng | 风很大。 | ＿很大。 |

### Group 2 · 刮　伞　雨衣

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk3_0150 | 刮 · guā | 外面在刮风。 | 外面在＿风。 |
| hsk3_0318 | 伞 · sǎn | 我带了伞。 | 我带了＿。 |
| hsk3_0459 | 雨衣 · yǔyī | 请穿雨衣。 | 请穿＿。 |

**Checkpoint** · `l3s39b_end` · Weather strips mounted.

## 39C · A shadow grows

Move the sun across the garden and compare three lengths of shadow. Use 越来越 to describe a trend and 变成 for water becoming ice. Write both missing 越 marks in one turn.

### Group 1 · 凉快　变　变成

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk3_0248 | 凉快 · liángkuai | 这里很凉快。 | 这里很＿。 |
| hsk3_0020 | 变 · biàn | 天变冷了。 | 天＿冷了。 |
| hsk3_0022 | 变成 · biànchéng | 水变成冰了。 | 水＿冰了。 |

### Group 2 · 变化　越　照

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk3_0023 | 变化 · biànhuà | 天气变化很大。 | 天气＿很大。 |
| hsk3_0452 | 越 · yuè | 天越来越冷。 | 天＿来＿冷。 |
| hsk3_0466 | 照 · zhào | 太阳照在树上。 | 太阳＿在树上。 |

**Checkpoint** · `l3s39c_end` · Shadow points to school.

## Closing scene

The sundial points through the school gate. Four years of class photographs are pinned to a single noticeboard.

## Handoff and tests

- Claim only Stage 39 in [STATUS.md](../STATUS.md) with your own branch and checkout. Suggested branch `hsk3/stage-39`, module `src/stages/land3stage39.ts`, test `tests/integration/land3stage39.spec.ts`. Reserve `l3s39` for local step and dialogue IDs. Check these proposed names against current main.
- **Entry** · l3s38c_end → `l3s39a_intro`. The incoming owner wires this only after Stage 38 is on main and the latest completed Test game there passes. Use the actual endpoint if it changed.
- **Exit** · `l3s39c_end` → l3s40a_intro. Leave the outgoing link for the Stage 40 owner. Preserve Rest and resume.
- **Specific test** · A single cold image cannot prove a trend. Reverse the three frames and require the changed description.
- **Regression** · Restore each checkpoint on the same save, swap the controls on replay, and check both help languages. Exercise a miss followed by guided recovery and an unaided turn. Use checkSight for the listed actors when visible on phone and desktop. Verify all 20 ID records including the last one. Run the current [repository checks](../AGENTS.md) and add the real incoming transition to the shared story test when connecting.

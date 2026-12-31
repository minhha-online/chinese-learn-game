# Stage 35 · Dinner for an empty chair

[Land 3](land-3-plan.md) · [AI handoff rules](land-3-plan.md#working-in-parallel) · [Vocabulary](land-3-words.csv) · [Previous](stage-34-plan.md) · [Next](stage-36-plan.md)

**Set** · A dining room with a moving place setting<br>
**Keep in view** · Host and Pigsy<br>
**Load** · 20 new IDs over three chapters. Let the player rest at every chapter boundary.

## Starting position

The neighbour remembers a dinner. She has packed the table and every plate but forgotten who used to sit in the empty space.

Each time the host counts the plates, one slides away. The empty chair seems to be ordering dinner through a speaking tube.

> **今天我请客。**<br>
> Hôm nay mình mời.<br>
> It's my treat today.

Use the dialogue above with help when the scene reaches it. Introduce the first group through an action before showing its translation. Play one change of roles or props before the next group. For each row, stage a reading action, a hidden-text listening check and a later unassisted writing turn. Use the [shared scoring rules](land-3-plan.md#teaching-every-entry).

## 35A · An invisible order

Listen for hunger, thirst or being full. Pick the menu line and tool that satisfy the request. A full guest gently pushes the extra bowl back along the table.

### Group 1 · 菜单　饿　饱　渴

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk3_0045 | 菜单 · càidān | 请给我菜单。 | 请给我＿。 |
| hsk3_0110 | 饿 · è | 我饿了。 | 我＿了。 |
| hsk3_0015 | 饱 · bǎo | 我吃饱了。 | 我吃＿了。 |
| hsk3_0231 | 渴 · kě | 我有点儿渴。 | 我有点儿＿。 |

### Group 2 · 方便面　筷子　勺子

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk3_0117 | 方便面 · fāngbiànmiàn | 我吃方便面。 | 我吃＿。 |
| hsk3_0239 | 筷子 · kuàizi | 请给我筷子。 | 请给我＿。 |
| hsk3_0323 | 勺子 · sháozi | 请给我勺子。 | 请给我＿。 |

**Checkpoint** · `l3s35a_end` · Menu annotated.

## 35B · Glass or bowl

Match utensils to their containers and serve water by ear. The adult host sorts sealed bottles marked 酒 and 啤酒 onto a separate shelf. A mix-up makes the empty glass ring until corrected.

### Group 1 · 盘子　碗　瓶子　矿泉水

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk3_0291 | 盘子 · pánzi | 盘子在桌子上。 | ＿在桌子上。 |
| hsk3_0366 | 碗 · wǎn | 我要一碗饭。 | 我要一＿饭。 |
| hsk3_0294 | 瓶子 · píngzi | 瓶子里有水。 | ＿里有水。 |
| hsk3_0240 | 矿泉水 · kuàngquánshuǐ | 我要矿泉水。 | 我要＿。 |

### Group 2 · 饮料　酒　啤酒

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk3_0430 | 饮料 · yǐnliào | 你喝什么饮料？ | 你喝什么＿？ |
| hsk3_0219 | 酒 · jiǔ | 我不喝酒。 | 我不喝＿。 |
| hsk3_0292 | 啤酒 · píjiǔ | 这是啤酒。 | 这是＿。 |

**Checkpoint** · `l3s35b_end` · Place set.

## 35C · The real host

Trace the takeaway label back to the kitchen and invite the cook to sit. Let the learner taste or decline freely. Only the recorded invitation determines who is treating whom.

### Group 1 · 鸡　外卖　请客

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk3_0189 | 鸡 · jī | 我要吃鸡肉。 | 我要吃＿肉。 |
| hsk3_0364 | 外卖 · wàimài | 外卖到了。 | ＿到了。 |
| hsk3_0305 | 请客 · qǐngkè | 今天我请客。 | 今天我＿。 |

### Group 2 · 热情　做客　尝

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk3_0315 | 热情 · rèqíng | 她很热情。 | 她很＿。 |
| hsk3_0496 | 做客 · zuòkè | 请来我家做客。 | 请来我家＿。 |
| hsk3_0053 | 尝 · cháng | 你尝一下。 | 你＿一下。 |

**Checkpoint** · `l3s35c_end` · Cook seated.

## Closing scene

The voice belongs to the cook. The missing guest always stood up to take pictures before the first bite. Her favourite cake is still at the market.

## Handoff and tests

- Claim only Stage 35 in [STATUS.md](../STATUS.md) with your own branch and checkout. Suggested branch `hsk3/stage-35`, module `src/stages/land3stage35.ts`, test `tests/integration/land3stage35.spec.ts`. Reserve `l3s35` for local step and dialogue IDs. Check these proposed names against current main.
- **Entry** · l3s34c_end → `l3s35a_intro`. The incoming owner wires this only after Stage 34 is on main and the latest completed Test game there passes. Use the actual endpoint if it changed.
- **Exit** · `l3s35c_end` → l3s36a_intro. Leave the outgoing link for the Stage 36 owner. Preserve Rest and resume.
- **Specific test** · Use two hosts and change which one pays. Do not equate declining food with a wrong answer.
- **Regression** · Restore each checkpoint on the same save, swap the controls on replay, and check both help languages. Exercise a miss followed by guided recovery and an unaided turn. Use checkSight for the listed actors when visible on phone and desktop. Verify all 20 ID records including the last one. Run the current [repository checks](../AGENTS.md) and add the real incoming transition to the shared story test when connecting.

## Built

Branch `claude/modest-bohr-a0150w`, 2026-12-30. It stands on Stage 29's branch, which loads the HSK 3 words and brings Stage 27's helpers.

- **Paths** · `src/stages/land3stage35.ts` (three chapters), `src/world/dinner.ts` (dining room and props, prefix `dn`), `data/stages/dinner_lines.json`, `tests/integration/land3stage35.spec.ts`. Shared files, additions only: `src/main.ts`, `src/play/cards.ts`, `src/game/holds.ts`, `src/world/models.ts` (the cook), `src/world/picnic.ts`, `src/stages/picnic.ts`, `data/han_viet.json`, `data/voice_list.json`, `data/stages/stages.json`. 88 voice clips.
- **Changed from the plan** · 瓶子里有水 is played as 瓶子里有花, because a bottle of water beside a bottle of mineral water would give two right answers. The host is the neighbour of the earlier stages.
- **Special steps** · `l3s35b_shelf`: four sealed bottles look the same, and only the label tells; after a mix-up the glass rings until the bottle stands right. `l3s35c_bill`: two hosts change places, and the bill goes to whoever pays by what was said (今天你请客 makes the listener pay). `l3s35c_taste`: tasting and declining are both right, and neither counts for or against a word.
- **Connected** after Stage 34 (`l3s34c_end -> l3s35a_intro`). The cook is `chef` in code, as Stage 24 already has a `cook`. `l3s35c_end` waits for Stage 36.
- **Needs a person** · voice, Vietnamese, the 20 Hán Việt readings (方便面, 筷子, 勺子, 外卖 and 啤酒 are readings of the characters, not words used in Vietnamese), a real phone.

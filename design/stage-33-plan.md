# Stage 33 · Room zero

[Land 3](land-3-plan.md) · [AI handoff rules](land-3-plan.md#working-in-parallel) · [Vocabulary](land-3-words.csv) · [Previous](stage-32-plan.md) · [Next](stage-34-plan.md)

**Set** · Hotel desk, elevator and dark corridor<br>
**Keep in view** · Desk clerk and Pigsy<br>
**Load** · 20 new IDs over three chapters. Let the player rest at every chapter boundary.

## Starting position

The driver hands over a hotel key. Its tag shows a small picture of the cyclist still waiting at the lights.

The guest on the key tag has already checked out. The clerk can point to his room but the elevator has no button for it. There is a photograph where zero should be.

> **我想换房间。**<br>
> Tôi muốn đổi phòng.<br>
> I'd like to change rooms.

Use the dialogue above with help when the scene reaches it. Introduce the first group through an action before showing its translation. Play one change of roles or props before the next group. For each row, stage a reading action, a hidden-text listening check and a later unassisted writing turn. Use the [shared scoring rules](land-3-plan.md#teaching-every-entry).

## 33A · The third floor

Match 服务 to 员 to reveal the clerk. Follow a guest's recorded floor request. Pick a floor too high and the elevator delivers Pigsy's hat alone. Let the clerk repeat the request.

### Group 1 · 宾馆　服务　员　客人

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk3_0033 | 宾馆 · bīnguǎn | 宾馆在前面。 | ＿在前面。 |
| hsk3_0133 | 服务 · fúwù | 这里的服务很好。 | 这里的＿很好。 |
| hsk3_0449 | 员 · yuán | 她是服务员。 | 她是服务＿。 |
| hsk3_0234 | 客人 · kèrén | 客人来了。 | ＿来了。 |

### Group 2 · 欢迎　层　电梯

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk3_0178 | 欢迎 · huānyíng | 欢迎你！ | ＿你！ |
| hsk3_0049 | 层 · céng | 我住在三层。 | 我住在三＿。 |
| hsk3_0091 | 电梯 · diàntī | 请坐电梯。 | 请坐＿。 |

**Checkpoint** · `l3s33a_end` · Guest on floor three.

## 33B · Follow the fan

Read the stair and room signs, then listen for the fan. When power fails, follow the lit staircase and turn off the unused light. A wrong switch wakes a paper rooster.

### Group 1 · 楼梯　室　卫生间　空调

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk3_0259 | 楼梯 · lóutī | 请走楼梯。 | 请走＿。 |
| hsk3_0332 | 室 · shì | 老师在教室里。 | 老师在教＿里。 |
| hsk3_0375 | 卫生间 · wèishēngjiān | 卫生间在左边。 | ＿在左边。 |
| hsk3_0237 | 空调 · kōngtiáo | 请开空调。 | 请开＿。 |

### Group 2 · 电　灯　关

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk3_0090 | 电 · diàn | 还有电吗？ | 还有＿吗？ |
| hsk3_0088 | 灯 · dēng | 请开灯。 | 请开＿。 |
| hsk3_0151 | 关 · guān | 请关门。 | 请＿门。 |

**Checkpoint** · `l3s33b_end` · Emergency lamp lit.

## 33C · No power in a picture

Start the desk terminal and swap the key card for the one named by the guest. Ask if the room suits them. Accept either opinion. The exit appears when the player powers down the screen hiding it.

### Group 1 · 开机　关机　卡

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk3_0226 | 开机 · kāijī | 请开机。 | 请＿。 |
| hsk3_0152 | 关机 · guānjī | 手机关机了。 | 手机＿了。 |
| hsk3_0223 | 卡 · kǎ | 这是你的卡。 | 这是你的＿。 |

### Group 2 · 换　方便　满意

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk3_0175 | 换 · huàn | 我想换房间。 | 我想＿房间。 |
| hsk3_0116 | 方便 · fāngbiàn | 这儿很方便。 | 这儿很＿。 |
| hsk3_0264 | 满意 · mǎnyì | 我很满意。 | 我很＿。 |

**Checkpoint** · `l3s33c_end` · Room zero unlocked.

## Closing scene

Behind the screen is a full-sized house. A neighbour is trying to carry it out one chair at a time.

## Handoff and tests

- Claim only Stage 33 in [STATUS.md](../STATUS.md) with your own branch and checkout. Suggested branch `hsk3/stage-33`, module `src/stages/land3stage33.ts`, test `tests/integration/land3stage33.spec.ts`. Reserve `l3s33` for local step and dialogue IDs. Check these proposed names against current main.
- **Entry** · l3s32c_end → `l3s33a_intro`. The incoming owner wires this only after Stage 32 is on main and the latest completed Test game there passes. Use the actual endpoint if it changed.
- **Exit** · `l3s33c_end` → l3s34a_intro. Leave the outgoing link for the Stage 34 owner. Preserve Rest and resume.
- **Specific test** · Test power off, reload, then restart. Resolve 员 within 服务员 and 室 within 教室 without crediting a whole compound for free.
- **Regression** · Restore each checkpoint on the same save, swap the controls on replay, and check both help languages. Exercise a miss followed by guided recovery and an unaided turn. Use checkSight for the listed actors when visible on phone and desktop. Verify all 20 ID records including the last one. Run the current [repository checks](../AGENTS.md) and add the real incoming transition to the shared story test when connecting.

## As built

Code: `src/stages/land3stage33.ts`, `src/world/roomzero.ts`; lines: `data/stages/roomzero_lines.json`; tests: `tests/integration/land3stage33.spec.ts`.

- **33A.** After the reading, listening, writing and order turns, the player runs the elevator: each guest names a floor, and the doors change places for the next one. A floor too high sends back Pigsy's cap, and one too low a mop bucket.
- **33B.** When the power fails, only the lit stairs, the bathroom light, the air conditioner and the clerk's own lamp are left. The clerk asks for one at a time. Any other wakes the paper rooster.
- **33C.** The clerk asks for the player's opinion of the room, and both answers go on. Then the desk computer is started, card 0 is taken from cards 0, 3 and 8, and the glowing screen is turned off. Turning off the desk computer instead only means starting it again, with the card still in it. None of this scene counts as a mistake.
- 员 and 室 are credited alone, in 服务员 and 教室. The first writing board of each chapter asks only for the key character of each word, so that nobody writes 80 strokes in a row.
- The film shows the house behind the screen and the neighbour with one chair. Connected after Stage 32 (`l3s32c_end -> l3s33a_intro`); Stage 34 links `l3s33c_end` to `l3s34a_intro`.

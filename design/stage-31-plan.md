# Stage 31 · North on the back

[Land 3](land-3-plan.md) · [AI handoff rules](land-3-plan.md#working-in-parallel) · [Vocabulary](land-3-words.csv) · [Previous](stage-30-plan.md) · [Next](stage-32-plan.md)

**Set** · Folding map above the train window<br>
**Keep in view** · An and the map seller<br>
**Load** · 20 new IDs over three chapters. Let the player rest at every chapter boundary.

## Starting position

In the photograph, yesterday is the date on a poster. The train arrives today. A street map shows through the paper in reverse.

The seller insists the sea is east. The sea insists it is west. Each is pointing at a different side of the transparent photograph.

> **先向北走。**<br>
> Trước tiên đi về phía bắc.<br>
> Go north first.

Use the dialogue above with help when the scene reaches it. Introduce the first group through an action before showing its translation. Play one change of roles or props before the next group. For each row, stage a reading action, a hidden-text listening check and a later unassisted writing turn. Use the [shared scoring rules](land-3-plan.md#teaching-every-entry).

## 31A · The moving arrow

Keep north pinned to the station clock. Follow three spoken bearings and turn a paper arrow to match each written direction. Rotate the map without rotating the town.

### Group 1 · 地图　方向　向　北

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk3_0095 | 地图 · dìtú | 请看地图。 | 请看＿。 |
| hsk3_0120 | 方向 · fāngxiàng | 方向对吗？ | ＿对吗？ |
| hsk3_0381 | 向 · xiàng | 向前走。 | ＿前走。 |
| hsk3_0018 | 北 · běi | 往北走。 | 往＿走。 |

### Group 2 · 东　南　西

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk3_0097 | 东 · dōng | 我家在东边。 | 我家在＿边。 |
| hsk3_0272 | 南 · nán | 学校在南边。 | 学校在＿边。 |
| hsk3_0378 | 西 · xī | 往西走。 | 往＿走。 |

**Checkpoint** · `l3s31a_end` · North aligned.

## 31B · Four corners

Lay the diagonal labels over the junctions. Look through the other face and compare north-east with north-west. Use region words for the two travellers' origins and compass words for the turns.

### Group 1 · 东北　东南　西北　西南

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk3_0098 | 东北 · dōngběi | 车站在东北边。 | 车站在＿边。 |
| hsk3_0101 | 东南 · dōngnán | 往东南走。 | 往＿走。 |
| hsk3_0392 | 西北 · xīběi | 我家在西北边。 | 我家在＿边。 |
| hsk3_0398 | 西南 · xīnán | 往西南走。 | 往＿走。 |

### Group 2 · 北方　南方　东方

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk3_0019 | 北方 · běifāng | 他住在北方。 | 他住在＿。 |
| hsk3_0274 | 南方 · nánfāng | 她来自南方。 | 她来自＿。 |
| hsk3_0100 | 东方 · dōngfāng | 她来自东方。 | 她来自＿。 |

**Checkpoint** · `l3s31b_end` · Corners pinned.

## 31C · Where the dots meet

Trace the city boundary, place the nearby stops and find the marker in the middle. A misplaced pin makes Pigsy's hat the centre of town. Reverse the viewing side to reveal the real crossing.

### Group 1 · 西方　市　城市

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk3_0394 | 西方 · xīfāng | 他去过西方。 | 他去过＿。 |
| hsk3_0330 | 市 · shì | 我住在这个市。 | 我住在这个＿。 |
| hsk3_0059 | 城市 · chéngshì | 这个城市很大。 | 这个＿很大。 |

### Group 2 · 附近　到处　中间

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk3_0131 | 附近 · fùjìn | 车站就在附近。 | 车站就在＿。 |
| hsk3_0076 | 到处 · dàochù | 到处都是人。 | ＿都是人。 |
| hsk3_0480 | 中间 · zhōngjiān | 我在中间。 | 我在＿。 |

**Checkpoint** · `l3s31c_end` · Crossing circled.

## Closing scene

Every street in the picture has people on it. The crossing they lead to has no footprints on the far side.

## Handoff and tests

- Claim only Stage 31 in [STATUS.md](../STATUS.md) with your own branch and checkout. Suggested branch `hsk3/stage-31`, module `src/stages/land3stage31.ts`, test `tests/integration/land3stage31.spec.ts`. Reserve `l3s31` for local step and dialogue IDs. Check these proposed names against current main.
- **Entry** · l3s30c_end → `l3s31a_intro`. The incoming owner wires this only after Stage 30 is on main and the latest completed Test game there passes. Use the actual endpoint if it changed.
- **Exit** · `l3s31c_end` → l3s32a_intro. Leave the outgoing link for the Stage 32 owner. Preserve Rest and resume.
- **Specific test** · Rotate the map twice and replay the same bearing. Keep map north distinct from the player's left.
- **Regression** · Restore each checkpoint on the same save, swap the controls on replay, and check both help languages. Exercise a miss followed by guided recovery and an unaided turn. Use checkSight for the listed actors when visible on phone and desktop. Verify all 20 ID records including the last one. Run the current [repository checks](../AGENTS.md) and add the real incoming transition to the shared story test when connecting.

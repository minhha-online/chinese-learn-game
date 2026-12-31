# Stage 56 · The bus with no last stop

[Land 4](land-4-plan.md) · [Handover rules](land-4-plan.md#working-in-parallel) · [Vocabulary](land-4-words.csv) · [Previous](stage-55-plan.md) · [Next](stage-57-plan.md)

**Keep in view** · Returning red bus and conductor<br>**Load** · 20 new IDs in three chapters. Rest and resume at each boundary.

## Starting position

The last bus for the old stop still runs, but its destination board is blank.

The bus from the birthday party recognises An. Its paper double is asleep in the ticket tin.

> **请把车站的名字列出来。**<br>
> Hãy liệt kê tên các trạm.<br>
> Please list the stops.

Use this exchange at the moment it makes sense. Show each group in action first. Use the table as a separate practice bank with the [shared scoring rules](land-4-plan.md#teaching-every-entry). Read and act, hear without text, then restore the gap later without choices. Give help on any unfamiliar surrounding words.

## 56A · Seats for voices

Hear three passengers and sell seats for the coach. A wrong fare prints a tiny chair that Pigsy can unfold and return.

### Group 1 · 出行　大巴　乘　乘坐

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk4_0096 | 出行 · chūxíng | 坐地铁出行非常方便。 | 坐地铁＿非常方便。 |
| hsk4_0114 | 大巴 · dàbā | 我们坐大巴去机场吧。 | 我们坐＿去机场吧。 |
| hsk4_0076 | 乘 · chéng | 我们每天乘地铁去上班。 | 我们每天＿地铁去上班。 |
| hsk4_0081 | 乘坐 · chéngzuò | 游客可以乘坐公交车去公园。 | 游客可以＿公交车去公园。 |

### Group 2 · 乘客　售票员　座位

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk4_0078 | 乘客 · chéngkè | 地铁里有很多乘客。 | 地铁里有很多＿。 |
| hsk4_0678 | 售票员 · shòupiàoyuán | 你可以问一下门口的售票员。 | 你可以问一下门口的＿。 |
| hsk4_0993 | 座位 · zuòwèi | 请问这个座位有人坐吗？ | 请问这个＿有人坐吗？ |

**Checkpoint** · `rv_s56a_end` · Seats filled.

## 56B · One person per line

Match the spoken queue to the entrance. The rear door opens onto a train. Follow the transfer sign instead of leaving through the street exit.

### Group 1 · 座　排　排队　入口

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk4_0987 | 座 · zuò | 这座山风景特别美。 | 这＿山风景特别美。 |
| hsk4_0540 | 排 · pái | 我们坐在教室的第一排。 | 我们坐在教室的第一＿。 |
| hsk4_0543 | 排队 · páiduì | 买票的人很多，需要排队。 | 买票的人很多，需要＿。 |
| hsk4_0621 | 入口 · rùkǒu | 我们在地铁站的入口处等你。 | 我们在地铁站的＿处等你。 |

### Group 2 · 出口　换乘　动车

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk4_0093 | 出口 · chūkǒu | 出口就在前面右边。 | ＿就在前面右边。 |
| hsk4_0301 | 换乘 · huànchéng | 去机场要在这里换乘地铁。 | 去机场要在这里＿地铁。 |
| hsk4_0165 | 动车 · dòngchē | 我们明天坐动车去杭州旅游。 | 我们明天坐＿去杭州旅游。 |

**Checkpoint** · `rv_s56b_end` · Transfer punched.

## 56C · List the stops

Use 列 as a verb to list the stops from the announcement. Repair the destination on the matching timetable. The last name washes away before the ink dries.

### Group 1 · 趟　列　旅客

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk4_0717 | 趟 · tàng | 下午我得去一趟银行。 | 下午我得去一＿银行。 |
| hsk4_0465 | 列 · liè | 我把要买的东西都列在纸上了。 | 我把要买的东西都＿在纸上了。 |
| hsk4_0488 | 旅客 · lǚkè | 节假日机场里的旅客特别多。 | 节假日机场里的＿特别多。 |

### Group 2 · 目的地　时间表　通知

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk4_0514 | 目的地 · mùdìdì | 我们下午三点到达目的地。 | 我们下午三点到达＿。 |
| hsk4_0659 | 时间表 · shíjiānbiǎo | 我已经做好了下周的工作时间表。 | 我已经做好了下周的工作＿。 |
| hsk4_0747 | 通知 · tōngzhī | 老师通知大家明天不考试。 | 老师＿大家明天不考试。 |

**Checkpoint** · `rv_s56c_end` · Timetable copied.

## Closing scene

The washed-out stop has a time but no name. Its clock is running sixty times too fast.

## Handoff and tests

- **Claim** · In your own checkout create a free branch such as `hsk4/stage-56`. Run `node tools/handover/handover.mjs claim 56 "Your name"` before building. Respect a refusal. Follow [AGENTS.md](../AGENTS.md).
- **Scope** · Suggested module `src/stages/land4stage56.ts`, focused test `tests/integration/land4stage56.spec.ts`. Put `design/stage-56-plan.md` in the first three lines of the module. Use `rv_s56_` for local dialogue and `rv_s56a_`, `rv_s56b_`, `rv_s56c_` for literal step keys. Resolve any clashes against the current board.
- **Entry** · `rv_s55c_end` → `rv_s56a_intro`. Verify the live exit of Stage 55. Test on your branch, then use the handover tool’s turn and connect commands before wiring this transition on main. Preserve older saves.
- **Exit** · `rv_s56c_end` → rv_s57a_intro. Let the Stage 57 owner wire the next link. Keep Rest available.
- **Specific test** · Reverse the queue and swap entrance and exit labels. Preserve the conductor's seat count.
- **Regression** · Exercise all three checkpoints with Rest and reload. Check both languages, phone and desktop with checkSight, a guided retry and independent recall for all 20 IDs. Add the incoming path to the normal story test at integration. Run the current build, unit and browser checks and monitor Test game on main.

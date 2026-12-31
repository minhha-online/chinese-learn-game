# Stage 57 · Sixty seconds to the hour

[Land 4](land-4-plan.md) · [Handover rules](land-4-plan.md#working-in-parallel) · [Vocabulary](land-4-words.csv) · [Previous](stage-56-plan.md) · [Next](stage-58-plan.md)

**Keep in view** · Clockmaker and Pigsy<br>**Load** · 20 new IDs in three chapters. Rest and resume at each boundary.

## Starting position

The washed-out stop has a time but no name. Its clock is running sixty times too fast.

Every tick drops a paper passenger off the timetable. The clockmaker has mistaken seconds for minutes.

> **还来得及吗？**<br>
> Còn kịp không?<br>
> Is there still time?

Use this exchange at the moment it makes sense. Show each group in action first. Use the table as a separate practice bank with the [shared scoring rules](land-4-plan.md#teaching-every-entry). Read and act, hear without text, then restore the gap later without choices. Give help on any unfamiliar surrounding words.

## 57A · Set the watch

Match the spoken time to the accurate dial, then place an early passenger beside the on-time one. The wrong dial ages Pigsy's lunch by a day.

### Group 1 · 表　秒　准　准确

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk4_0028 | 表 · biǎo | 他买了一块新表。 | 他买了一块新＿。 |
| hsk4_0508 | 秒 · miǎo | 请再等我十秒钟。 | 请再等我十＿钟。 |
| hsk4_0971 | 准 · zhǔn | 他的手表走得很准。 | 他的手表走得很＿。 |
| hsk4_0972 | 准确 · zhǔnquè | 请把准确的时间告诉我。 | 请把＿的时间告诉我。 |

### Group 2 · 准时　按时　提前

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk4_0973 | 准时 · zhǔnshí | 会议九点准时开始。 | 会议九点＿开始。 |
| hsk4_0007 | 按时 · ànshí | 你每天要按时吃药。 | 你每天要＿吃药。 |
| hsk4_0728 | 提前 · tíqián | 我们必须提前买火车票。 | 我们必须＿买火车票。 |

**Checkpoint** · `rv_s57a_end` · Watch set.

## 57B · Nearly missed

Play two departures a second apart. Choose which traveller almost missed the bus and which really did. Hold either replay as long as needed.

### Group 1 · 迟　错过　赶　赶紧

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk4_0084 | 迟 · chí | 你来得太迟了，电影已经开始了。 | 你来得太＿了，电影已经开始了。 |
| hsk4_0108 | 错过 · cuòguò | 我起床晚了，错过了早上的公交车。 | 我起床晚了，＿了早上的公交车。 |
| hsk4_0219 | 赶 · gǎn | 我们得早点儿出门去赶飞机。 | 我们得早点儿出门去＿飞机。 |
| hsk4_0227 | 赶紧 · gǎnjǐn | 天快黑了，我们赶紧回家吧。 | 天快黑了，我们＿回家吧。 |

### Group 2 · 赶快　赶上　差点儿

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk4_0229 | 赶快 · gǎnkuài | 要迟到了，你赶快起床吧。 | 要迟到了，你＿起床吧。 |
| hsk4_0232 | 赶上 · gǎnshàng | 我们刚好赶上了最后一班车。 | 我们刚好＿了最后一班车。 |
| hsk4_0073 | 差点儿 · chàdiǎnr | 我今天早上差点儿迟到了。 | 我今天早上＿迟到了。 |

**Checkpoint** · `rv_s57b_end` · Passenger restored.

## 57C · Still time

Compare the delay and cancellation notices. Move the traveller only to a service that still runs. A cancelled departure folds into a bench.

### Group 1 · 来不及　来得及　等到

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk4_0448 | 来不及 · láibují | 快点儿走，不然要来不及了。 | 快点儿走，不然要＿了。 |
| hsk4_0449 | 来得及 · láidejí | 现在出门还来得及赶上火车。 | 现在出门还＿赶上火车。 |
| hsk4_0145 | 等到 · děngdào | 我会一直等到你回来。 | 我会一直＿你回来。 |

### Group 2 · 到来　推迟　取消

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk4_0131 | 到来 · dàolái | 大家都在期待新年的到来。 | 大家都在期待新年的＿。 |
| hsk4_0752 | 推迟 · tuīchí | 会议推迟到明天下午。 | 会议＿到明天下午。 |
| hsk4_0605 | 取消 · qǔxiāo | 因为下雨，今天的比赛取消了。 | 因为下雨，今天的比赛＿了。 |

**Checkpoint** · `rv_s57c_end` · Departure confirmed.

## Closing scene

The bus arrives at a junction where the road signs all point at one another.

## Handoff and tests

- **Claim** · In your own checkout create a free branch such as `hsk4/stage-57`. Run `node tools/handover/handover.mjs claim 57 "Your name"` before building. Respect a refusal. Follow [AGENTS.md](../AGENTS.md).
- **Scope** · Suggested module `src/stages/land4stage57.ts`, focused test `tests/integration/land4stage57.spec.ts`. Put `design/stage-57-plan.md` in the first three lines of the module. Use `rv_s57_` for local dialogue and `rv_s57a_`, `rv_s57b_`, `rv_s57c_` for literal step keys. Resolve any clashes against the current board.
- **Entry** · `rv_s56c_end` → `rv_s57a_intro`. Verify the live exit of Stage 56. Test on your branch, then use the handover tool’s turn and connect commands before wiring this transition on main. Preserve older saves.
- **Exit** · `rv_s57c_end` → rv_s58a_intro. Let the Stage 58 owner wire the next link. Keep Rest available.
- **Specific test** · Change the announcement without moving the dials. Never time the learner.
- **Regression** · Exercise all three checkpoints with Rest and reload. Check both languages, phone and desktop with checkSight, a guided retry and independent recall for all 20 IDs. Add the incoming path to the normal story test at integration. Run the current build, unit and browser checks and monitor Test game on main.

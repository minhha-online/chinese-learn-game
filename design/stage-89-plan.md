# Stage 89 · The survey of nobody

[Land 4](land-4-plan.md) · [Handover rules](land-4-plan.md#working-in-parallel) · [Vocabulary](land-4-words.csv) · [Previous](stage-88-plan.md) · [Next](stage-90-plan.md)

**Keep in view** · Warden and census clerk<br>**Load** · 20 new IDs in three chapters. Rest and resume at each boundary.

## Starting position

Every person is present, yet the official attendance count says zero. The warden calls for a survey.

The clerk has counted the number of stamps returned by the sorter. The warden has counted the people standing in front of her. The two totals do not agree.

> **我们数的是人，还是回信？**<br>
> Chúng ta đang đếm người hay đếm thư hồi âm?<br>
> Are we counting people or replies?

Use this exchange at the moment it makes sense. Show each group in action first. Use the table as a separate practice bank with the [shared scoring rules](land-4-plan.md#teaching-every-entry). Read and act, hear without text, then restore the gap later without choices. Give help on any unfamiliar surrounding words.

## 89A · Estimate first

Read the estimate and listen to the actual report. Put the estimate under its own heading. Putting it in the result column creates a crowd of dotted outlines.

### Group 1 · 调查　情况　目前　实际

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk4_0155 | 调查 · diàochá | 我们正在调查大家对这个产品的意见。 | 我们正在＿大家对这个产品的意见。 |
| hsk4_0580 | 情况 · qíngkuàng | 请你告诉我事情的具体情况。 | 请你告诉我事情的具体＿。 |
| hsk4_0516 | 目前 · mùqián | 目前我还没有换工作的打算。 | ＿我还没有换工作的打算。 |
| hsk4_0657 | 实际 · shíjì | 我们应该根据实际情况决定。 | 我们应该根据＿情况决定。 |

### Group 2 · 实际上　估计　结果

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk4_0660 | 实际上 · shíjìshàng | 这件事看起来很难，实际上很简单。 | 这件事看起来很难，＿很简单。 |
| hsk4_0273 | 估计 · gūjì | 路上有点堵车，我估计会晚到。 | 路上有点堵车，我＿会晚到。 |
| hsk4_0370 | 结果 · jiéguǒ | 考试结果明天才会出来。 | 考试＿明天才会出来。 |

**Checkpoint** · `rv_s89a_end` · Two totals separated.

## 89B · A person or a slip

Divide the crowd into staff and guests. Hear which group 少数 refers to. Move one staff member into the other group and notice the head count stays the same.

### Group 1 · 人数　人员　少数　分为

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk4_0613 | 人数 · rénshù | 今年报名参加活动的人数很多。 | 今年报名参加活动的＿很多。 |
| hsk4_0615 | 人员 · rényuán | 遇到困难时，可以向现场工作人员求助。 | 遇到困难时，可以向现场工作＿求助。 |
| hsk4_0635 | 少数 · shǎoshù | 只有少数人知道了这个秘密。 | 只有＿人知道了这个秘密。 |
| hsk4_0204 | 分为 · fēnwéi | 我们班分为三个小组。 | 我们班＿三个小组。 |

### Group 2 · 部分　其中　全

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk4_0049 | 部分 · bùfen | 大部分学生都已经来了。 | 大＿学生都已经来了。 |
| hsk4_0589 | 其中 · qízhōng | 我买了三本书，其中一本是小说。 | 我买了三本书，＿一本是小说。 |
| hsk4_0593 | 全 · quán | 全家人都去机场接他了。 | ＿家人都去机场接他了。 |

**Checkpoint** · `rv_s89b_end` · People counted once.

## 89C · All but one

Try 全部, 全都 and 基本上 in complete sentences. Let one guest put down a hand. Only a suitably qualified account can describe the result.

### Group 1 · 全部　全都　所有

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk4_0594 | 全部 · quánbù | 今天的作业我全部做完了。 | 今天的作业我＿做完了。 |
| hsk4_0595 | 全都 · quándōu | 班里的同学全都到了。 | 班里的同学＿到了。 |
| hsk4_0710 | 所有 · suǒyǒu | 所有人都同意这个计划。 | ＿人都同意这个计划。 |

### Group 2 · 基本上　普遍　许多

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk4_0366 | 基本上 · jīběnshàng | 这个计划我们已经基本上完成了。 | 这个计划我们已经＿完成了。 |
| hsk4_0557 | 普遍 · pǔbiàn | 用手机付款现在很普遍。 | 用手机付款现在很＿。 |
| hsk4_0833 | 许多 · xǔduō | 这几年这座城市发生了许多变化。 | 这几年这座城市发生了＿变化。 |

**Checkpoint** · `rv_s89c_end` · Exception recorded.

## Closing scene

The clerk finds a rule pencilled under the totals. Rain is delivered only to addresses that answer the radio.

## Handoff and tests

- **Claim** · In your own checkout create a free branch such as `hsk4/stage-89`. Run `node tools/handover/handover.mjs claim 89 "Your name"` before building. Respect a refusal. Follow [AGENTS.md](../AGENTS.md).
- **Scope** · Suggested module `src/stages/land4stage89.ts`, focused test `tests/integration/land4stage89.spec.ts`. Put `design/stage-89-plan.md` in the first three lines of the module. Use `rv_s89_` for local dialogue and `rv_s89a_`, `rv_s89b_`, `rv_s89c_` for literal step keys. Resolve any clashes against the current board.
- **Entry** · `rv_s88c_end` → `rv_s89a_intro`. Verify the live exit of Stage 88. Test on your branch, then use the handover tool’s turn and connect commands before wiring this transition on main. Preserve older saves.
- **Exit** · `rv_s89c_end` → rv_s90a_intro. Let the Stage 90 owner wire the next link. Keep Rest available.
- **Specific test** · Run a second survey with one silent person. Never treat no response as zero people.
- **Regression** · Exercise all three checkpoints with Rest and reload. Check both languages, phone and desktop with checkSight, a guided retry and independent recall for all 20 IDs. Add the incoming path to the normal story test at integration. Run the current build, unit and browser checks and monitor Test game on main.

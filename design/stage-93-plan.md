# Stage 93 · The day between two dates

[Land 4](land-4-plan.md) · [Handover rules](land-4-plan.md#working-in-parallel) · [Vocabulary](land-4-words.csv) · [Previous](stage-92-plan.md) · [Next](stage-94-plan.md)

**Keep in view** · Diarist and An<br>**Load** · 20 new IDs in three chapters. Rest and resume at each boundary.

## Starting position

A cook remembers the last day both banks received rain. She kept a diary with a drop of water pressed between its pages.

The diary gives two dates for the final rainfall. A child's drawing of a fish stretches across the fold.

> **那是在搬家之前还是之后？**<br>
> Đó là trước hay sau khi chuyển nhà?<br>
> Was that before or after the move?

Use this exchange at the moment it makes sense. Show each group in action first. Use the table as a separate practice bank with the [shared scoring rules](land-4-plan.md#teaching-every-entry). Read and act, hear without text, then restore the gap later without choices. Give help on any unfamiliar surrounding words.

## 93A · Turn the calendar

Pin the month and end of year on a calendar. Follow the diary's day references and turn the page. A wrong month sends a paper snowflake into the summer entry.

### Group 1 · 日期　月份　年底　末

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk4_0618 | 日期 · rìqī | 请确认一下机票上的出发日期。 | 请确认一下机票上的出发＿。 |
| hsk4_0902 | 月份 · yuèfèn | 你最喜欢哪个月份？ | 你最喜欢哪个＿？ |
| hsk4_0533 | 年底 · niándǐ | 我们打算年底去日本旅游。 | 我们打算＿去日本旅游。 |
| hsk4_0511 | 末 · mò | 这个月末我要去北京出差。 | 这个月＿我要去北京出差。 |

### Group 2 · 日子　日记　童年

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk4_0619 | 日子 · rìzi | 离春节的日子越来越近了。 | 离春节的＿越来越近了。 |
| hsk4_0617 | 日记 · rìjì | 她习惯每天晚上睡前写日记。 | 她习惯每天晚上睡前写＿。 |
| hsk4_0736 | 童年 · tóngnián | 我在这里度过了快乐的童年。 | 我在这里度过了快乐的＿。 |

**Checkpoint** · `rv_s93a_end` · Month fixed.

## 93B · Read backwards

Hear a childhood memory and identify what happened before the station opened and what changed afterwards. Only the entry written at the time carries the original postmark.

### Group 1 · 回忆　世纪　自　当时

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk4_0304 | 回忆 · huíyì | 这里有我很多美好的回忆。 | 这里有我很多美好的＿。 |
| hsk4_0658 | 世纪 · shìjì | 互联网改变了二十一世纪的生活。 | 互联网改变了二十一＿的生活。 |
| hsk4_0975 | 自 · zì | 自那以后，他每天都去跑步。 | ＿那以后，他每天都去跑步。 |
| hsk4_0125 | 当时 · dāngshí | 当时太忙了，我忘了给你打电话。 | ＿太忙了，我忘了给你打电话。 |

### Group 2 · 前后　之前　之后

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk4_0566 | 前后 · qiánhòu | 这栋楼的前后都有树。 | 这栋楼的＿都有树。 |
| hsk4_0948 | 之前 · zhīqián | 吃饭之前要记得洗手。 | 吃饭＿要记得洗手。 |
| hsk4_0943 | 之后 · zhīhòu | 下课之后我们一起去喝茶。 | 下课＿我们一起去喝茶。 |

**Checkpoint** · `rv_s93b_end` · Postmark dated.

## 93C · Inside the interval

Set the two endpoints and place an already completed delivery inside the stated interval. Test its last allowed day. The fish tail aligns across the fold.

### Group 1 · 之间　之中　内

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk4_0944 | 之间 · zhījiān | 朋友之间应该互相帮助。 | 朋友＿应该互相帮助。 |
| hsk4_0953 | 之中 · zhīzhōng | 他在人群之中一眼就看见了妈妈。 | 他在人群＿一眼就看见了妈妈。 |
| hsk4_0526 | 内 · nèi | 请在三天内回复我。 | 请在三天＿回复我。 |

### Group 2 · 以内　已　期

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk4_0865 | 以内 · yǐnèi | 请在三天以内把这本书还给我。 | 请在三天＿把这本书还给我。 |
| hsk4_0862 | 已 · yǐ | 现在已过十点，大家早点休息吧。 | 现在＿过十点，大家早点休息吧。 |
| hsk4_0563 | 期 · qī | 这一期中文课下周开始。 | 这一＿中文课下周开始。 |

**Checkpoint** · `rv_s93c_end` · First missed reply dated.

## Closing scene

Two friends stopped writing on that same day. One moved to the east bank. The other stayed beside the well.

## Handoff and tests

- **Claim** · In your own checkout create a free branch such as `hsk4/stage-93`. Run `node tools/handover/handover.mjs claim 93 "Your name"` before building. Respect a refusal. Follow [AGENTS.md](../AGENTS.md).
- **Scope** · Suggested module `src/stages/land4stage93.ts`, focused test `tests/integration/land4stage93.spec.ts`. Put `design/stage-93-plan.md` in the first three lines of the module. Use `rv_s93_` for local dialogue and `rv_s93a_`, `rv_s93b_`, `rv_s93c_` for literal step keys. Resolve any clashes against the current board.
- **Entry** · `rv_s92c_end` → `rv_s93a_intro`. Verify the live exit of Stage 92. Test on your branch, then use the handover tool’s turn and connect commands before wiring this transition on main. Preserve older saves.
- **Exit** · `rv_s93c_end` → rv_s94a_intro. Let the Stage 94 owner wire the next link. Keep Rest available.
- **Specific test** · Use fixed printed dates, including a year boundary, with clear wording on whether endpoints count.
- **Regression** · Exercise all three checkpoints with Rest and reload. Check both languages, phone and desktop with checkSight, a guided retry and independent recall for all 20 IDs. Add the incoming path to the normal story test at integration. Run the current build, unit and browser checks and monitor Test game on main.

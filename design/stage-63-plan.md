# Stage 63 · Rain on a dry day

[Land 4](land-4-plan.md) · [Handover rules](land-4-plan.md#working-in-parallel) · [Vocabulary](land-4-words.csv) · [Previous](stage-62-plan.md) · [Next](stage-64-plan.md)

**Keep in view** · Weather keeper and Xiaoman<br>**Load** · 20 new IDs in three chapters. Rest and resume at each boundary.

## Starting position

The waterfall is a curtain of dry paper. Behind it a weather station records an uninterrupted month of rain.

The keeper's chart is blue with rain. Outside, a single shirt has been hanging dry for a month.

> **衣服已经干了。**<br>
> Quần áo khô rồi.<br>
> The clothes are dry.

Use this exchange at the moment it makes sense. Show each group in action first. Use the table as a separate practice bank with the [shared scoring rules](land-4-plan.md#teaching-every-entry). Read and act, hear without text, then restore the gap later without choices. Give help on any unfamiliar surrounding words.

**Separate records for 干** · hsk3_0136 gàn and hsk4_0222 gān. Resolve each ID through book.byId and use book.key(word) in stage lists and tests. Check playback, scoring and review by ID. Pass one and reload to verify the other stays unchanged.

## 63A · Two thermometers

Follow the air temperature report and match signed degrees to the correct day. Reverse the sign and a paper penguin arrives at the wrong station.

### Group 1 · 气候　温度　气温　摄氏度

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk4_0576 | 气候 · qìhòu | 我喜欢这里的气候，不冷也不热。 | 我喜欢这里的＿，不冷也不热。 |
| hsk4_0773 | 温度 · wēndù | 今天室内的温度很舒服。 | 今天室内的＿很舒服。 |
| hsk4_0588 | 气温 · qìwēn | 今天的气温比昨天低五度。 | 今天的＿比昨天低五度。 |
| hsk4_0648 | 摄氏度 · shèshìdù | 今天的最高气温是三十摄氏度。 | 今天的最高气温是三十＿。 |

### Group 2 · 零下　低温　高温

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk4_0471 | 零下 · língxià | 北方冬天的晚上常常在零下十度。 | 北方冬天的晚上常常在＿十度。 |
| hsk4_0160 | 低温 · dīwēn | 明天会有低温天气，出门要多穿衣服。 | 明天会有＿天气，出门要多穿衣服。 |
| hsk4_0238 | 高温 · gāowēn | 夏天高温天气要多喝水。 | 夏天＿天气要多喝水。 |

**Checkpoint** · `rv_s63a_end` · Readings aligned.

## 63B · A falling line

Compare above and below a named threshold. Drag the colder report to the correct side of the graph. Separate a low reading from a falling one.

### Group 1 · 寒冷　暖和　降温　低

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk4_0288 | 寒冷 · hánlěng | 北方的冬天非常寒冷，记得多穿点儿。 | 北方的冬天非常＿，记得多穿点儿。 |
| hsk4_0537 | 暖和 · nuǎnhuo | 春天来了，天气暖和多了。 | 春天来了，天气＿多了。 |
| hsk4_0335 | 降温 · jiàngwēn | 今天突然降温，晚上有点儿冷。 | 今天突然＿，晚上有点儿冷。 |
| hsk4_0149 | 低 · dī | 今天的气温比昨天低了很多。 | 今天的气温比昨天＿了很多。 |

### Group 2 · 低于　高于　降

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk4_0162 | 低于 · dīyú | 今天的气温低于零度。 | 今天的气温＿零度。 |
| hsk4_0239 | 高于 · gāoyú | 今年夏天的气温高于往年。 | 今年夏天的气温＿往年。 |
| hsk4_0326 | 降 · jiàng | 明天气温会再降几度。 | 明天气温会再＿几度。 |

**Checkpoint** · `rv_s63b_end` · Trend restored.

## 63C · The wind test

Listen for wind and sunshine in the observations. Bring in the dry shirt and write 干 beside it. A weather slip caught in the sleeve gives a second station code.

### Group 1 · 下降　云　阳光

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk4_0786 | 下降 · xiàjiàng | 明天白天的气温会下降。 | 明天白天的气温会＿。 |
| hsk4_0906 | 云 · yún | 天上的白云真好看。 | 天上的白＿真好看。 |
| hsk4_0846 | 阳光 · yángguāng | 今天阳光很好，我们去公园散步吧。 | 今天＿很好，我们去公园散步吧。 |

### Group 2 · 吹　凉　干

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk4_0092 | 吹 · chuī | 今天外面的风吹得很大。 | 今天外面的风＿得很大。 |
| hsk4_0461 | 凉 · liáng | 水凉了，你再去倒一杯热水吧。 | 水＿了，你再去倒一杯热水吧。 |
| hsk4_0222 | 干 · gān | 雨停了，外面的衣服已经干了。 | 雨停了，外面的衣服已经＿了。 |

**Checkpoint** · `rv_s63c_end` · Duplicate station found.

## Closing scene

Both stations send to one ink reservoir. The first witness to the mix-up runs the breakfast stall next door.

## Handoff and tests

- **Claim** · In your own checkout create a free branch such as `hsk4/stage-63`. Run `node tools/handover/handover.mjs claim 63 "Your name"` before building. Respect a refusal. Follow [AGENTS.md](../AGENTS.md).
- **Scope** · Suggested module `src/stages/land4stage63.ts`, focused test `tests/integration/land4stage63.spec.ts`. Put `design/stage-63-plan.md` in the first three lines of the module. Use `rv_s63_` for local dialogue and `rv_s63a_`, `rv_s63b_`, `rv_s63c_` for literal step keys. Resolve any clashes against the current board.
- **Entry** · `rv_s62c_end` → `rv_s63a_intro`. Verify the live exit of Stage 62. Test on your branch, then use the handover tool’s turn and connect commands before wiring this transition on main. Preserve older saves.
- **Exit** · `rv_s63c_end` → rv_s64a_intro. Let the Stage 64 owner wire the next link. Keep Rest available.
- **Specific test** · Distinguish gān from gàn. Check negative temperatures with both chart orientations.
- **Regression** · Exercise all three checkpoints with Rest and reload. Check both languages, phone and desktop with checkSight, a guided retry and independent recall for all 20 IDs. Add the incoming path to the normal story test at integration. Run the current build, unit and browser checks and monitor Test game on main.

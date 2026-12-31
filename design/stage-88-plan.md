# Stage 88 · The red announcement

[Land 4](land-4-plan.md) · [Handover rules](land-4-plan.md#working-in-parallel) · [Vocabulary](land-4-words.csv) · [Previous](stage-87-plan.md) · [Next](stage-89-plan.md)

**Keep in view** · Warden and radio operator<br>**Load** · 20 new IDs in three chapters. Rest and resume at each boundary.

## Starting position

A warning printed on one tag calls the village lantern display a fire. The radio interrupts the report.

The rehearsal board has mixed a festival notice with a real warning. The warden pauses the show until everyone has the right message.

> **请保持冷静，听通知。**<br>
> Xin giữ bình tĩnh và nghe thông báo.<br>
> Please stay calm and listen for instructions.

Use this exchange at the moment it makes sense. Show each group in action first. Use the table as a separate practice bank with the [shared scoring rules](land-4-plan.md#teaching-every-entry). Read and act, hear without text, then restore the gap later without choices. Give help on any unfamiliar surrounding words.

## 88A · Read the warning

Match fire, smoke and prohibition signs to recorded instructions in a tabletop drill. Unsafe choices stop the model and replay the warden. The player stays outside.

### Group 1 · 火　着火　烟　吸

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk4_0309 | 火 · huǒ | 做饭的时候火不要开得太大。 | 做饭的时候＿不要开得太大。 |
| hsk4_0921 | 着火 · zháohuǒ | 厨房突然着火了，快叫人帮忙！ | 厨房突然＿了，快叫人帮忙！ |
| hsk4_0841 | 烟 · yān | 公共场所禁止抽烟。 | 公共场所禁止抽＿。 |
| hsk4_0785 | 吸 · xī | 他深深吸了一口新鲜空气。 | 他深深＿了一口新鲜空气。 |

### Group 2 · 危险　禁止　允许

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk4_0771 | 危险 · wēixiǎn | 一个人在河边游泳很危险。 | 一个人在河边游泳很＿。 |
| hsk4_0399 | 禁止 · jìnzhǐ | 地铁站里禁止吸烟。 | 地铁站里＿吸烟。 |
| hsk4_0907 | 允许 · yǔnxǔ | 这里不允许抽烟。 | 这里不＿抽烟。 |

**Checkpoint** · `rv_s88a_end` · Warning understood.

## 88B · The clear route

Hear the officer direct the paper crowd to a safe meeting point. Halt the model at the marked line. Knocking on the desk acknowledges the message without sending a character back.

### Group 1 · 警察　停止　及时　冷静

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk4_0382 | 警察 · jǐngchá | 钱包丢了，我们去问问警察吧。 | 钱包丢了，我们去问问＿吧。 |
| hsk4_0745 | 停止 · tíngzhǐ | 比赛因为大雨停止了。 | 比赛因为大雨＿了。 |
| hsk4_0401 | 及时 · jíshí | 他及时发现了这个问题。 | 他＿发现了这个问题。 |
| hsk4_0458 | 冷静 · lěngjìng | 发生问题时，我们先要冷静下来。 | 发生问题时，我们先要＿下来。 |

### Group 2 · 敢　勇敢　敲

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk4_0220 | 敢 · gǎn | 她不敢一个人在晚上出门。 | 她不＿一个人在晚上出门。 |
| hsk4_0874 | 勇敢 · yǒnggǎn | 我们要勇敢面对生活中的困难。 | 我们要＿面对生活中的困难。 |
| hsk4_0572 | 敲 · qiāo | 好像有人在敲门。 | 好像有人在＿门。 |

**Checkpoint** · `rv_s88b_end` · Attendance confirmed.

## 88C · The missing condition

Restore 千万 and 否则 in the rehearsal notice. Distinguish temporary inconvenience from the guarantee of a new announcement. Keep the display paused until confirmed.

### Group 1 · 千万　提醒　否则

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk4_0568 | 千万 · qiānwàn | 明天考试，千万别迟到。 | 明天考试，＿别迟到。 |
| hsk4_0730 | 提醒 · tíxǐng | 谢谢你提醒我明天开会。 | 谢谢你＿我明天开会。 |
| hsk4_0205 | 否则 · fǒuzé | 你快一点儿，否则要迟到了。 | 你快一点儿，＿要迟到了。 |

### Group 2 · 不得不　不便　保证

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk4_0047 | 不得不 · bùdébù | 太晚了，我不得不回家了。 | 太晚了，我＿回家了。 |
| hsk4_0046 | 不便 · búbiàn | 他脚疼，走路不便。 | 他脚疼，走路＿。 |
| hsk4_0019 | 保证 · bǎozhèng | 我保证明天一定准时到。 | 我＿明天一定准时到。 |

**Checkpoint** · `rv_s88c_end` · Two notices separated.

## Closing scene

Every person is present, yet the official attendance count says zero. The warden calls for a survey.

## Handoff and tests

- **Claim** · In your own checkout create a free branch such as `hsk4/stage-88`. Run `node tools/handover/handover.mjs claim 88 "Your name"` before building. Respect a refusal. Follow [AGENTS.md](../AGENTS.md).
- **Scope** · Suggested module `src/stages/land4stage88.ts`, focused test `tests/integration/land4stage88.spec.ts`. Put `design/stage-88-plan.md` in the first three lines of the module. Use `rv_s88_` for local dialogue and `rv_s88a_`, `rv_s88b_`, `rv_s88c_` for literal step keys. Resolve any clashes against the current board.
- **Entry** · `rv_s87c_end` → `rv_s88a_intro`. Verify the live exit of Stage 87. Test on your branch, then use the handover tool’s turn and connect commands before wiring this transition on main. Preserve older saves.
- **Exit** · `rv_s88c_end` → rv_s89a_intro. Let the Stage 89 owner wire the next link. Keep Rest available.
- **Specific test** · Never reward approaching smoke. Rehearse again with a changed meeting point and retain the closed display.
- **Regression** · Exercise all three checkpoints with Rest and reload. Check both languages, phone and desktop with checkSight, a guided retry and independent recall for all 20 IDs. Add the incoming path to the normal story test at integration. Run the current build, unit and browser checks and monitor Test game on main.

# Stage 80 · A score across the river

[Land 4](land-4-plan.md) · [Handover rules](land-4-plan.md#working-in-parallel) · [Vocabulary](land-4-words.csv) · [Previous](stage-79-plan.md) · [Next](stage-81-plan.md)

**Keep in view** · Two captains and Pigsy<br>**Load** · 20 new IDs in three chapters. Rest and resume at each boundary.

## Starting position

The postmaster and his reader used a sports scoreboard to pass messages between the banks.

Two teams share a scoreboard. A point on either bank makes the same fish jump on the other side.

> **谁打败了谁？**<br>
> Ai đã đánh bại ai?<br>
> Who beat whom?

Use this exchange at the moment it makes sense. Show each group in action first. Use the table as a separate practice bank with the [shared scoring rules](land-4-plan.md#teaching-every-entry). Read and act, hear without text, then restore the gap later without choices. Give help on any unfamiliar surrounding words.

## 80A · Two courts

Use the practice announcement to send players and coaches to volleyball or table tennis. Swap captain and teammate badges to correct Pigsy's very short team.

### Group 1 · 操场　排球　乒乓球　队

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk4_0065 | 操场 · cāochǎng | 早上很多人在操场跑步。 | 早上很多人在＿跑步。 |
| hsk4_0544 | 排球 · páiqiú | 她每天下午都去打排球。 | 她每天下午都去打＿。 |
| hsk4_0552 | 乒乓球 · pīngpāngqiú | 我哥哥打乒乓球打得很好。 | 我哥哥打＿打得很好。 |
| hsk4_0169 | 队 · duì | 请大家排好队，不要着急。 | 请大家排好＿，不要着急。 |

### Group 2 · 队员　队长　教练

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk4_0173 | 队员 · duìyuán | 所有队员都在努力准备这场比赛。 | 所有＿都在努力准备这场比赛。 |
| hsk4_0174 | 队长 · duìzhǎng | 他是学校篮球队的队长。 | 他是学校篮球队的＿。 |
| hsk4_0346 | 教练 · jiàoliàn | 我们的篮球教练非常严格。 | 我们的篮球＿非常严格。 |

**Checkpoint** · `rv_s80a_end` · Teams placed.

## 80B · Who beat whom

Read the match report, then place both teams beside their correct score. Change the grammatical subject and show why the winning side stays the same.

### Group 1 · 球队　球迷　参赛　大赛

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk4_0586 | 球队 · qiúduì | 我们学校的球队赢了比赛。 | 我们学校的＿赢了比赛。 |
| hsk4_0587 | 球迷 · qiúmí | 他是一个非常热情的球迷。 | 他是一个非常热情的＿。 |
| hsk4_0063 | 参赛 · cānsài | 很多学生报名参赛了。 | 很多学生报名＿了。 |
| hsk4_0136 | 大赛 · dàsài | 她参加了今年的中文演讲大赛。 | 她参加了今年的中文演讲＿。 |

### Group 2 · 竞争　打败　输

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk4_0392 | 竞争 · jìngzhēng | 现在的市场竞争越来越激烈。 | 现在的市场＿越来越激烈。 |
| hsk4_0115 | 打败 · dǎbài | 我们的球队打败了对手。 | 我们的球队＿了对手。 |
| hsk4_0685 | 输 · shū | 虽然我们输了比赛，但大家都很开心。 | 虽然我们＿了比赛，但大家都很开心。 |

**Checkpoint** · `rv_s80b_end` · Result mirrored.

## 80C · The hidden prize

Distinguish winning a match from earning a prize. Hear the coach encourage the losing side. Set the award lamp to the team named in the final announcement.

### Group 1 · 赢　赢得　奖

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk4_0866 | 赢 · yíng | 我们班在昨天的足球比赛中赢了。 | 我们班在昨天的足球比赛中＿了。 |
| hsk4_0867 | 赢得 · yíngdé | 他的真诚和努力赢得了大家的尊重。 | 他的真诚和努力＿了大家的尊重。 |
| hsk4_0327 | 奖 · jiǎng | 她今年在学校领了不少奖。 | 她今年在学校领了不少＿。 |

### Group 2 · 获奖　奖金　鼓励

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk4_0312 | 获奖 · huòjiǎng | 他的照片在比赛中获奖了。 | 他的照片在比赛中＿了。 |
| hsk4_0332 | 奖金 · jiǎngjīn | 他用年终奖金买了新手机。 | 他用年终＿买了新手机。 |
| hsk4_0275 | 鼓励 · gǔlì | 老师经常鼓励我们多开口说中文。 | 老师经常＿我们多开口说中文。 |

**Checkpoint** · `rv_s80c_end` · Lamp flashes back.

## Closing scene

The answering lamp taps out a rehearsal cue from an auditorium that should be empty.

## Handoff and tests

- **Claim** · In your own checkout create a free branch such as `hsk4/stage-80`. Run `node tools/handover/handover.mjs claim 80 "Your name"` before building. Respect a refusal. Follow [AGENTS.md](../AGENTS.md).
- **Scope** · Suggested module `src/stages/land4stage80.ts`, focused test `tests/integration/land4stage80.spec.ts`. Put `design/stage-80-plan.md` in the first three lines of the module. Use `rv_s80_` for local dialogue and `rv_s80a_`, `rv_s80b_`, `rv_s80c_` for literal step keys. Resolve any clashes against the current board.
- **Entry** · `rv_s79c_end` → `rv_s80a_intro`. Verify the live exit of Stage 79. Test on your branch, then use the handover tool’s turn and connect commands before wiring this transition on main. Preserve older saves.
- **Exit** · `rv_s80c_end` → rv_s81a_intro. Let the Stage 81 owner wire the next link. Keep Rest available.
- **Specific test** · Reverse the subject and object in a second report. Keep the losing team visible after scoring.
- **Regression** · Exercise all three checkpoints with Rest and reload. Check both languages, phone and desktop with checkSight, a guided retry and independent recall for all 20 IDs. Add the incoming path to the normal story test at integration. Run the current build, unit and browser checks and monitor Test game on main.

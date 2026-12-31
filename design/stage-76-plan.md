# Stage 76 · The exam nobody failed

[Land 4](land-4-plan.md) · [Handover rules](land-4-plan.md#working-in-parallel) · [Vocabulary](land-4-words.csv) · [Previous](stage-75-plan.md) · [Next](stage-77-plan.md)

**Keep in view** · Former candidate and examiner<br>**Load** · 20 new IDs in three chapters. Rest and resume at each boundary.

## Starting position

The original name survives on an exam form filed by the child years later.

A stamp reads “unsuccessful”. Everyone assumes the student failed. She remembers celebrating that afternoon.

> **她通过了考试。**<br>
> Bạn ấy đã thi đỗ.<br>
> She passed the exam.

Use this exchange at the moment it makes sense. Show each group in action first. Use the table as a separate practice bank with the [shared scoring rules](land-4-plan.md#teaching-every-entry). Read and act, hear without text, then restore the gap later without choices. Give help on any unfamiliar surrounding words.

## 76A · Read the heading

Match the application, registration and written exam to their own results. Putting a mark on the wrong page sends Pigsy back to the registration queue.

### Group 1 · 高考　报考　报名　考生

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk4_0236 | 高考 · gāokǎo | 他每天都在认真准备高考。 | 他每天都在认真准备＿。 |
| hsk4_0016 | 报考 · bàokǎo | 妹妹想报考北京的大学。 | 妹妹想＿北京的大学。 |
| hsk4_0017 | 报名 · bàomíng | 我想报名参加汉语比赛。 | 我想＿参加汉语比赛。 |
| hsk4_0422 | 考生 · kǎoshēng | 今年参加考试的考生很多。 | 今年参加考试的＿很多。 |

### Group 2 · 笔试　试题　分数

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk4_0037 | 笔试 · bǐshì | 通过笔试后还要参加面试。 | 通过＿后还要参加面试。 |
| hsk4_0667 | 试题 · shìtí | 今年的数学试题不太难。 | 今年的数学＿不太难。 |
| hsk4_0203 | 分数 · fēnshù | 她这次考试的分数很高。 | 她这次考试的＿很高。 |

**Checkpoint** · `rv_s76a_end` · Paper found.

## 76B · Three results

Separate midterm, final and scholarship feedback. Replay praise and criticism from the same teacher. Locate the award decision without making the player sit an exam.

### Group 1 · 期中　期末　奖学金　紧张

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk4_0590 | 期中 · qīzhōng | 下周我们有期中考试。 | 下周我们有＿考试。 |
| hsk4_0577 | 期末 · qīmò | 他正在准备期末考试。 | 他正在准备＿考试。 |
| hsk4_0336 | 奖学金 · jiǎngxuéjīn | 他因为成绩好获得了奖学金。 | 他因为成绩好获得了＿。 |
| hsk4_0398 | 紧张 · jǐnzhāng | 第一次上台演讲，我有点儿紧张。 | 第一次上台演讲，我有点儿＿。 |

### Group 2 · 压力　批评　表扬

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk4_0838 | 压力 · yālì | 最近工作很忙，他的压力有点儿大。 | 最近工作很忙，他的＿有点儿大。 |
| hsk4_0553 | 批评 · pīpíng | 他迟到了，被老师批评了。 | 他迟到了，被老师＿了。 |
| hsk4_0032 | 表扬 · biǎoyáng | 老师表扬了认真学习的学生。 | 老师＿了认真学习的学生。 |

**Checkpoint** · `rv_s76b_end` · Award assigned.

## 76C · Which attempt

Match passing and failing to their named actions. The test succeeded. The attempt to deliver its result failed. Write the award word on the correct certificate.

### Group 1 · 表现　成功　失败

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk4_0031 | 表现 · biǎoxiàn | 他今天在比赛中表现得很好。 | 他今天在比赛中＿得很好。 |
| hsk4_0077 | 成功 · chénggōng | 这次活动办得非常成功。 | 这次活动办得非常＿。 |
| hsk4_0650 | 失败 · shībài | 不要害怕失败，继续努力吧。 | 不要害怕＿，继续努力吧。 |

### Group 2 · 获得　取得　优秀

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk4_0310 | 获得 · huòdé | 她通过努力获得了比赛第一名。 | 她通过努力＿了比赛第一名。 |
| hsk4_0599 | 取得 · qǔdé | 他在这次比赛中取得了好成绩。 | 他在这次比赛中＿了好成绩。 |
| hsk4_0888 | 优秀 · yōuxiù | 她是一名非常优秀的外语老师。 | 她是一名非常＿的外语老师。 |

**Checkpoint** · `rv_s76c_end` · Delivery error proven.

## Closing scene

The graduate is now designing a sorting machine. Her interview is taking place in the next room.

## Handoff and tests

- **Claim** · In your own checkout create a free branch such as `hsk4/stage-76`. Run `node tools/handover/handover.mjs claim 76 "Your name"` before building. Respect a refusal. Follow [AGENTS.md](../AGENTS.md).
- **Scope** · Suggested module `src/stages/land4stage76.ts`, focused test `tests/integration/land4stage76.spec.ts`. Put `design/stage-76-plan.md` in the first three lines of the module. Use `rv_s76_` for local dialogue and `rv_s76a_`, `rv_s76b_`, `rv_s76c_` for literal step keys. Resolve any clashes against the current board.
- **Entry** · `rv_s75c_end` → `rv_s76a_intro`. Verify the live exit of Stage 75. Test on your branch, then use the handover tool’s turn and connect commands before wiring this transition on main. Preserve older saves.
- **Exit** · `rv_s76c_end` → rv_s77a_intro. Let the Stage 77 owner wire the next link. Keep Rest available.
- **Specific test** · Reverse success and failure on a fresh pair. Keep academic results distinct from postal status.
- **Regression** · Exercise all three checkpoints with Rest and reload. Check both languages, phone and desktop with checkSight, a guided retry and independent recall for all 20 IDs. Add the incoming path to the normal story test at integration. Run the current build, unit and browser checks and monitor Test game on main.

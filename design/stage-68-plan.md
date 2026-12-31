# Stage 68 · The press that works overtime

[Land 4](land-4-plan.md) · [Handover rules](land-4-plan.md#working-in-parallel) · [Vocabulary](land-4-words.csv) · [Previous](stage-67-plan.md) · [Next](stage-69-plan.md)

**Keep in view** · Printer and shift leader<br>**Load** · 20 new IDs in three chapters. Rest and resume at each boundary.

## Starting position

Both labels came from the same press. The factory has just started its night shift.

A tired printer feeds one sheet into the press. Out come two addresses, each with half a village name.

> **这件事由谁负责？**<br>
> Ai phụ trách việc này?<br>
> Who's responsible for this?

Use this exchange at the moment it makes sense. Show each group in action first. Use the table as a separate practice bank with the [shared scoring rules](land-4-plan.md#teaching-every-entry). Read and act, hear without text, then restore the gap later without choices. Give help on any unfamiliar surrounding words.

## 68A · Change of shift

Read the work rota. Hear which worker stayed late and give that worker the matching pay envelope. The wrong envelope prints a courteous correction.

### Group 1 · 厂　工厂　工人　干活儿

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk4_0068 | 厂 · chǎng | 叔叔在一家汽车厂工作。 | 叔叔在一家汽车＿工作。 |
| hsk4_0250 | 工厂 · gōngchǎng | 他爸爸在这家工厂工作十年了。 | 他爸爸在这家＿工作十年了。 |
| hsk4_0256 | 工人 · gōngrén | 工人们正在忙着修这条马路。 | ＿们正在忙着修这条马路。 |
| hsk4_0226 | 干活儿 · gànhuór | 爷爷虽然退休了，但还喜欢干活儿。 | 爷爷虽然退休了，但还喜欢＿。 |

### Group 2 · 打工　工资　加班

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk4_0118 | 打工 · dǎgōng | 他暑假在一家咖啡店打工。 | 他暑假在一家咖啡店＿。 |
| hsk4_0258 | 工资 · gōngzī | 公司每个月十号发工资。 | 公司每个月十号发＿。 |
| hsk4_0321 | 加班 · jiābān | 哥哥今天晚上要在公司加班。 | 哥哥今天晚上要在公司＿。 |

**Checkpoint** · `rv_s68a_end` · Shift verified.

## 68B · A fair inspection

Compare the pay record with the quality checklist. Pass only a sample that meets both printed standards. A smear on the test sheet rubs away for another attempt.

### Group 1 · 辛苦　收入　赚　经济

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk4_0823 | 辛苦 · xīnkǔ | 爸爸每天工作到很晚，非常辛苦。 | 爸爸每天工作到很晚，非常＿。 |
| hsk4_0679 | 收入 · shōurù | 换工作以后，他的收入提高了不少。 | 换工作以后，他的＿提高了不少。 |
| hsk4_0962 | 赚 · zhuàn | 他靠周末打工赚了一些生活费。 | 他靠周末打工＿了一些生活费。 |
| hsk4_0384 | 经济 · jīngjì | 这几年这里的经济发展很快。 | 这几年这里的＿发展很快。 |

### Group 2 · 质量　标准　合格

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk4_0947 | 质量 · zhìliàng | 这双鞋的质量非常好。 | 这双鞋的＿非常好。 |
| hsk4_0033 | 标准 · biāozhǔn | 她的普通话说得很标准。 | 她的普通话说得很＿。 |
| hsk4_0292 | 合格 · hégé | 这些产品经过检查，全部合格。 | 这些产品经过检查，全部＿。 |

**Checkpoint** · `rv_s68b_end` · Fault isolated.

## 68C · Who signs

Follow the handover from worker to responsible inspector. Match the missed detail to a specific step without blaming the worker. Stop the paper model at the doubled line.

### Group 1 · 严格　负责　负责人

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk4_0845 | 严格 · yángé | 王老师对学生的要求非常严格。 | 王老师对学生的要求非常＿。 |
| hsk4_0214 | 负责 · fùzé | 王老师负责管理图书馆。 | 王老师＿管理图书馆。 |
| hsk4_0215 | 负责人 · fùzérén | 你可以直接联系负责人。 | 你可以直接联系＿。 |

### Group 2 · 责任　细心　粗心

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk4_0919 | 责任 · zérèn | 照顾孩子是父母的责任。 | 照顾孩子是父母的＿。 |
| hsk4_0831 | 细心 · xìxīn | 她做事非常细心，很少出错。 | 她做事非常＿，很少出错。 |
| hsk4_0110 | 粗心 · cūxīn | 你做题太粗心了，又写错了一个字。 | 你做题太＿了，又写错了一个字。 |

**Checkpoint** · `rv_s68c_end` · Press paused.

## Closing scene

A maintenance note asks the next operator to repeat one line. Nobody knows which one.

## Handoff and tests

- **Claim** · In your own checkout create a free branch such as `hsk4/stage-68`. Run `node tools/handover/handover.mjs claim 68 "Your name"` before building. Respect a refusal. Follow [AGENTS.md](../AGENTS.md).
- **Scope** · Suggested module `src/stages/land4stage68.ts`, focused test `tests/integration/land4stage68.spec.ts`. Put `design/stage-68-plan.md` in the first three lines of the module. Use `rv_s68_` for local dialogue and `rv_s68a_`, `rv_s68b_`, `rv_s68c_` for literal step keys. Resolve any clashes against the current board.
- **Entry** · `rv_s67c_end` → `rv_s68a_intro`. Verify the live exit of Stage 67. Test on your branch, then use the handover tool’s turn and connect commands before wiring this transition on main. Preserve older saves.
- **Exit** · `rv_s68c_end` → rv_s69a_intro. Let the Stage 69 owner wire the next link. Keep Rest available.
- **Specific test** · Swap the inspectors' badges and test the spoken role again. Reject judging workers by appearance.
- **Regression** · Exercise all three checkpoints with Rest and reload. Check both languages, phone and desktop with checkSight, a guided retry and independent recall for all 20 IDs. Add the incoming path to the normal story test at integration. Run the current build, unit and browser checks and monitor Test game on main.

# Stage 137 · The missing measurement

[Land 5](land-5-plan.md) · [Build in parallel](land-5-plan.md#build-in-parallel) · [New words](land-5-words.csv) · [Review](land-5-review.csv) · [Previous](stage-136-plan.md) · [Next](stage-138-plan.md)

**Scene lead** · Rui &nbsp; **New entries** · 20 &nbsp; **Chapters** · 3

## Starting position

Rui invites the player to test one of the book's claims.

**Bring back [Stage 87 · A river of labels](stage-87-plan.md)**. Restore the relevant prop or speaker from the earlier scene. Use a brief demonstration if the learner needs it. Keep the earlier outcome intact.

> **没有数据和零不一样。**<br>
> Không có dữ liệu khác với số không.<br>
> Missing data and zero are different.

**Earlier vocabulary, HSK 1 → 4** · 多少 · duōshao (`hsk1_0046`) → 比 · bǐ (`hsk2_0009`) → 提高 · tígāo (`hsk3_0352`) → 下降 · xiàjiàng (`hsk4_0786`)

Use these four words for retrieval in the order shown. The [practice rules](land-5-plan.md#how-a-chapter-plays) apply to every new row. Play the scene first. Bring back the written line and recorded request on separate turns, then the gap without choices.

## 137A · Before the experiment

Choose the measurement to record before starting the model river. Keep the trial setting fixed across runs.

### Group 1 · 实验室　实验　试验　物理

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk5_1028 | 实验室 · shíyànshì | 老师正在实验室里指导学生做研究。 | 老师正在＿里指导学生做研究。 |
| hsk5_1026 | 实验 · shíyàn | 学生们正在认真地做化学实验。 | 学生们正在认真地做化学＿。 |
| hsk5_1027 | 试验 · shìyàn | 我们先用一个小例子试验这个新方法。 | 我们先用一个小例子＿这个新方法。 |
| hsk5_1201 | 物理 · wùlǐ | 我对物理实验很感兴趣。 | 我对＿实验很感兴趣。 |

### Group 2 · 科研　事先　测

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk5_0666 | 科研 · kēyán | 他在研究院从事科研工作。 | 他在研究院从事＿工作。 |
| hsk5_1024 | 事先 · shìxiān | 要是不来开会，请事先通知我一下。 | 要是不来开会，请＿通知我一下。 |
| hsk5_0092 | 测 · cè | 护士先帮孩子测了一下体温。 | 护士先帮孩子＿了一下体温。 |

**Checkpoint** · `l5s137a_end` · Keep the restored scene and the selected speaker.

## 137B · The observer speaks

Listen for the observer's report, distinguish immediate response from long-term change and compare the two charts.

### Group 1 · 测试　观察　反应　长期

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk5_0095 | 测试 · cèshì | 新软件在上线前必须经过测试。 | 新软件在上线前必须经过＿。 |
| hsk5_0423 | 观察 · guānchá | 做实验的时候一定要仔细观察变化。 | 做实验的时候一定要仔细＿变化。 |
| hsk5_0334 | 反应 · fǎnyìng | 你叫了他好几声，他都没有反应。 | 你叫了他好几声，他都没有＿。 |
| hsk5_0104 | 长期 · chángqī | 学习语言需要长期坚持。 | 学习语言需要＿坚持。 |

### Group 2 · 差距　分析　计算

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk5_0099 | 差距 · chājù | 两队之间的实力差距不大。 | 两队之间的实力＿不大。 |
| hsk5_0357 | 分析 · fēnxī | 我们需要仔细分析失败的原因。 | 我们需要仔细＿失败的原因。 |
| hsk5_0615 | 计算 · jìsuàn | 请你帮我计算一下总费用。 | 请你帮我＿一下总费用。 |

**Checkpoint** · `l5s137b_end` · Retain the comparison and both pieces of evidence.

## 137C · Put the zero back

Restore a deleted zero to a copy of the data. Show the difference between no observation and a measured zero.

### Group 1 · 数据　统计　平均

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk5_1060 | 数据 · shùjù | 我们正在整理今年的销售数据。 | 我们正在整理今年的销售＿。 |
| hsk5_1134 | 统计 · tǒngjì | 老师正在统计班里学生的人数。 | 老师正在＿班里学生的人数。 |
| hsk5_0833 | 平均 · píngjūn | 他每天平均看一个小时的书。 | 他每天＿看一个小时的书。 |

### Group 2 · 删　对比　可靠

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk5_0941 | 删 · shān | 我不小心把重要的短信删掉了。 | 我不小心把重要的短信＿掉了。 |
| hsk5_0297 | 对比 · duìbǐ | 老师让我们对比一下这两组数据。 | 老师让我们＿一下这两组数据。 |
| hsk5_0664 | 可靠 · kěkào | 这位同事办事非常可靠。 | 这位同事办事非常＿。 |

**Checkpoint** · `l5s137c_end` · Restore the closing image and any choice on return.

## Closing scene

The press has averaged two different units into one number.

## Handoff and tests

**Replay test** · Swap the missing value and the measured zero. The graph and the conclusion must follow the data.

- Use a separate checkout and a free branch such as `hsk5/stage-137`. Claim only this stage with `node tools/handover/handover.mjs claim 137 "Your name"`. Follow [AGENTS.md](../AGENTS.md) and stop if refused.
- Suggested files are `src/stages/land5stage137.ts`, `src/world/land5stage137.ts` and `tests/integration/land5stage137.spec.ts`. Put `design/stage-137-plan.md` in the module’s first three lines. Register local scenery through addScene. Prefix props `s137_`, lines `l5s137_` and steps `l5s137a_`, `l5s137b_`, `l5s137c_`. Check the live board for clashes.
- **Entry** · `l5s136c_end` → `l5s137a_intro`. Check the actual predecessor. Use turn and connect before wiring the transition. Test Continue, Rest and resume on the existing save.
- **Exit** · `l5s137c_end` → l5s138a_intro. Stage 138 owns the onward link.
- Verify all 20 new IDs, guided recovery, independent recall and all three checkpoints. Use checkSight for the scene leads on phone and desktop in both languages. Check the stage index, earlier saves, focused and story tests and the main workflow as specified in the [handover plan](land-5-plan.md#build-in-parallel).

# Stage 78 · The form with no second line

[Land 4](land-4-plan.md) · [Handover rules](land-4-plan.md#working-in-parallel) · [Vocabulary](land-4-words.csv) · [Previous](stage-77-plan.md) · [Next](stage-79-plan.md)

**Keep in view** · Rui and desk clerk<br>**Load** · 20 new IDs in three chapters. Rest and resume at each boundary.

## Starting position

Rui needs the village's original address application before she can change the sorter.

The old form allows a single name. The new form has two fields, but the copier prints the first one twice.

> **还需要交什么材料？**<br>
> Còn phải nộp giấy tờ gì nữa?<br>
> What else do I need to submit?

Use this exchange at the moment it makes sense. Show each group in action first. Use the table as a separate practice bank with the [shared scoring rules](land-4-plan.md#teaching-every-entry). Read and act, hear without text, then restore the gap later without choices. Give help on any unfamiliar surrounding words.

## 78A · Find the counter

Read the department signs and carry the fictional form to the right office. Hear which field the clerk asks for. No personal information is needed.

### Group 1 · 办公　部门　办理　办事

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk4_0011 | 办公 · bàngōng | 他在三楼办公。 | 他在三楼＿。 |
| hsk4_0057 | 部门 · bùmén | 这是我们部门的经理。 | 这是我们＿的经理。 |
| hsk4_0012 | 办理 · bànlǐ | 我要去银行办理一张卡。 | 我要去银行＿一张卡。 |
| hsk4_0013 | 办事 · bànshì | 他办事非常认真。 | 他＿非常认真。 |

### Group 2 · 表格　填写　文件

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk4_0029 | 表格 · biǎogé | 请填写一下这张表格。 | 请填写一下这张＿。 |
| hsk4_0724 | 填写 · tiánxiě | 请先填写这张表格。 | 请先＿这张表格。 |
| hsk4_0774 | 文件 · wénjiàn | 请把重要文件保存好。 | 请把重要＿保存好。 |

**Checkpoint** · `rv_s78a_end` · Form located.

## 78B · Original or copy

Follow a spoken request to print the application and copy supporting material. The wrong button produces a family of smaller and smaller forms.

### Group 1 · 资料　打印　打印机　复印

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk4_0976 | 资料 · zīliào | 我把学习资料发到你邮箱了。 | 我把学习＿发到你邮箱了。 |
| hsk4_0138 | 打印 · dǎyìn | 麻烦你帮我打印这两份文件。 | 麻烦你帮我＿这两份文件。 |
| hsk4_0140 | 打印机 · dǎyìnjī | 办公室的打印机好像坏了。 | 办公室的＿好像坏了。 |
| hsk4_0212 | 复印 · fùyìn | 请帮我复印两份文件。 | 请帮我＿两份文件。 |

### Group 2 · 材料　申请　条件

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk4_0061 | 材料 · cáiliào | 我已经找到学习材料了。 | 我已经找到学习＿了。 |
| hsk4_0646 | 申请 · shēnqǐng | 他正在网上申请新的工作。 | 他正在网上＿新的工作。 |
| hsk4_0725 | 条件 · tiáojiàn | 这里的生活条件很不错。 | 这里的生活＿很不错。 |

**Checkpoint** · `rv_s78b_end` · Original preserved.

## 78C · Meet the conditions

Check the stated requirements, submit the certificate and choose a polite interruption when the second field vanishes. Reveal the carbon sheet underneath.

### Group 1 · 符合　证明　正式

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk4_0208 | 符合 · fúhé | 他的条件完全符合要求。 | 他的条件完全＿要求。 |
| hsk4_0931 | 证明 · zhèngmíng | 事实证明你的想法是对的。 | 事实＿你的想法是对的。 |
| hsk4_0933 | 正式 · zhèngshì | 会议将在九点正式开始。 | 会议将在九点＿开始。 |

### Group 2 · 交　抱歉　打扰

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk4_0343 | 交 · jiāo | 请把作业交到老师的办公室。 | 请把作业＿到老师的办公室。 |
| hsk4_0018 | 抱歉 · bàoqiàn | 很抱歉，我来晚了。 | 很＿，我来晚了。 |
| hsk4_0135 | 打扰 · dǎrǎo | 不好意思，打扰您一下。 | 不好意思，＿您一下。 |

**Checkpoint** · `rv_s78c_end` · Second line recovered.

## Closing scene

The carbon sheet points to a magazine article by the village's last postmaster.

## Handoff and tests

- **Claim** · In your own checkout create a free branch such as `hsk4/stage-78`. Run `node tools/handover/handover.mjs claim 78 "Your name"` before building. Respect a refusal. Follow [AGENTS.md](../AGENTS.md).
- **Scope** · Suggested module `src/stages/land4stage78.ts`, focused test `tests/integration/land4stage78.spec.ts`. Put `design/stage-78-plan.md` in the first three lines of the module. Use `rv_s78_` for local dialogue and `rv_s78a_`, `rv_s78b_`, `rv_s78c_` for literal step keys. Resolve any clashes against the current board.
- **Entry** · `rv_s77c_end` → `rv_s78a_intro`. Verify the live exit of Stage 77. Test on your branch, then use the handover tool’s turn and connect commands before wiring this transition on main. Preserve older saves.
- **Exit** · `rv_s78c_end` → rv_s79a_intro. Let the Stage 79 owner wire the next link. Keep Rest available.
- **Specific test** · Test a missing attachment and a correct submission. Do not require an invented document.
- **Regression** · Exercise all three checkpoints with Rest and reload. Check both languages, phone and desktop with checkSight, a guided retry and independent recall for all 20 IDs. Add the incoming path to the normal story test at integration. Run the current build, unit and browser checks and monitor Test game on main.

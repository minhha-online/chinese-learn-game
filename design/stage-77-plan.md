# Stage 77 · An interview with a machine

[Land 4](land-4-plan.md) · [Handover rules](land-4-plan.md#working-in-parallel) · [Vocabulary](land-4-words.csv) · [Previous](stage-76-plan.md) · [Next](stage-78-plan.md)

**Keep in view** · Graduate Rui and professor<br>**Load** · 20 new IDs in three chapters. Rest and resume at each boundary.

## Starting position

The graduate is now designing a sorting machine. Her interview is taking place in the next room.

The graduate, Rui, puts the sorting machine in the applicant's chair. It immediately tries to hire the professor.

> **你将来想当什么？**<br>
> Sau này bạn muốn làm nghề gì?<br>
> What would you like to be?

Use this exchange at the moment it makes sense. Show each group in action first. Use the table as a separate practice bank with the [shared scoring rules](land-4-plan.md#teaching-every-entry). Read and act, hear without text, then restore the gap later without choices. Give help on any unfamiliar surrounding words.

## 77A · The right chair

Read the academic introductions and hand each guest the correct name card. Swap the seats and listen again. A degree card alone cannot decide the job.

### Group 1 · 毕业　毕业生　本科　硕士

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk4_0038 | 毕业 · bìyè | 我姐姐明年大学毕业。 | 我姐姐明年大学＿。 |
| hsk4_0039 | 毕业生 · bìyèshēng | 今年有很多大学毕业生找工作。 | 今年有很多大学＿找工作。 |
| hsk4_0025 | 本科 · běnkē | 他去年本科毕业了。 | 他去年＿毕业了。 |
| hsk4_0697 | 硕士 · shuòshì | 她去年拿到了计算机硕士学位。 | 她去年拿到了计算机＿学位。 |

### Group 2 · 博士　研究生　教授

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk4_0042 | 博士 · bóshì | 我哥哥正在读博士。 | 我哥哥正在读＿。 |
| hsk4_0850 | 研究生 · yánjiūshēng | 他大学毕业后考上了研究生。 | 他大学毕业后考上了＿。 |
| hsk4_0350 | 教授 · jiàoshòu | 王教授下周会来做一场讲座。 | 王＿下周会来做一场讲座。 |

**Checkpoint** · `rv_s77a_end` · Panel seated.

## 77B · A useful mistake

Match each job notice to the skill requested. Ask the machine to sort two labels for the same village. It proudly sends one to the sea.

### Group 1 · 研究　专业　职业　招聘

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk4_0849 | 研究 · yánjiū | 他们正在研究这个问题的原因。 | 他们正在＿这个问题的原因。 |
| hsk4_0968 | 专业 · zhuānyè | 你上大学时学什么专业？ | 你上大学时学什么＿？ |
| hsk4_0952 | 职业 · zhíyè | 医生是我喜欢的职业。 | 医生是我喜欢的＿。 |
| hsk4_0922 | 招聘 · zhāopìn | 这家公司正在招聘新员工。 | 这家公司正在＿新员工。 |

### Group 2 · 应聘　面试　能力

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk4_0868 | 应聘 · yìngpìn | 她准备明天去那家公司应聘。 | 她准备明天去那家公司＿。 |
| hsk4_0507 | 面试 · miànshì | 她明天要去公司参加面试。 | 她明天要去公司参加＿。 |
| hsk4_0531 | 能力 · nénglì | 他的工作能力很强。 | 他的工作＿很强。 |

**Checkpoint** · `rv_s77b_end` · Fault demonstrated.

## 77C · Experience or ambition

Place Rui's past work on one side and her dream for the machine on the other. Compare what she experienced with the expertise she gained.

### Group 1 · 经验　经历　当

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk4_0391 | 经验 · jīngyàn | 她有五年的翻译工作经验。 | 她有五年的翻译工作＿。 |
| hsk4_0386 | 经历 · jīnglì | 那次旅行是一段难忘的经历。 | 那次旅行是一段难忘的＿。 |
| hsk4_0124 | 当 · dāng | 我长大以后想当一名医生。 | 我长大以后想＿一名医生。 |

### Group 2 · 理想　梦想　将来

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk4_0483 | 理想 · lǐxiǎng | 我的理想是当一名医生。 | 我的＿是当一名医生。 |
| hsk4_0504 | 梦想 · mèngxiǎng | 我的梦想是成为一名医生。 | 我的＿是成为一名医生。 |
| hsk4_0333 | 将来 · jiānglái | 你将来想做什么工作？ | 你＿想做什么工作？ |

**Checkpoint** · `rv_s77c_end` · Rui recruited.

## Closing scene

Rui needs the village's original address application before she can change the sorter.

## Handoff and tests

- **Claim** · In your own checkout create a free branch such as `hsk4/stage-77`. Run `node tools/handover/handover.mjs claim 77 "Your name"` before building. Respect a refusal. Follow [AGENTS.md](../AGENTS.md).
- **Scope** · Suggested module `src/stages/land4stage77.ts`, focused test `tests/integration/land4stage77.spec.ts`. Put `design/stage-77-plan.md` in the first three lines of the module. Use `rv_s77_` for local dialogue and `rv_s77a_`, `rv_s77b_`, `rv_s77c_` for literal step keys. Resolve any clashes against the current board.
- **Entry** · `rv_s76c_end` → `rv_s77a_intro`. Verify the live exit of Stage 76. Test on your branch, then use the handover tool’s turn and connect commands before wiring this transition on main. Preserve older saves.
- **Exit** · `rv_s77c_end` → rv_s78a_intro. Let the Stage 78 owner wire the next link. Keep Rest available.
- **Specific test** · Let the player choose any future job. Score only matching statements to past and future.
- **Regression** · Exercise all three checkpoints with Rest and reload. Check both languages, phone and desktop with checkSight, a guided retry and independent recall for all 20 IDs. Add the incoming path to the normal story test at integration. Run the current build, unit and browser checks and monitor Test game on main.

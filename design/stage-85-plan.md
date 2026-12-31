# Stage 85 · A relay with no runners

[Land 4](land-4-plan.md) · [Handover rules](land-4-plan.md#working-in-parallel) · [Vocabulary](land-4-words.csv) · [Previous](stage-84-plan.md) · [Next](stage-86-plan.md)

**Keep in view** · Coach and relay operator<br>**Load** · 20 new IDs in three chapters. Rest and resume at each boundary.

## Starting position

Her missing reports all came from the exercise hall where the old radio relay still works.

The relay works while a paper athlete moves. He is exhausted because nobody told him when to stop.

> **他偶尔来这里锻炼。**<br>
> Thỉnh thoảng anh ấy đến đây tập luyện.<br>
> He sometimes exercises here.

Use this exchange at the moment it makes sense. Show each group in action first. Use the table as a separate practice bank with the [shared scoring rules](land-4-plan.md#teaching-every-entry). Read and act, hear without text, then restore the gap later without choices. Give help on any unfamiliar surrounding words.

## 85A · Rest is a command

Hear which puppet feels tired and which is relaxed. Move the named figure to the resting bench. A mistaken command gives Pigsy a fan instead.

### Group 1 · 健身　健身房　汗　力气

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk4_0340 | 健身 · jiànshēn | 他下班后经常去公园健身。 | 他下班后经常去公园＿。 |
| hsk4_0341 | 健身房 · jiànshēnfáng | 我家楼下新开了一家健身房。 | 我家楼下新开了一家＿。 |
| hsk4_0284 | 汗 · hàn | 跑完步后，他满头都是汗。 | 跑完步后，他满头都是＿。 |
| hsk4_0476 | 力气 · lìqi | 这个箱子太重了，我没力气搬。 | 这个箱子太重了，我没＿搬。 |

### Group 2 · 强　轻松　放松

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk4_0565 | 强 · qiáng | 他的学习能力很强。 | 他的学习能力很＿。 |
| hsk4_0582 | 轻松 · qīngsōng | 考完试以后，我觉得很轻松。 | 考完试以后，我觉得很＿。 |
| hsk4_0193 | 放松 · fàngsōng | 忙了一天，回家听听音乐放松一下吧。 | 忙了一天，回家听听音乐＿一下吧。 |

**Checkpoint** · `rv_s85a_end` · Operator relieved.

## 85B · The steady hand

Read the sequence for lifting the puppet's head, raising the flag and pressing a pad. Demonstrate how a patient routine differs from one great effort.

### Group 1 · 功夫　抬头　举　压

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk4_0251 | 功夫 · gōngfu | 她为了学中文下了不少功夫。 | 她为了学中文下了不少＿。 |
| hsk4_0714 | 抬头 · táitóu | 他抬头看了看天空。 | 他＿看了看天空。 |
| hsk4_0409 | 举 · jǔ | 有问题的同学请先举手。 | 有问题的同学请先＿手。 |
| hsk4_0836 | 压 · yā | 别把重东西压在书上。 | 别把重东西＿在书上。 |

### Group 2 · 感　养成　加强

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk4_0221 | 感 · gǎn | 爸爸在家让我觉得很有安全感。 | 爸爸在家让我觉得很有安全＿。 |
| hsk4_0844 | 养成 · yǎngchéng | 我们要养成早睡早起的好习惯。 | 我们要＿早睡早起的好习惯。 |
| hsk4_0356 | 加强 · jiāqiáng | 两个公司决定加强合作。 | 两个公司决定＿合作。 |

**Checkpoint** · `rv_s85b_end` · Signal steady.

## 85C · How often

Match the coach's diary to occasional and habitual interruptions. Weigh the stated advantage and drawback of leaving the machine running. Find the day no signal returned.

### Group 1 · 好处　坏处　懒

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk4_0289 | 好处 · hǎochù | 早睡早起对身体有很多好处。 | 早睡早起对身体有很多＿。 |
| hsk4_0297 | 坏处 · huàichù | 每天熬夜对身体健康有很多坏处。 | 每天熬夜对身体健康有很多＿。 |
| hsk4_0451 | 懒 · lǎn | 小猫很懒，整天都在睡觉。 | 小猫很＿，整天都在睡觉。 |

### Group 2 · 老是　偶尔　往往

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk4_0457 | 老是 · lǎoshì | 他最近很忙，老是忘记回消息。 | 他最近很忙，＿忘记回消息。 |
| hsk4_0539 | 偶尔 · ǒu'ěr | 我平时很忙，偶尔去爬山。 | 我平时很忙，＿去爬山。 |
| hsk4_0761 | 往往 · wǎngwǎng | 周末这里往往很多人。 | 周末这里＿很多人。 |

**Checkpoint** · `rv_s85c_end` · Gap dated.

## Closing scene

A branch grew across the relay line on that day. The operator sends a drawing of the forest path.

## Handoff and tests

- **Claim** · In your own checkout create a free branch such as `hsk4/stage-85`. Run `node tools/handover/handover.mjs claim 85 "Your name"` before building. Respect a refusal. Follow [AGENTS.md](../AGENTS.md).
- **Scope** · Suggested module `src/stages/land4stage85.ts`, focused test `tests/integration/land4stage85.spec.ts`. Put `design/stage-85-plan.md` in the first three lines of the module. Use `rv_s85_` for local dialogue and `rv_s85a_`, `rv_s85b_`, `rv_s85c_` for literal step keys. Resolve any clashes against the current board.
- **Entry** · `rv_s84c_end` → `rv_s85a_intro`. Verify the live exit of Stage 84. Test on your branch, then use the handover tool’s turn and connect commands before wiring this transition on main. Preserve older saves.
- **Exit** · `rv_s85c_end` → rv_s86a_intro. Let the Stage 86 owner wire the next link. Keep Rest available.
- **Specific test** · Avoid inferring a pattern from one day. The exercise is entirely on the puppet.
- **Regression** · Exercise all three checkpoints with Rest and reload. Check both languages, phone and desktop with checkSight, a guided retry and independent recall for all 20 IDs. Add the incoming path to the normal story test at integration. Run the current build, unit and browser checks and monitor Test game on main.

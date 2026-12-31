# Stage 103 · A letter addressed to you

[Land 4](land-4-plan.md) · [Handover rules](land-4-plan.md#working-in-parallel) · [Vocabulary](land-4-words.csv) · [Previous](stage-102-plan.md)

**Keep in view** · Xiaoman, An and the Word-Eater<br>**Load** · 17 new IDs in three chapters. Rest and resume at each boundary.

## Starting position

Every answered lantern casts a fish on the water. A line of fish leads back to the well. The final unconfirmed slip is addressed to the player.

The original wet print lies beside the well. Xiaoman sets her boot next to it. The little fish on the sole fits the empty crescent exactly.

> **我听见你了。你听见我了吗？**<br>
> Mình nghe thấy bạn rồi. Bạn có nghe thấy mình không?<br>
> I can hear you. Can you hear me?

Use this exchange at the moment it makes sense. Show each group in action first. Use the table as a separate practice bank with the [shared scoring rules](land-4-plan.md#teaching-every-entry). Read and act, hear without text, then restore the gap later without choices. Give help on any unfamiliar surrounding words.

## 103A · The promise

Arrange what the route used to do, what it became and what Xiaoman now promises. Hear 从来没有 and 从此 in context. A mistaken timeline makes the footprint walk backwards.

### Group 1 · 最终　永远　本来　成为

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk4_0985 | 最终 · zuìzhōng | 经过讨论，我们最终同意了这个计划。 | 经过讨论，我们＿同意了这个计划。 |
| hsk4_0877 | 永远 · yǒngyuǎn | 我会永远记得这段美好的日子。 | 我会＿记得这段美好的日子。 |
| hsk4_0026 | 本来 · běnlái | 我本来想去，可是突然下雨了。 | 我＿想去，可是突然下雨了。 |
| hsk4_0080 | 成为 · chéngwéi | 她长大后想成为一名医生。 | 她长大后想＿一名医生。 |

### Group 2 · 从此　从来　答应

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk4_0102 | 从此 · cóngcǐ | 从此以后，他每天早上都去跑步。 | ＿以后，他每天早上都去跑步。 |
| hsk4_0103 | 从来 · cónglái | 我从来没有去过北京。 | 我＿没有去过北京。 |
| hsk4_0139 | 答应 · dāying | 他已经答应明天帮我搬家了。 | 他已经＿明天帮我搬家了。 |

**Checkpoint** · `rv_s103a_end` · Owner of the print confirmed.

## 103B · The last receipt

Choose a real reply, request another visit or leave the slip pending. The courier reads back the chosen meaning. For the first time the player can hear the difference between a voice and an echo.

### Group 1 · 今后　顺利　随便　一切

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk4_0394 | 今后 · jīnhòu | 我今后一定会更加努力学习。 | 我＿一定会更加努力学习。 |
| hsk4_0692 | 顺利 · shùnlì | 祝你一路平安，工作顺利！ | 祝你一路平安，工作＿！ |
| hsk4_0705 | 随便 · suíbiàn | 大家随便坐，别客气。 | 大家＿坐，别客气。 |
| hsk4_0871 | 一切 · yíqiè | 别担心，这里的一切都很顺利。 | 别担心，这里的＿都很顺利。 |

### Group 2 · 真正　之　值得

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk4_0934 | 真正 · zhēnzhèng | 她是我真正的朋友。 | 她是我＿的朋友。 |
| hsk4_0937 | 之 · zhī | 这是我最喜欢的电影之一。 | 这是我最喜欢的电影＿一。 |
| hsk4_0940 | 值得 · zhídé | 这部电影很值得一看。 | 这部电影很＿一看。 |

**Checkpoint** · `rv_s103b_end` · Player's choice saved.

## 103C · As a neighbour

Restore the last three words in the courier's report. Compare what the office recorded with what the villagers valued. Write a final line as a neighbour and let the Word-Eater carry it without eating it.

### Group 1 · 重视　总结　作为

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk4_0959 | 重视 · zhòngshì | 学校非常重视学生的安全。 | 学校非常＿学生的安全。 |
| hsk4_0982 | 总结 · zǒngjié | 学期结束时老师会总结重点。 | 学期结束时老师会＿重点。 |
| hsk4_0992 | 作为 · zuòwéi | 作为朋友，我应该帮助你。 | ＿朋友，我应该帮助你。 |

**Checkpoint** · `rv_s103c_end` · Rain map returned.

## Closing scene

The first drop lands on the village name. Rain reaches both banks because every home has a route, even those still waiting to reply. Xiaoman leaves her boots to dry. In the morning a small paper boat is moored inside one of them.

## Handoff and tests

- **Claim** · In your own checkout create a free branch such as `hsk4/stage-103`. Run `node tools/handover/handover.mjs claim 103 "Your name"` before building. Respect a refusal. Follow [AGENTS.md](../AGENTS.md).
- **Scope** · Suggested module `src/stages/land4stage103.ts`, focused test `tests/integration/land4stage103.spec.ts`. Put `design/stage-103-plan.md` in the first three lines of the module. Use `rv_s103_` for local dialogue and `rv_s103a_`, `rv_s103b_`, `rv_s103c_` for literal step keys. Resolve any clashes against the current board.
- **Entry** · `rv_s102c_end` → `rv_s103a_intro`. Verify the live exit of Stage 102. Test on your branch, then use the handover tool’s turn and connect commands before wiring this transition on main. Preserve older saves.
- **Exit** · `rv_s103c_end` → village and review. Keep the boat for a future story. Do not bind a future stage.
- **Specific test** · All three reply choices reach the ending with their true status intact. Check village return, the last missing vocabulary ID and no duplicate rain scene on reload.
- **Regression** · Exercise all three checkpoints with Rest and reload. Check both languages, phone and desktop with checkSight, a guided retry and independent recall for all 17 IDs. Add the incoming path to the normal story test at integration. Run the current build, unit and browser checks and monitor Test game on main.

# Stage 91 · Three tables and one task

[Land 4](land-4-plan.md) · [Handover rules](land-4-plan.md#working-in-parallel) · [Vocabulary](land-4-words.csv) · [Previous](stage-90-plan.md) · [Next](stage-92-plan.md)

**Keep in view** · Rui and the meeting chair<br>**Load** · 20 new IDs in three chapters. Rest and resume at each boundary.

## Starting position

The original rule made replies free. The council wants a practical way for people without radios to answer as well.

Three groups have designed three different meetings. Nobody has drawn a route for a reply.

> **咱们先商量一下吧。**<br>
> Mình cùng bàn trước nhé.<br>
> Let's talk it over first.

Use this exchange at the moment it makes sense. Show each group in action first. Use the table as a separate practice bank with the [shared scoring rules](land-4-plan.md#teaching-every-entry). Read and act, hear without text, then restore the gap later without choices. Give help on any unfamiliar surrounding words.

## 91A · Sort the jobs

Read the assignments and put the goal at the far end of each table. Give a task to its named group. A reversed assignment sends the whole table round on wheels.

### Group 1 · 小组　组　任务　安排

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk4_0810 | 小组 · xiǎozǔ | 老师把我们分成了四个学习小组。 | 老师把我们分成了四个学习＿。 |
| hsk4_0983 | 组 · zǔ | 我们班分成四个组讨论。 | 我们班分成四个＿讨论。 |
| hsk4_0614 | 任务 · rènwu | 我们已经按时完成了今天的任务。 | 我们已经按时完成了今天的＿。 |
| hsk4_0006 | 安排 · ānpái | 明天的活动已经安排好了。 | 明天的活动已经＿好了。 |

### Group 2 · 计划　目标　目的

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk4_0377 | 计划 · jìhuà | 你暑假有什么旅行计划？ | 你暑假有什么旅行＿？ |
| hsk4_0512 | 目标 · mùbiāo | 他终于实现了自己的目标。 | 他终于实现了自己的＿。 |
| hsk4_0513 | 目的 · mùdì | 你学中文的目的是什么？ | 你学中文的＿是什么？ |

**Checkpoint** · `rv_s91a_end` · Work assigned.

## 91B · Mention or propose

Listen to the chair mention an old idea and propose a new one. Move only the proposal to the planning board. Replay with the order reversed.

### Group 1 · 提出　建议　商量　讨论

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk4_0726 | 提出 · tíchū | 他在会上提出了好意见。 | 他在会上＿了好意见。 |
| hsk4_0342 | 建议 · jiànyì | 谢谢你给我提出的建议。 | 谢谢你给我提出的＿。 |
| hsk4_0627 | 商量 · shāngliang | 这件事我需要和家人商量一下。 | 这件事我需要和家人＿一下。 |
| hsk4_0720 | 讨论 · tǎolùn | 大家正在讨论下周的计划。 | 大家正在＿下周的计划。 |

### Group 2 · 谈　提到　提

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk4_0716 | 谈 · tán | 经理想和你谈一下工作。 | 经理想和你＿一下工作。 |
| hsk4_0738 | 提到 · tídào | 老师刚才提到了那本书。 | 老师刚才＿了那本书。 |
| hsk4_0723 | 提 · tí | 她手里提着一个大包。 | 她手里＿着一个大包。 |

**Checkpoint** · `rv_s91b_end` · Proposal identified.

## 91C · Build a shared plan

Compare the opinions and locate the one action on which all speakers agree. The three tables join into a paper street. Place the first collection box.

### Group 1 · 意见　想法　考虑

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk4_0863 | 意见 · yìjiàn | 如果你有什么意见，可以直接提出来。 | 如果你有什么＿，可以直接提出来。 |
| hsk4_0793 | 想法 · xiǎngfǎ | 我觉得你的想法很好。 | 我觉得你的＿很好。 |
| hsk4_0421 | 考虑 · kǎolǜ | 我需要时间再考虑一下。 | 我需要时间再＿一下。 |

### Group 2 · 主意　积极　共同

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk4_0974 | 主意 · zhǔyi | 去爬山真是个好主意！ | 去爬山真是个好＿！ |
| hsk4_0378 | 积极 · jījí | 他每天都积极参加体育锻炼。 | 他每天都＿参加体育锻炼。 |
| hsk4_0257 | 共同 · gòngtóng | 经过大家的共同努力，我们成功了。 | 经过大家的＿努力，我们成功了。 |

**Checkpoint** · `rv_s91c_end` · Route proposed.

## Closing scene

The only place everyone already visits is the community dining hall. The cooks offer to carry the reply slips.

## Handoff and tests

- **Claim** · In your own checkout create a free branch such as `hsk4/stage-91`. Run `node tools/handover/handover.mjs claim 91 "Your name"` before building. Respect a refusal. Follow [AGENTS.md](../AGENTS.md).
- **Scope** · Suggested module `src/stages/land4stage91.ts`, focused test `tests/integration/land4stage91.spec.ts`. Put `design/stage-91-plan.md` in the first three lines of the module. Use `rv_s91_` for local dialogue and `rv_s91a_`, `rv_s91b_`, `rv_s91c_` for literal step keys. Resolve any clashes against the current board.
- **Entry** · `rv_s90c_end` → `rv_s91a_intro`. Verify the live exit of Stage 90. Test on your branch, then use the handover tool’s turn and connect commands before wiring this transition on main. Preserve older saves.
- **Exit** · `rv_s91c_end` → rv_s92a_intro. Let the Stage 92 owner wire the next link. Keep Rest available.
- **Specific test** · A suggestion is not a decision. Make the shared action change on replay.
- **Regression** · Exercise all three checkpoints with Rest and reload. Check both languages, phone and desktop with checkSight, a guided retry and independent recall for all 20 IDs. Add the incoming path to the normal story test at integration. Run the current build, unit and browser checks and monitor Test game on main.

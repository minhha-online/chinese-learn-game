# Stage 98 · The extra copy

[Land 4](land-4-plan.md) · [Handover rules](land-4-plan.md#working-in-parallel) · [Vocabulary](land-4-words.csv) · [Previous](stage-97-plan.md) · [Next](stage-99-plan.md)

**Keep in view** · Dispatch clerk and two field workers<br>**Load** · 20 new IDs in three chapters. Rest and resume at each boundary.

## Starting position

With silence marked unknown, a hidden stack of pending addresses appears. Rui needs a plan for visiting them.

The dispatch office prints one plan for each bank and an extra copy for a village that no longer appears on the map.

> **你能顺便把这份材料送过去吗？**<br>
> Bạn tiện đường mang tài liệu này qua đó được không?<br>
> Could you drop off these papers on your way?

Use this exchange at the moment it makes sense. Show each group in action first. Use the table as a separate practice bank with the [shared scoring rules](land-4-plan.md#teaching-every-entry). Read and act, hear without text, then restore the gap later without choices. Give help on any unfamiliar surrounding words.

## 98A · Which copy

Read the current notice and its supplement. Count copies and tasks independently. A wrong count puts two couriers on the same bicycle.

### Group 1 · 此　此次　此外　另外

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk4_0098 | 此 · cǐ | 此事很重要，请大家注意。 | ＿事很重要，请大家注意。 |
| hsk4_0099 | 此次 · cǐ cì | 我们都很期待此次旅行。 | 我们都很期待＿旅行。 |
| hsk4_0100 | 此外 · cǐwài | 这里环境很好，此外，交通也很方便。 | 这里环境很好，＿，交通也很方便。 |
| hsk4_0475 | 另外 · lìngwài | 我买了一件外套，另外还买了一条裤子。 | 我买了一件外套，＿还买了一条裤子。 |

### Group 2 · 另　份　项

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk4_0470 | 另 · lìng | 这件事我们明天另找时间谈。 | 这件事我们明天＿找时间谈。 |
| hsk4_0200 | 份 · fèn | 我想点一份牛肉面和一杯茶。 | 我想点一＿牛肉面和一杯茶。 |
| hsk4_0789 | 项 · xiàng | 我们完成了一项重要任务。 | 我们完成了一＿重要任务。 |

**Checkpoint** · `rv_s98a_end` · Packets assigned.

## 98B · Could it work

Listen to the existing resources and compare possibility with a proven result. Rebuild 性 in 可能性. Only a tested route earns the working stamp.

### Group 1 · 现有　关键　复杂　性

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk4_0803 | 现有 · xiànyǒu | 我们要充分利用现有资源。 | 我们要充分利用＿资源。 |
| hsk4_0268 | 关键 · guānjiàn | 平时多练习是学好中文的关键。 | 平时多练习是学好中文的＿。 |
| hsk4_0213 | 复杂 · fùzá | 这个问题比我想的复杂。 | 这个问题比我想的＿。 |
| hsk4_0815 | 性 · xìng | 这件事成功的可能性很大。 | 这件事成功的可能＿很大。 |

### Group 2 · 能否　能够　有效

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk4_0529 | 能否 · néngfǒu | 请问您明天能否来开会？ | 请问您明天＿来开会？ |
| hsk4_0530 | 能够 · nénggòu | 希望我能够通过这次考试。 | 希望我＿通过这次考试。 |
| hsk4_0887 | 有效 · yǒuxiào | 这是目前最有效的解决办法。 | 这是目前最＿的解决办法。 |

**Checkpoint** · `rv_s98b_end` · Feasibility marked.

## 98C · On the way

Study the written itinerary and distinguish a dedicated trip from an errand along the way. Add the extra address only to the route that passes it.

### Group 1 · 详细　便于　方面

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk4_0797 | 详细 · xiángxì | 他详细说明了比赛规则。 | 他＿说明了比赛规则。 |
| hsk4_0027 | 便于 · biànyú | 放在这里便于大家使用。 | 放在这里＿大家使用。 |
| hsk4_0190 | 方面 · fāngmiàn | 她在学习中文方面进步很快。 | 她在学习中文＿进步很快。 |

### Group 2 · 出差　专门　顺便

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk4_0090 | 出差 · chūchāi | 爸爸下周要去上海出差。 | 爸爸下周要去上海＿。 |
| hsk4_0967 | 专门 · zhuānmén | 她专门买了一束花送给我。 | 她＿买了一束花送给我。 |
| hsk4_0691 | 顺便 · shùnbiàn | 你去超市的时候，顺便买瓶牛奶吧。 | 你去超市的时候，＿买瓶牛奶吧。 |

**Checkpoint** · `rv_s98c_end` · Trial route selected.

## Closing scene

Two routes reach the same door. One is faster in daylight. The other is the only route the residents can use after dark.

## Handoff and tests

- **Claim** · In your own checkout create a free branch such as `hsk4/stage-98`. Run `node tools/handover/handover.mjs claim 98 "Your name"` before building. Respect a refusal. Follow [AGENTS.md](../AGENTS.md).
- **Scope** · Suggested module `src/stages/land4stage98.ts`, focused test `tests/integration/land4stage98.spec.ts`. Put `design/stage-98-plan.md` in the first three lines of the module. Use `rv_s98_` for local dialogue and `rv_s98a_`, `rv_s98b_`, `rv_s98c_` for literal step keys. Resolve any clashes against the current board.
- **Entry** · `rv_s97c_end` → `rv_s98a_intro`. Verify the live exit of Stage 97. Test on your branch, then use the handover tool’s turn and connect commands before wiring this transition on main. Preserve older saves.
- **Exit** · `rv_s98c_end` → rv_s99a_intro. Let the Stage 99 owner wire the next link. Keep Rest available.
- **Specific test** · Swap travel constraints and keep the feasibility verdict independent of the team's preference.
- **Regression** · Exercise all three checkpoints with Rest and reload. Check both languages, phone and desktop with checkSight, a guided retry and independent recall for all 20 IDs. Add the incoming path to the normal story test at integration. Run the current build, unit and browser checks and monitor Test game on main.

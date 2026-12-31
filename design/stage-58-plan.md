# Stage 58 · The circular detour

[Land 4](land-4-plan.md) · [Handover rules](land-4-plan.md#working-in-parallel) · [Vocabulary](land-4-words.csv) · [Previous](stage-57-plan.md) · [Next](stage-59-plan.md)

**Keep in view** · Traffic officer and driver<br>**Load** · 20 new IDs in three chapters. Rest and resume at each boundary.

## Starting position

The bus arrives at a junction where the road signs all point at one another.

The driver has passed the same teapot stall six times. Each lap earns a free cup.

> **过了桥再转弯。**<br>
> Qua cầu rồi hãy rẽ.<br>
> Turn after crossing the bridge.

Use this exchange at the moment it makes sense. Show each group in action first. Use the table as a separate practice bank with the [shared scoring rules](land-4-plan.md#teaching-every-entry). Read and act, hear without text, then restore the gap later without choices. Give help on any unfamiliar surrounding words.

## 58A · Untie the junction

Listen to the officer's route through the jam. Replace the highway label on the correct road. A wrong turn adds a seventh cup.

### Group 1 · 道路　公路　高速　交通

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk4_0132 | 道路 · dàolù | 晚上开车要注意道路安全。 | 晚上开车要注意＿安全。 |
| hsk4_0255 | 公路 · gōnglù | 这条新修的公路又宽又平。 | 这条新修的＿又宽又平。 |
| hsk4_0237 | 高速 · gāosù | 我们开车走高速公路去上海。 | 我们开车走＿公路去上海。 |
| hsk4_0351 | 交通 · jiāotōng | 早上上班时间交通很堵。 | 早上上班时间＿很堵。 |

### Group 2 · 堵车　十字路口　交警

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk4_0168 | 堵车 · dǔchē | 早上上班路上堵车，我差点儿迟到了。 | 早上上班路上＿，我差点儿迟到了。 |
| hsk4_0673 | 十字路口 · shízìlùkǒu | 在前面的十字路口向右转。 | 在前面的＿向右转。 |
| hsk4_0345 | 交警 · jiāojǐng | 路口有交警在指挥交通。 | 路口有＿在指挥交通。 |

**Checkpoint** · `rv_s58a_end` · Junction clear.

## 58B · A place to stop

Compare the recorded speed and the sign ahead. Park the paper scooter inside the named lot before moving the scenery.

### Group 1 · 电动车　车速　速度　前方

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk4_0150 | 电动车 · diàndòngchē | 他每天骑电动车去上班。 | 他每天骑＿去上班。 |
| hsk4_0082 | 车速 · chēsù | 这条路车速不能太快。 | 这条路＿不能太快。 |
| hsk4_0704 | 速度 · sùdù | 这辆车的速度很快。 | 这辆车的＿很快。 |
| hsk4_0564 | 前方 · qiánfāng | 前方一公里就是地铁站。 | ＿一公里就是地铁站。 |

### Group 2 · 停　停车　停车场

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk4_0742 | 停 · tíng | 外面的雨终于停了。 | 外面的雨终于＿了。 |
| hsk4_0743 | 停车 · tíngchē | 这条路边不能停车。 | 这条路边不能＿。 |
| hsk4_0744 | 停车场 · tíngchēchǎng | 超市前面有一个停车场。 | 超市前面有一个＿。 |

**Checkpoint** · `rv_s58b_end` · Vehicle parked.

## 58C · Two meanings of 加油

Find the empty space by the filling station. Hear an encouraging shout at the bridge and distinguish it from a request for fuel. Turn after passing the station.

### Group 1 · 车位　加油　加油站

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk4_0083 | 车位 · chēwèi | 商场下面有很多车位。 | 商场下面有很多＿。 |
| hsk4_0362 | 加油 · jiāyóu | 快要考试了，你一定要加油！ | 快要考试了，你一定要＿！ |
| hsk4_0363 | 加油站 · jiāyóuzhàn | 车快没油了，我们去找加油站吧。 | 车快没油了，我们去找＿吧。 |

### Group 2 · 桥　路过　转

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk4_0570 | 桥 · qiáo | 我们走过那座桥就到了。 | 我们走过那座＿就到了。 |
| hsk4_0487 | 路过 · lùguò | 我回家的时候正好路过那家面包店。 | 我回家的时候正好＿那家面包店。 |
| hsk4_0963 | 转 · zhuǎn | 走到路口向左转就到了。 | 走到路口向左＿就到了。 |

**Checkpoint** · `rv_s58c_end` · Bridge crossed.

## Closing scene

A blue mailbag is circling above the bridge on an airport luggage belt.

## Handoff and tests

- **Claim** · In your own checkout create a free branch such as `hsk4/stage-58`. Run `node tools/handover/handover.mjs claim 58 "Your name"` before building. Respect a refusal. Follow [AGENTS.md](../AGENTS.md).
- **Scope** · Suggested module `src/stages/land4stage58.ts`, focused test `tests/integration/land4stage58.spec.ts`. Put `design/stage-58-plan.md` in the first three lines of the module. Use `rv_s58_` for local dialogue and `rv_s58a_`, `rv_s58b_`, `rv_s58c_` for literal step keys. Resolve any clashes against the current board.
- **Entry** · `rv_s57c_end` → `rv_s58a_intro`. Verify the live exit of Stage 57. Test on your branch, then use the handover tool’s turn and connect commands before wiring this transition on main. Preserve older saves.
- **Exit** · `rv_s58c_end` → rv_s59a_intro. Let the Stage 59 owner wire the next link. Keep Rest available.
- **Specific test** · Verify both fuel and encouragement in full context. Keep street crossings safe on retries.
- **Regression** · Exercise all three checkpoints with Rest and reload. Check both languages, phone and desktop with checkSight, a guided retry and independent recall for all 20 IDs. Add the incoming path to the normal story test at integration. Run the current build, unit and browser checks and monitor Test game on main.

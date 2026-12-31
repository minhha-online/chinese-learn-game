# Stage 67 · The weight of a shadow

[Land 4](land-4-plan.md) · [Handover rules](land-4-plan.md#working-in-parallel) · [Vocabulary](land-4-words.csv) · [Previous](stage-66-plan.md) · [Next](stage-68-plan.md)

**Keep in view** · Scale keeper and Word-Eater<br>**Load** · 20 new IDs in three chapters. Rest and resume at each boundary.

## Starting position

The scale ticket says the same packet weighed twice as much on one side of the river.

The scale weighs a parcel and its shadow separately. Pigsy asks for the shadow back.

> **至少还需要多少？**<br>
> Cần thêm ít nhất bao nhiêu?<br>
> How many more do we need at minimum?

Use this exchange at the moment it makes sense. Show each group in action first. Use the table as a separate practice bank with the [shared scoring rules](land-4-plan.md#teaching-every-entry). Read and act, hear without text, then restore the gap later without choices. Give help on any unfamiliar surrounding words.

## 67A · Zero the scale

Read grams and kilograms on two dials. Weigh a toy figure, then write the named number beside the correct dial. A unit error produces a mountain of tiny parcels.

### Group 1 · 克　千克　量　体重

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk4_0424 | 克 · kè | 我买了五百克苹果。 | 我买了五百＿苹果。 |
| hsk4_0567 | 千克 · qiānkè | 请给我称两千克苹果。 | 请给我称两＿苹果。 |
| hsk4_0462 | 量 · liáng | 护士刚给孩子量了体温。 | 护士刚给孩子＿了体温。 |
| hsk4_0731 | 体重 · tǐzhòng | 最近他的体重增加了不少。 | 最近他的＿增加了不少。 |

### Group 2 · 数　数字　算

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk4_0684 | 数 · shù | 请你在纸上写一个自己喜欢的数。 | 请你在纸上写一个自己喜欢的＿。 |
| hsk4_0699 | 数字 · shùzì | 请再检查一遍表格里的数字。 | 请再检查一遍表格里的＿。 |
| hsk4_0701 | 算 · suàn | 你算一下一共多少钱。 | 你＿一下一共多少钱。 |

**Checkpoint** · `rv_s67a_end` · Scale calibrated.

## 67B · Twice or more

Listen for a target quantity and compare exactly twice with more than twice. Add and subtract bundles to match the dispatch record.

### Group 1 · 数量　倍　超过　达到

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk4_0689 | 数量 · shùliàng | 我们需要核对一下商品的数量。 | 我们需要核对一下商品的＿。 |
| hsk4_0020 | 倍 · bèi | 这个房间是那个的两倍大。 | 这个房间是那个的两＿大。 |
| hsk4_0071 | 超过 · chāoguò | 今天来的人超过一百个。 | 今天来的人＿一百个。 |
| hsk4_0117 | 达到 · dádào | 经过努力，他终于达到了自己的目标。 | 经过努力，他终于＿了自己的目标。 |

### Group 2 · 减　加上　共

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk4_0325 | 减 · jiǎn | 这双鞋原价两百，现在减五十。 | 这双鞋原价两百，现在＿五十。 |
| hsk4_0359 | 加上 · jiāshàng | 今天下雨，加上堵车，我迟到了。 | 今天下雨，＿堵车，我迟到了。 |
| hsk4_0249 | 共 · gòng | 我们这个小组共有十名同学。 | 我们这个小组＿有十名同学。 |

**Checkpoint** · `rv_s67b_end` · Extra copy counted.

## 67C · Enough for one

Find the minimum required and distribute what remains. The second shadow disappears when the extra printed label comes off.

### Group 1 · 剩　不够　够

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk4_0641 | 剩 · shèng | 离考试结束还剩十分钟。 | 离考试结束还＿十分钟。 |
| hsk4_0050 | 不够 · búgòu | 我们准备的时间还不够。 | 我们准备的时间还＿。 |
| hsk4_0259 | 够 · gòu | 桌子上的水果已经够吃了。 | 桌子上的水果已经＿吃了。 |

### Group 2 · 至少　少量　大量

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk4_0949 | 至少 · zhìshǎo | 从这里到机场至少需要半小时。 | 从这里到机场＿需要半小时。 |
| hsk4_0633 | 少量 · shǎoliàng | 菜里只需要加少量的盐。 | 菜里只需要加＿的盐。 |
| hsk4_0123 | 大量 · dàliàng | 他为了写报告收集了大量资料。 | 他为了写报告收集了＿资料。 |

**Checkpoint** · `rv_s67c_end` · Duplicate label peeled.

## Closing scene

Both labels came from the same press. The factory has just started its night shift.

## Handoff and tests

- **Claim** · In your own checkout create a free branch such as `hsk4/stage-67`. Run `node tools/handover/handover.mjs claim 67 "Your name"` before building. Respect a refusal. Follow [AGENTS.md](../AGENTS.md).
- **Scope** · Suggested module `src/stages/land4stage67.ts`, focused test `tests/integration/land4stage67.spec.ts`. Put `design/stage-67-plan.md` in the first three lines of the module. Use `rv_s67_` for local dialogue and `rv_s67a_`, `rv_s67b_`, `rv_s67c_` for literal step keys. Resolve any clashes against the current board.
- **Entry** · `rv_s66c_end` → `rv_s67a_intro`. Verify the live exit of Stage 66. Test on your branch, then use the handover tool’s turn and connect commands before wiring this transition on main. Preserve older saves.
- **Exit** · `rv_s67c_end` → rv_s68a_intro. Let the Stage 68 owner wire the next link. Keep Rest available.
- **Specific test** · Test equality at the threshold. Use simple displayed arithmetic so language decides the outcome.
- **Regression** · Exercise all three checkpoints with Rest and reload. Check both languages, phone and desktop with checkSight, a guided retry and independent recall for all 20 IDs. Add the incoming path to the normal story test at integration. Run the current build, unit and browser checks and monitor Test game on main.

# Stage 64 · Breakfast at midnight

[Land 4](land-4-plan.md) · [Handover rules](land-4-plan.md#working-in-parallel) · [Vocabulary](land-4-words.csv) · [Previous](stage-63-plan.md) · [Next](stage-65-plan.md)

**Keep in view** · Cook and Pigsy<br>**Load** · 20 new IDs in three chapters. Rest and resume at each boundary.

## Starting position

Both stations send to one ink reservoir. The first witness to the mix-up runs the breakfast stall next door.

The cook has served breakfast three times today. His order slips all show the time at the other station.

> **这顿饭我来结账。**<br>
> Bữa này để mình trả tiền.<br>
> I'll pay for this meal.

Use this exchange at the moment it makes sense. Show each group in action first. Use the table as a separate practice bank with the [shared scoring rules](land-4-plan.md#teaching-every-entry). Read and act, hear without text, then restore the gap later without choices. Give help on any unfamiliar surrounding words.

## 64A · Three meal bells

Listen for the meal and count sittings with 顿. Take one ticket to the kitchen. The lunch bell brings a whole table on wheels.

### Group 1 · 早餐　午餐　晚餐　顿

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk4_0914 | 早餐 · zǎocān | 我今天早上没吃早餐。 | 我今天早上没吃＿。 |
| hsk4_0778 | 午餐 · wǔcān | 我们中午去食堂吃午餐。 | 我们中午去食堂吃＿。 |
| hsk4_0759 | 晚餐 · wǎncān | 我们七点一起吃晚餐吧。 | 我们七点一起吃＿吧。 |
| hsk4_0176 | 顿 · dùn | 我请大家吃一顿晚饭吧。 | 我请大家吃一＿晚饭吧。 |

### Group 2 · 餐厅　厨房　厨师

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk4_0064 | 餐厅 · cāntīng | 学校旁边新开了一家餐厅。 | 学校旁边新开了一家＿。 |
| hsk4_0091 | 厨房 · chúfáng | 妈妈正在厨房里做晚饭。 | 妈妈正在＿里做晚饭。 |
| hsk4_0094 | 厨师 · chúshī | 这家餐厅的厨师做菜很好吃。 | 这家餐厅的＿做菜很好吃。 |

**Checkpoint** · `rv_s64a_end` · Meals separated.

## 64B · Soup in a hurry

Read the quick orders and assemble buns and tomato soup. Change the spoken order halfway and let the player change just one dish.

### Group 1 · 快餐　馒头　汤　西红柿

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk4_0441 | 快餐 · kuàicān | 我们平时工作忙，经常吃快餐。 | 我们平时工作忙，经常吃＿。 |
| hsk4_0494 | 馒头 · mántou | 我早餐买了两个热馒头。 | 我早餐买了两个热＿。 |
| hsk4_0719 | 汤 · tāng | 妈妈做了一碗热鸡汤。 | 妈妈做了一碗热鸡＿。 |
| hsk4_0813 | 西红柿 · xīhóngshì | 妈妈在市场买了一些新鲜的西红柿。 | 妈妈在市场买了一些新鲜的＿。 |

### Group 2 · 中餐　小吃　美食

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk4_0956 | 中餐 · zhōngcān | 中午我们去吃中餐吧。 | 中午我们去吃＿吧。 |
| hsk4_0804 | 小吃 · xiǎochī | 这里的特色小吃非常便宜。 | 这里的特色＿非常便宜。 |
| hsk4_0502 | 美食 · měishí | 我想尝尝当地的美食。 | 我想尝尝当地的＿。 |

**Checkpoint** · `rv_s64b_end` · Tray ready.

## 64C · The bill beneath the bowl

Set a roast order by the cook's station. Pour the guest's drink, settle the bill and sort the waste. The receipt sticks to a clean plate.

### Group 1 · 烤　刀　结账

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk4_0420 | 烤 · kǎo | 妈妈今天在家烤了面包。 | 妈妈今天在家＿了面包。 |
| hsk4_0129 | 刀 · dāo | 你用刀切水果的时候要小心。 | 你用＿切水果的时候要小心。 |
| hsk4_0375 | 结账 · jiézhàng | 服务员，我们要结账。 | 服务员，我们要＿。 |

### Group 2 · 客气　倒　垃圾

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk4_0429 | 客气 · kèqi | 大家都是朋友，别这么客气。 | 大家都是朋友，别这么＿。 |
| hsk4_0127 | 倒 · dào | 请给客人倒一杯热茶。 | 请给客人＿一杯热茶。 |
| hsk4_0450 | 垃圾 · lājī | 请把垃圾扔进桶里。 | 请把＿扔进桶里。 |

**Checkpoint** · `rv_s64c_end` · First receipt.

## Closing scene

The receipt charges a customer for a flavour that disappeared from the stall last spring.

## Handoff and tests

- **Claim** · In your own checkout create a free branch such as `hsk4/stage-64`. Run `node tools/handover/handover.mjs claim 64 "Your name"` before building. Respect a refusal. Follow [AGENTS.md](../AGENTS.md).
- **Scope** · Suggested module `src/stages/land4stage64.ts`, focused test `tests/integration/land4stage64.spec.ts`. Put `design/stage-64-plan.md` in the first three lines of the module. Use `rv_s64_` for local dialogue and `rv_s64a_`, `rv_s64b_`, `rv_s64c_` for literal step keys. Resolve any clashes against the current board.
- **Entry** · `rv_s63c_end` → `rv_s64a_intro`. Verify the live exit of Stage 63. Test on your branch, then use the handover tool’s turn and connect commands before wiring this transition on main. Preserve older saves.
- **Exit** · `rv_s64c_end` → rv_s65a_intro. Let the Stage 65 owner wire the next link. Keep Rest available.
- **Specific test** · Use a single unambiguous 垃圾 gap and keep kitchen tools with the cook.
- **Regression** · Exercise all three checkpoints with Rest and reload. Check both languages, phone and desktop with checkSight, a guided retry and independent recall for all 20 IDs. Add the incoming path to the normal story test at integration. Run the current build, unit and browser checks and monitor Test game on main.

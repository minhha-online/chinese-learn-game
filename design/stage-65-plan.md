# Stage 65 · The missing flavour

[Land 4](land-4-plan.md) · [Handover rules](land-4-plan.md#working-in-parallel) · [Vocabulary](land-4-words.csv) · [Previous](stage-64-plan.md) · [Next](stage-66-plan.md)

**Keep in view** · Tea seller and cook<br>**Load** · 20 new IDs in three chapters. Rest and resume at each boundary.

## Starting position

The receipt charges a customer for a flavour that disappeared from the stall last spring.

A baker remembers making a mooncake with tea from the vanished village. The recipe is written as a conversation.

> **闻起来很香。**<br>
> Ngửi thơm quá.<br>
> It smells wonderful.

Use this exchange at the moment it makes sense. Show each group in action first. Use the table as a separate practice bank with the [shared scoring rules](land-4-plan.md#teaching-every-entry). Read and act, hear without text, then restore the gap later without choices. Give help on any unfamiliar surrounding words.

## 65A · Follow the nose

Listen to the tasters describe smell and flavour. Route salty, sour and spicy labels by their words. No real tasting or smell cues are needed.

### Group 1 · 味　味道　闻　香

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk4_0768 | 味 · wèi | 这个菜有一点儿甜味。 | 这个菜有一点儿甜＿。 |
| hsk4_0769 | 味道 · wèidào | 这家店的菜味道很不错。 | 这家店的菜＿很不错。 |
| hsk4_0772 | 闻 · wén | 你闻一下，这朵花真香。 | 你＿一下，这朵花真香。 |
| hsk4_0791 | 香 · xiāng | 这杯咖啡闻起来真香。 | 这杯咖啡闻起来真＿。 |

### Group 2 · 咸　酸　辣

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk4_0787 | 咸 · xián | 这碗汤做得有点儿咸。 | 这碗汤做得有点儿＿。 |
| hsk4_0702 | 酸 · suān | 这个苹果有点儿酸。 | 这个苹果有点儿＿。 |
| hsk4_0446 | 辣 · là | 四川菜有点儿辣，但是很好吃。 | 四川菜有点儿＿，但是很好吃。 |

**Checkpoint** · `rv_s65a_end` · Tasting notes.

## 65B · A tray of opposites

Read the recipe to add the named ingredients. Choose the sour fruit drink from the spoken report. A swap makes Pigsy reach for water.

### Group 1 · 盐　油　苦　鲜

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk4_0839 | 盐 · yán | 这道菜有点儿淡，再放一点儿盐吧。 | 这道菜有点儿淡，再放一点儿＿吧。 |
| hsk4_0879 | 油 · yóu | 做这道菜的时候不要放太多油。 | 做这道菜的时候不要放太多＿。 |
| hsk4_0440 | 苦 · kǔ | 这杯咖啡太苦了，加点儿糖吧。 | 这杯咖啡太＿了，加点儿糖吧。 |
| hsk4_0788 | 鲜 · xiān | 早晨买的鱼非常鲜。 | 早晨买的鱼非常＿。 |

### Group 2 · 葡萄　酸奶　果汁

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk4_0558 | 葡萄 · pútao | 这些葡萄非常甜。 | 这些＿非常甜。 |
| hsk4_0703 | 酸奶 · suānnǎi | 我每天早上都会喝一杯酸奶。 | 我每天早上都会喝一杯＿。 |
| hsk4_0280 | 果汁 · guǒzhī | 我更喜欢喝新鲜的果汁。 | 我更喜欢喝新鲜的＿。 |

**Checkpoint** · `rv_s65b_end` · Recipe restored.

## 65C · The tea wrapper

Match snacks to their packages and the tea to the baker's last line. Unwrap the mooncake to recover the market price tag.

### Group 1 · 汽水　茶叶　饼干

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk4_0585 | 汽水 · qìshuǐ | 天气太热了，我想喝一瓶汽水。 | 天气太热了，我想喝一瓶＿。 |
| hsk4_0072 | 茶叶 · cháyè | 我给爷爷买了一盒好茶叶。 | 我给爷爷买了一盒好＿。 |
| hsk4_0035 | 饼干 · bǐnggān | 我饿了，想吃一点儿饼干。 | 我饿了，想吃一点儿＿。 |

### Group 2 · 零食　巧克力　月饼

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk4_0474 | 零食 · língshí | 看电影的时候大家喜欢吃零食。 | 看电影的时候大家喜欢吃＿。 |
| hsk4_0573 | 巧克力 · qiǎokèlì | 妹妹最喜欢吃巧克力蛋糕。 | 妹妹最喜欢吃＿蛋糕。 |
| hsk4_0900 | 月饼 · yuèbing | 中秋节的时候，我们一家人喜欢吃月饼。 | 中秋节的时候，我们一家人喜欢吃＿。 |

**Checkpoint** · `rv_s65c_end` · Tea tag saved.

## Closing scene

The market charged the same packet to two stalls with different names.

## Handoff and tests

- **Claim** · In your own checkout create a free branch such as `hsk4/stage-65`. Run `node tools/handover/handover.mjs claim 65 "Your name"` before building. Respect a refusal. Follow [AGENTS.md](../AGENTS.md).
- **Scope** · Suggested module `src/stages/land4stage65.ts`, focused test `tests/integration/land4stage65.spec.ts`. Put `design/stage-65-plan.md` in the first three lines of the module. Use `rv_s65_` for local dialogue and `rv_s65a_`, `rv_s65b_`, `rv_s65c_` for literal step keys. Resolve any clashes against the current board.
- **Entry** · `rv_s64c_end` → `rv_s65a_intro`. Verify the live exit of Stage 64. Test on your branch, then use the handover tool’s turn and connect commands before wiring this transition on main. Preserve older saves.
- **Exit** · `rv_s65c_end` → rv_s66a_intro. Let the Stage 66 owner wire the next link. Keep Rest available.
- **Specific test** · Change the package colours and confirm the dialogue still determines the match.
- **Regression** · Exercise all three checkpoints with Rest and reload. Check both languages, phone and desktop with checkSight, a guided retry and independent recall for all 20 IDs. Add the incoming path to the normal story test at integration. Run the current build, unit and browser checks and monitor Test game on main.

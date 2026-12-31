# Stage 92 · A bowl for every bank

[Land 4](land-4-plan.md) · [Handover rules](land-4-plan.md#working-in-parallel) · [Vocabulary](land-4-words.csv) · [Previous](stage-91-plan.md) · [Next](stage-93-plan.md)

**Keep in view** · Canteen cook and visiting families<br>**Load** · 20 new IDs in three chapters. Rest and resume at each boundary.

## Starting position

The only place everyone already visits is the community dining hall. The cooks offer to carry the reply slips.

At lunch the cooks set out bowls from every part of the province. A visitor brings a recipe on the back of a weather slip.

> **这个办法适合大家吗？**<br>
> Cách này có phù hợp với mọi người không?<br>
> Does this work for everyone?

Use this exchange at the moment it makes sense. Show each group in action first. Use the table as a separate practice bank with the [shared scoring rules](land-4-plan.md#teaching-every-entry). Read and act, hear without text, then restore the gap later without choices. Give help on any unfamiliar surrounding words.

## 92A · Many tables

Match the speakers' introductions to their home regions. Let each speaker describe their own community. Swap seats to show that a recipe cannot identify a person.

### Group 1 · 普通　社会　民族　各地

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk4_0560 | 普通 · pǔtōng | 我只是一个普通的学生。 | 我只是一个＿的学生。 |
| hsk4_0637 | 社会 · shèhuì | 毕业后他很快适应了社会生活。 | 毕业后他很快适应了＿生活。 |
| hsk4_0510 | 民族 · mínzú | 中国有很多不同的民族。 | 中国有很多不同的＿。 |
| hsk4_0242 | 各地 · gèdì | 春节能吃到各地的特色小吃。 | 春节能吃到＿的特色小吃。 |

### Group 2 · 各　各个　各种

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk4_0240 | 各 · gè | 各国的学生都在这里学习中文。 | ＿国的学生都在这里学习中文。 |
| hsk4_0243 | 各个 · gègè | 公司各个部门都在忙着开会。 | 公司＿部门都在忙着开会。 |
| hsk4_0248 | 各种 · gèzhǒng | 超市里卖着各种各样的水果。 | 超市里卖着＿各样的水果。 |

**Checkpoint** · `rv_s92a_end` · Places labelled.

## 92B · What is missing

Read the canteen supply list and hear which food is missing. Put the slips in labelled pockets beside the trays. A wrong pocket prints an extra menu.

### Group 1 · 多样　丰富　食品　食堂

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk4_0179 | 多样 · duōyàng | 这里的食物种类很多样。 | 这里的食物种类很＿。 |
| hsk4_0201 | 丰富 · fēngfù | 这本书的内容非常丰富。 | 这本书的内容非常＿。 |
| hsk4_0661 | 食品 · shípǐn | 买食品时要注意看生产日期。 | 买＿时要注意看生产日期。 |
| hsk4_0666 | 食堂 · shítáng | 中午我们一起去学校食堂吃饭吧。 | 中午我们一起去学校＿吃饭吧。 |

### Group 2 · 食物　提供　缺

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk4_0669 | 食物 · shíwù | 冰箱里的食物已经不多了。 | 冰箱里的＿已经不多了。 |
| hsk4_0727 | 提供 · tígōng | 这家酒店提供免费早餐。 | 这家酒店＿免费早餐。 |
| hsk4_0601 | 缺 · quē | 我们公司现在很缺有经验的人。 | 我们公司现在很＿有经验的人。 |

**Checkpoint** · `rv_s92b_end` · Supplies matched.

## 92C · Fit the route

Compare two delivery routes and the cooks' actual schedules. Move the pickup until it fits the named household. Mark 省 as the province on the map.

### Group 1 · 缺少　适合　适应

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk4_0603 | 缺少 · quēshǎo | 这个计划还缺少一些重要的资料。 | 这个计划还＿一些重要的资料。 |
| hsk4_0656 | 适合 · shìhé | 这双运动鞋非常适合跑步。 | 这双运动鞋非常＿跑步。 |
| hsk4_0670 | 适应 · shìyìng | 他很快就适应了新城市的生活。 | 他很快就＿了新城市的生活。 |

### Group 2 · 起到　省　有着

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk4_0575 | 起到 · qǐdào | 每天运动对健康起到很大作用。 | 每天运动对健康＿很大作用。 |
| hsk4_0642 | 省 · shěng | 这个省的风景特别美。 | 这个＿的风景特别美。 |
| hsk4_0891 | 有着 · yǒuzhe | 这座古城有着很长的历史。 | 这座古城＿很长的历史。 |

**Checkpoint** · `rv_s92c_end` · Lunch route tested.

## Closing scene

A cook remembers the last day both banks received rain. She kept a diary with a drop of water pressed between its pages.

## Handoff and tests

- **Claim** · In your own checkout create a free branch such as `hsk4/stage-92`. Run `node tools/handover/handover.mjs claim 92 "Your name"` before building. Respect a refusal. Follow [AGENTS.md](../AGENTS.md).
- **Scope** · Suggested module `src/stages/land4stage92.ts`, focused test `tests/integration/land4stage92.spec.ts`. Put `design/stage-92-plan.md` in the first three lines of the module. Use `rv_s92_` for local dialogue and `rv_s92a_`, `rv_s92b_`, `rv_s92c_` for literal step keys. Resolve any clashes against the current board.
- **Entry** · `rv_s91c_end` → `rv_s92a_intro`. Verify the live exit of Stage 91. Test on your branch, then use the handover tool’s turn and connect commands before wiring this transition on main. Preserve older saves.
- **Exit** · `rv_s92c_end` → rv_s93a_intro. Let the Stage 93 owner wire the next link. Keep Rest available.
- **Specific test** · Replay with a different family schedule. Avoid assigning ethnicity or preferences from appearance.
- **Regression** · Exercise all three checkpoints with Rest and reload. Check both languages, phone and desktop with checkSight, a guided retry and independent recall for all 20 IDs. Add the incoming path to the normal story test at integration. Run the current build, unit and browser checks and monitor Test game on main.

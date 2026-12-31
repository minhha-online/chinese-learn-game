# Stage 55 · A village under a dot

[Land 4](land-4-plan.md) · [Handover rules](land-4-plan.md#working-in-parallel) · [Vocabulary](land-4-words.csv) · [Previous](stage-54-plan.md) · [Next](stage-56-plan.md)

**Keep in view** · Xiaoman's paper likeness and An<br>**Load** · 20 new IDs in three chapters. Rest and resume at each boundary.

## Starting position

The voice introduces herself as Xiaoman, the youngest mail carrier in Echo Village. Her village is missing from the rain map.

A transparent atlas spreads over the well. Xiaoman's home is hidden beneath the dot for a much bigger town.

> **我老家在城南。**<br>
> Quê mình ở phía nam thành phố.<br>
> My hometown is south of the city.

Use this exchange at the moment it makes sense. Show each group in action first. Use the table as a separate practice bank with the [shared scoring rules](land-4-plan.md#teaching-every-entry). Read and act, hear without text, then restore the gap later without choices. Give help on any unfamiliar surrounding words.

## 55A · Two homes

Use spoken clues about family home and current village to place two pins. Flip their labels and the roofs trade places.

### Group 1 · 城　村　农村　家乡

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk4_0075 | 城 · chéng | 这座古城有很多游客。 | 这座古＿有很多游客。 |
| hsk4_0107 | 村 · cūn | 我的爷爷奶奶住在一个小村子里。 | 我的爷爷奶奶住在一个小＿子里。 |
| hsk4_0536 | 农村 · nóngcūn | 我爷爷奶奶住在农村。 | 我爷爷奶奶住在＿。 |
| hsk4_0361 | 家乡 · jiāxiāng | 春节的时候我一定回家乡看看。 | 春节的时候我一定回＿看看。 |

### Group 2 · 老家　北部　南部

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk4_0455 | 老家 · lǎojiā | 春节我打算坐高铁回老家。 | 春节我打算坐高铁回＿。 |
| hsk4_0023 | 北部 · běibù | 这个国家的北部冬天很冷。 | 这个国家的＿冬天很冷。 |
| hsk4_0520 | 南部 · nánbù | 国家南部的天气很暖和。 | 国家＿的天气很暖和。 |

**Checkpoint** · `rv_s55a_end` · Home pins.

## 55B · Four quarters

Read the district boundaries, then walk from downtown to the street opposite the suburb marker. Rotate the page while north stays marked.

### Group 1 · 东部　西部　区　市区

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk4_0164 | 东部 · dōngbù | 很多大城市都在中国东部。 | 很多大城市都在中国＿。 |
| hsk4_0811 | 西部 · xībù | 今年暑假我想去中国西部旅游。 | 今年暑假我想去中国＿旅游。 |
| hsk4_0592 | 区 · qū | 这一带是很有名的住宅区。 | 这一带是很有名的住宅＿。 |
| hsk4_0663 | 市区 · shìqū | 我家住在市区，交通很方便。 | 我家住在＿，交通很方便。 |

### Group 2 · 郊区　街道　对面

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk4_0348 | 郊区 · jiāoqū | 爷爷奶奶喜欢住在安静的郊区。 | 爷爷奶奶喜欢住在安静的＿。 |
| hsk4_0369 | 街道 · jiēdào | 雨后街道变得非常干净。 | 雨后＿变得非常干净。 |
| hsk4_0171 | 对面 · duìmiàn | 学校对面有一家很好吃的饭店。 | 学校＿有一家很好吃的饭店。 |

**Checkpoint** · `rv_s55b_end` · Old boundary.

## 55C · A voice nearby

Set the distance dial from the approximate kilometres Xiaoman gives. Accept the stated range. The city dot shrinks to reveal a bus stop.

### Group 1 · 周围　眼前　距离

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk4_0960 | 周围 · zhōuwéi | 我家周围有很多小饭馆。 | 我家＿有很多小饭馆。 |
| hsk4_0851 | 眼前 · yǎnqián | 我们先集中精力解决眼前的问题。 | 我们先集中精力解决＿的问题。 |
| hsk4_0414 | 距离 · jùlí | 我家距离地铁站只有五百米。 | 我家＿地铁站只有五百米。 |

### Group 2 · 公里　左右　大约

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk4_0254 | 公里 · gōnglǐ | 我家离公司大概有五公里。 | 我家离公司大概有五＿。 |
| hsk4_0996 | 左右 · zuǒyòu | 从我家到公司要二十分钟左右。 | 从我家到公司要二十分钟＿。 |
| hsk4_0141 | 大约 · dàyuē | 从这里走到地铁站大约需要十分钟。 | 从这里走到地铁站＿需要十分钟。 |

**Checkpoint** · `rv_s55c_end` · Route traced.

## Closing scene

The last bus for the old stop still runs, but its destination board is blank.

## Handoff and tests

- **Claim** · In your own checkout create a free branch such as `hsk4/stage-55`. Run `node tools/handover/handover.mjs claim 55 "Your name"` before building. Respect a refusal. Follow [AGENTS.md](../AGENTS.md).
- **Scope** · Suggested module `src/stages/land4stage55.ts`, focused test `tests/integration/land4stage55.spec.ts`. Put `design/stage-55-plan.md` in the first three lines of the module. Use `rv_s55_` for local dialogue and `rv_s55a_`, `rv_s55b_`, `rv_s55c_` for literal step keys. Resolve any clashes against the current board.
- **Entry** · `rv_s54c_end` → `rv_s55a_intro`. Verify the live exit of Stage 54. Test on your branch, then use the handover tool’s turn and connect commands before wiring this transition on main. Preserve older saves.
- **Exit** · `rv_s55c_end` → rv_s56a_intro. Let the Stage 56 owner wire the next link. Keep Rest available.
- **Specific test** · Turn off the map glow and change the scale. The correct address must still work.
- **Regression** · Exercise all three checkpoints with Rest and reload. Check both languages, phone and desktop with checkSight, a guided retry and independent recall for all 20 IDs. Add the incoming path to the normal story test at integration. Run the current build, unit and browser checks and monitor Test game on main.

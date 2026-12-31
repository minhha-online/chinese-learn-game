# Stage 62 · The waterfall on a stamp

[Land 4](land-4-plan.md) · [Handover rules](land-4-plan.md#working-in-parallel) · [Vocabulary](land-4-words.csv) · [Previous](stage-61-plan.md) · [Next](stage-63-plan.md)

**Keep in view** · Guide and Word-Eater<br>**Load** · 20 new IDs in three chapters. Rest and resume at each boundary.

## Starting position

The stamp shows a waterfall beneath a stone arch. A guide claims to know it.

The guide shows three waterfalls. One is a painted curtain, one is a fountain and one makes no sound.

> **这里的风景真美。**<br>
> Phong cảnh ở đây đẹp thật.<br>
> The scenery here is beautiful.

Use this exchange at the moment it makes sense. Show each group in action first. Use the table as a separate practice bank with the [shared scoring rules](land-4-plan.md#teaching-every-entry). Read and act, hear without text, then restore the gap later without choices. Give help on any unfamiliar surrounding words.

## 62A · Holiday route

Book the tour that fits the guide's holiday announcement. A wrong date turns the sightseeing cart into a deck chair.

### Group 1 · 导游　参观　旅行　度假

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk4_0134 | 导游 · dǎoyóu | 这位导游给我们介绍了很多历史故事。 | 这位＿给我们介绍了很多历史故事。 |
| hsk4_0062 | 参观 · cānguān | 周末我们去参观博物馆了。 | 周末我们去＿博物馆了。 |
| hsk4_0491 | 旅行 · lǚxíng | 我们计划暑假去云南旅行。 | 我们计划暑假去云南＿。 |
| hsk4_0175 | 度假 · dùjià | 今年夏天我们打算去海边度假。 | 今年夏天我们打算去海边＿。 |

### Group 2 · 游玩　假日　节假日

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk4_0886 | 游玩 · yóuwán | 周末我们全家人想去湖边游玩。 | 周末我们全家人想去湖边＿。 |
| hsk4_0357 | 假日 · jiàrì | 假日里公园的游客非常多。 | ＿里公园的游客非常多。 |
| hsk4_0371 | 节假日 · jiéjiàrì | 节假日期间火车票很难买。 | ＿期间火车票很难买。 |

**Checkpoint** · `rv_s62a_end` · Tour booked.

## 62B · A view from behind

Distinguish the entire scenic area from one landmark. Read the descriptions, then stand behind the arch to find the silent fall.

### Group 1 · 景点　景区　风景　景色

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk4_0383 | 景点 · jǐngdiǎn | 北京有很多著名的旅游景点。 | 北京有很多著名的旅游＿。 |
| hsk4_0387 | 景区 · jǐngqū | 周末这个景区里人特别多。 | 周末这个＿里人特别多。 |
| hsk4_0202 | 风景 · fēngjǐng | 这里的风景特别漂亮。 | 这里的＿特别漂亮。 |
| hsk4_0389 | 景色 · jǐngsè | 秋天的山里景色美极了。 | 秋天的山里＿美极了。 |

### Group 2 · 美景　美　美丽

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk4_0500 | 美景 · měijǐng | 我们站在山顶欣赏着眼前的美景。 | 我们站在山顶欣赏着眼前的＿。 |
| hsk4_0498 | 美 · měi | 夜晚的城市灯光非常美。 | 夜晚的城市灯光非常＿。 |
| hsk4_0501 | 美丽 · měilì | 这里的风景非常美丽。 | 这里的风景非常＿。 |

**Checkpoint** · `rv_s62b_end` · Arch located.

## 62C · Match the edges

Frame the landscape to match the printed picture. Ask the guide which detail made a lasting impression. The answer puts the sun on the other side of the water.

### Group 1 · 拍　图　图片

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk4_0542 | 拍 · pāi | 我们可以一起拍张照片吗？ | 我们可以一起＿张照片吗？ |
| hsk4_0749 | 图 · tú | 请看这张图再回答问题。 | 请看这张＿再回答问题。 |
| hsk4_0755 | 图片 · túpiàn | 你能把这些图片发给我吗？ | 你能把这些＿发给我吗？ |

### Group 2 · 著名　印象　难忘

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk4_0970 | 著名 · zhùmíng | 故宫是中国著名的景点。 | 故宫是中国＿的景点。 |
| hsk4_0870 | 印象 · yìnxiàng | 第一次见面时，他给我留下了很好的印象。 | 第一次见面时，他给我留下了很好的＿。 |
| hsk4_0524 | 难忘 · nánwàng | 这是一次难忘的旅行。 | 这是一次＿的旅行。 |

**Checkpoint** · `rv_s62c_end` · View reconstructed.

## Closing scene

The waterfall is a curtain of dry paper. Behind it a weather station records an uninterrupted month of rain.

## Handoff and tests

- **Claim** · In your own checkout create a free branch such as `hsk4/stage-62`. Run `node tools/handover/handover.mjs claim 62 "Your name"` before building. Respect a refusal. Follow [AGENTS.md](../AGENTS.md).
- **Scope** · Suggested module `src/stages/land4stage62.ts`, focused test `tests/integration/land4stage62.spec.ts`. Put `design/stage-62-plan.md` in the first three lines of the module. Use `rv_s62_` for local dialogue and `rv_s62a_`, `rv_s62b_`, `rv_s62c_` for literal step keys. Resolve any clashes against the current board.
- **Entry** · `rv_s61c_end` → `rv_s62a_intro`. Verify the live exit of Stage 61. Test on your branch, then use the handover tool’s turn and connect commands before wiring this transition on main. Preserve older saves.
- **Exit** · `rv_s62c_end` → rv_s63a_intro. Let the Stage 63 owner wire the next link. Keep Rest available.
- **Specific test** · Change the starting camera angle and keep the spoken landmark decisive.
- **Regression** · Exercise all three checkpoints with Rest and reload. Check both languages, phone and desktop with checkSight, a guided retry and independent recall for all 20 IDs. Add the incoming path to the normal story test at integration. Run the current build, unit and browser checks and monitor Test game on main.

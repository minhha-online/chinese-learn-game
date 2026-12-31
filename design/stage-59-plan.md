# Stage 59 · The suitcase in the sky

[Land 4](land-4-plan.md) · [Handover rules](land-4-plan.md#working-in-parallel) · [Vocabulary](land-4-words.csv) · [Previous](stage-58-plan.md) · [Next](stage-60-plan.md)

**Keep in view** · Airport clerk and Xiaoman<br>**Load** · 20 new IDs in three chapters. Rest and resume at each boundary.

## Starting position

A blue mailbag is circling above the bridge on an airport luggage belt.

The belt carries a case from a cancelled weather flight. Xiaoman recognises the worn fish label.

> **背包太重了。**<br>
> Ba lô nặng quá.<br>
> The backpack is too heavy.

Use this exchange at the moment it makes sense. Show each group in action first. Use the table as a separate practice bank with the [shared scoring rules](land-4-plan.md#teaching-every-entry). Read and act, hear without text, then restore the gap later without choices. Give help on any unfamiliar surrounding words.

**Separate records for 重** · hsk4_0086 chóng and hsk4_0955 zhòng. Resolve each ID through book.byId and use book.key(word) in stage lists and tests. Check playback, scoring and review by ID. Pass one and reload to verify the other stays unchanged.

## 59A · Flight connections

Read the connecting flight and hear which documents belong at the checkpoint. The wrong gate returns the bag with a miniature airport sticker.

### Group 1 · 航班　转机　降落　登机

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk4_0286 | 航班 · hángbān | 因为下大雨，我们的航班晚点了。 | 因为下大雨，我们的＿晚点了。 |
| hsk4_0966 | 转机 · zhuǎnjī | 去上海的航班需要在北京转机。 | 去上海的航班需要在北京＿。 |
| hsk4_0334 | 降落 · jiàngluò | 飞机已经安全降落了。 | 飞机已经安全＿了。 |
| hsk4_0146 | 登机 · dēngjī | 航班马上就要开始登机了。 | 航班马上就要开始＿了。 |

### Group 2 · 安检　证件　证

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk4_0005 | 安检 · ānjiǎn | 上飞机前要先过安检。 | 上飞机前要先过＿。 |
| hsk4_0929 | 证件 · zhèngjiàn | 去机场别忘了带证件。 | 去机场别忘了带＿。 |
| hsk4_0924 | 证 · zhèng | 进图书馆要带学生证。 | 进图书馆要带学生＿。 |

**Checkpoint** · `rv_s59a_end` · Flight identified.

## 59B · Paper passengers

Sort fictional travel documents by named destination and issuing office. Use printed details alone. A wrong match sends the toy plane back to the counter.

### Group 1 · 身份证　签证　使馆　国籍

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk4_0640 | 身份证 · shēnfènzhèng | 办理银行卡需要带身份证。 | 办理银行卡需要带＿。 |
| hsk4_0569 | 签证 · qiānzhèng | 下个月出国前我要办好签证。 | 下个月出国前我要办好＿。 |
| hsk4_0655 | 使馆 · shǐguǎn | 他明天要去使馆办理签证。 | 他明天要去＿办理签证。 |
| hsk4_0278 | 国籍 · guójí | 请在表格上填写你的姓名和国籍。 | 请在表格上填写你的姓名和＿。 |

### Group 2 · 国际　首都　亚洲

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk4_0279 | 国际 · guójì | 明天我们要去国际机场接朋友。 | 明天我们要去＿机场接朋友。 |
| hsk4_0676 | 首都 · shǒudū | 北京是中国的首都。 | 北京是中国的＿。 |
| hsk4_0857 | 亚洲 · Yàzhōu | 中国和越南都是亚洲国家。 | 中国和越南都是＿国家。 |

**Checkpoint** · `rv_s59b_end` · Documents matched.

## 59C · Lighten the load

Listen for what to carry on the back and what can stay. Unpack duplicate maps until the scale reads the requested weight. Take the remaining bag.

### Group 1 · 过程　背　背包

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk4_0277 | 过程 · guòchéng | 学习的过程虽然辛苦但很有趣。 | 学习的＿虽然辛苦但很有趣。 |
| hsk4_0021 | 背 · bēi | 他背着书包去上学。 | 他＿着书包去上学。 |
| hsk4_0022 | 背包 · bēibāo | 我的书和电脑都在背包里。 | 我的书和电脑都在＿里。 |

### Group 2 · 重　减轻　待

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk4_0955 | 重 · zhòng | 这个箱子太重了，我搬不动。 | 这个箱子太＿了，我搬不动。 |
| hsk4_0338 | 减轻 · jiǎnqīng | 多听音乐可以减轻工作压力。 | 多听音乐可以＿工作压力。 |
| hsk4_0120 | 待 · dāi | 下雨了，我想待在家里看书。 | 下雨了，我想＿在家里看书。 |

**Checkpoint** · `rv_s59c_end` · Mailbag released.

## Closing scene

The bag contains twenty room keys, all labelled with the address of a riverside inn.

## Handoff and tests

- **Claim** · In your own checkout create a free branch such as `hsk4/stage-59`. Run `node tools/handover/handover.mjs claim 59 "Your name"` before building. Respect a refusal. Follow [AGENTS.md](../AGENTS.md).
- **Scope** · Suggested module `src/stages/land4stage59.ts`, focused test `tests/integration/land4stage59.spec.ts`. Put `design/stage-59-plan.md` in the first three lines of the module. Use `rv_s59_` for local dialogue and `rv_s59a_`, `rv_s59b_`, `rv_s59c_` for literal step keys. Resolve any clashes against the current board.
- **Entry** · `rv_s58c_end` → `rv_s59a_intro`. Verify the live exit of Stage 58. Test on your branch, then use the handover tool’s turn and connect commands before wiring this transition on main. Preserve older saves.
- **Exit** · `rv_s59c_end` → rv_s60a_intro. Let the Stage 60 owner wire the next link. Keep Rest available.
- **Specific test** · Score zhòng for weight. Never request real documents or infer nationality from a face.
- **Regression** · Exercise all three checkpoints with Rest and reload. Check both languages, phone and desktop with checkSight, a guided retry and independent recall for all 20 IDs. Add the incoming path to the normal story test at integration. Run the current build, unit and browser checks and monitor Test game on main.

# Stage 179 · What the slip actually said

[Land 5](land-5-plan.md) · [Build in parallel](land-5-plan.md#build-in-parallel) · [New words](land-5-words.csv) · [Review](land-5-review.csv) · [Previous](stage-178-plan.md) · [Next](stage-180-plan.md)

**Scene lead** · Xiaoman &nbsp; **New entries** · 19 &nbsp; **Chapters** · 3

## Starting position

A late caller asks to collect the copy that was held back at the well.

**State check** · Read `save.at.s103_reply` without changing it. Preserve yes, visit and wait as separate outcomes. For missing history use a neutral sleeve. Follow the [four cases](land-5-plan.md#reply-states).

**Bring back [Stage 103 · A letter addressed to you](stage-103-plan.md)**. Restore the relevant prop or speaker from the earlier scene. Use a brief demonstration if the learner needs it. Keep the earlier outcome intact.

> **你原来是怎么约定的？**<br>
> Lúc đầu bạn đã hẹn thế nào?<br>
> What did you originally agree to?

**Earlier vocabulary, HSK 1 → 4** · 见 · jiàn (`hsk1_0086`) → 回来 · huílái (`hsk2_0059`) → 见面 · jiànmiàn (`hsk3_0196`) → 回复 · huífù (`hsk4_0302`)

Use these four words for retrieval in the order shown. The [practice rules](land-5-plan.md#how-a-chapter-plays) apply to every new row. Play the scene first. Bring back the written line and recorded request on separate turns, then the gap without choices.

## 179A · The saved reply

Show only the response the player actually chose. Compare a request to visit another day with a promise already made. Keep unknown history unmarked.

### Group 1 · 表明　约定　呀　哦

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk5_0051 | 表明 · biǎomíng | 调查结果表明大家喜欢新设计。 | 调查结果＿大家喜欢新设计。 |
| hsk5_1418 | 约定 · yuēdìng | 我们约定周六下午在咖啡馆见面。 | 我们＿周六下午在咖啡馆见面。 |
| hsk5_1311 | 呀 · yā | 呀，我忘了把钥匙带出来了！ | ＿，我忘了把钥匙带出来了！ |
| hsk5_0802 | 哦 · ò | 哦，原来你早就知道这件事了。 | ＿，原来你早就知道这件事了。 |

### Group 2 · 改天　安　保

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk5_0378 | 改天 · gǎitiān | 今天我有事，咱们改天再聚吧。 | 今天我有事，咱们＿再聚吧。 |
| hsk5_0006 | 安 · ān | 知道你回家了，我就安心了。 | 知道你回家了，我就＿心了。 |
| hsk5_0016 | 保 · bǎo | 每天锻炼能保护我们的健康。 | 每天锻炼能＿护我们的健康。 |

**Checkpoint** · `l5s179a_end` · Keep the restored scene and the selected speaker.

## 179B · The caller's certificate

Route the caller's own pickup certificate by appointment. Never require the player to accept a visit or redeem anything.

### Group 1 · 便利　保险　领

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk5_0047 | 便利 · biànlì | 这里的交通和生活都很便利。 | 这里的交通和生活都很＿。 |
| hsk5_0030 | 保险 · bǎoxiǎn | 出国旅行前最好买一份保险。 | 出国旅行前最好买一份＿。 |
| hsk5_0714 | 领 · lǐng | 请你去一楼办公室领新书。 | 请你去一楼办公室＿新书。 |

### Group 2 · 预约　贴　某

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk5_1432 | 预约 · yùyuē | 去这家医院看病需要提前预约。 | 去这家医院看病需要提前＿。 |
| hsk5_1120 | 贴 · tiē | 她在卧室的墙上贴了一张海报。 | 她在卧室的墙上＿了一张海报。 |
| hsk5_0780 | 某 · mǒu | 我们约在某天下午见面吧。 | 我们约在＿天下午见面吧。 |

**Checkpoint** · `l5s179b_end` · Retain the comparison and both pieces of evidence.

## 179C · An exception at collection

Compare the ordinary and exceptional collection rules. Place the player's slip beside the record without changing its status.

### Group 1 · 通常　反正　没法儿

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk5_1133 | 通常 · tōngcháng | 我通常早上七点半起床吃早饭。 | 我＿早上七点半起床吃早饭。 |
| hsk5_0336 | 反正 · fǎnzhèng | 反正今天周末，我们不用早起。 | ＿今天周末，我们不用早起。 |
| hsk5_0751 | 没法儿 · méifǎr | 雨下得太大，我们没法儿出门。 | 雨下得太大，我们＿出门。 |

### Group 2 · 特殊　证书　高级

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk5_1103 | 特殊 · tèshū | 今天情况比较特殊，会议提前了。 | 今天情况比较＿，会议提前了。 |
| hsk5_1482 | 证书 · zhèngshū | 通过考试后就能拿到证书。 | 通过考试后就能拿到＿。 |
| hsk5_0387 | 高级 · gāojí | 这家公司正在招聘高级工程师。 | 这家公司正在招聘＿工程师。 |

**Checkpoint** · `l5s179c_end` · Restore the closing image and any choice on return.

## Closing scene

The caller wants a way to leave a future page undecided.

## Handoff and tests

**Replay test** · Exercise yes, visit, wait and missing legacy history. No path may stamp another person's letter.

- Use a separate checkout and a free branch such as `hsk5/stage-179`. Claim only this stage with `node tools/handover/handover.mjs claim 179 "Your name"`. Follow [AGENTS.md](../AGENTS.md) and stop if refused.
- Suggested files are `src/stages/land5stage179.ts`, `src/world/land5stage179.ts` and `tests/integration/land5stage179.spec.ts`. Put `design/stage-179-plan.md` in the module’s first three lines. Register local scenery through addScene. Prefix props `s179_`, lines `l5s179_` and steps `l5s179a_`, `l5s179b_`, `l5s179c_`. Check the live board for clashes.
- **Entry** · `l5s178c_end` → `l5s179a_intro`. Check the actual predecessor. Use turn and connect before wiring the transition. Test Continue, Rest and resume on the existing save.
- **Exit** · `l5s179c_end` → l5s180a_intro. Stage 180 owns the onward link.
- Verify all 19 new IDs, guided recovery, independent recall and all three checkpoints. Use checkSight for the scene leads on phone and desktop in both languages. Check the stage index, earlier saves, focused and story tests and the main workflow as specified in the [handover plan](land-5-plan.md#build-in-parallel).

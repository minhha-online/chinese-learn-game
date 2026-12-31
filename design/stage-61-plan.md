# Stage 61 · Return to nobody

[Land 4](land-4-plan.md) · [Handover rules](land-4-plan.md#working-in-parallel) · [Vocabulary](land-4-words.csv) · [Previous](stage-60-plan.md) · [Next](stage-62-plan.md)

**Keep in view** · Courier and repairer<br>**Load** · 20 new IDs in three chapters. Rest and resume at each boundary.

## Starting position

A bundle of undelivered parcels rolls from under the table. Every label says the recipient has moved.

One parcel knocks from the inside. A tiny sorting machine has mailed itself back to its maker.

> **这是谁寄来的？**<br>
> Ai gửi cái này đến vậy?<br>
> Who sent this?

Use this exchange at the moment it makes sense. Show each group in action first. Use the table as a separate practice bank with the [shared scoring rules](land-4-plan.md#teaching-every-entry). Read and act, hear without text, then restore the gap later without choices. Give help on any unfamiliar surrounding words.

## 61A · Two replies

Hear which sender needs a text and which expects a letter. Send the right reply to bring the repairer to the door.

### Group 1 · 寄　快递　发送　短信

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk4_0319 | 寄 · jì | 我想去邮局寄一个包裹。 | 我想去邮局＿一个包裹。 |
| hsk4_0442 | 快递 · kuàidì | 你的快递已经送到门口了。 | 你的＿已经送到门口了。 |
| hsk4_0197 | 发送 · fāsòng | 我刚把今天的会议文件发送给你了。 | 我刚把今天的会议文件＿给你了。 |
| hsk4_0167 | 短信 · duǎnxìn | 刚才我收到了银行发来的短信。 | 刚才我收到了银行发来的＿。 |

### Group 2 · 回复　回信　上门

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk4_0302 | 回复 · huífù | 请尽快回复我的邮件。 | 请尽快＿我的邮件。 |
| hsk4_0303 | 回信 · huíxìn | 我一直没收到他的回信。 | 我一直没收到他的＿。 |
| hsk4_0628 | 上门 · shàngmén | 空调坏了，我约了师傅明天上门修理。 | 空调坏了，我约了师傅明天＿修理。 |

**Checkpoint** · `rv_s61a_end` · Pickup arranged.

## 61B · Push or pull

Choose the container and follow the carrier's lifting instructions. Pull instead of pushing and the parcel slides neatly back into its wrapping.

### Group 1 · 取　袋子　盒子　装

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk4_0591 | 取 · qǔ | 我去银行取一点儿钱。 | 我去银行＿一点儿钱。 |
| hsk4_0122 | 袋子 · dàizi | 我需要一个袋子装这些水果。 | 我需要一个＿装这些水果。 |
| hsk4_0293 | 盒子 · hézi | 请帮我把这个盒子放到桌子上。 | 请帮我把这个＿放到桌子上。 |
| hsk4_0965 | 装 · zhuāng | 我已经在电脑上装好了软件。 | 我已经在电脑上＿好了软件。 |

### Group 2 · 抬　拉　推

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk4_0712 | 抬 · tái | 我们一起把这张桌子抬起来。 | 我们一起把这张桌子＿起来。 |
| hsk4_0447 | 拉 · lā | 他拉着行李箱走进了机场。 | 他＿着行李箱走进了机场。 |
| hsk4_0751 | 推 · tuī | 请轻轻推开那扇门。 | 请轻轻＿开那扇门。 |

**Checkpoint** · `rv_s61b_end` · Machine unpacked.

## 61C · A loose stamp

Describe what fell and what broke. Hand the right part to the repairer and restore 修 on the job slip. The machine stamps a picture instead of an address.

### Group 1 · 掉　破　弄

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk4_0154 | 掉 · diào | 别跑得太快，小心东西掉在地上。 | 别跑得太快，小心东西＿在地上。 |
| hsk4_0556 | 破 · pò | 这条裤子已经破了。 | 这条裤子已经＿了。 |
| hsk4_0535 | 弄 · nòng | 对不起，我把你的杯子弄坏了。 | 对不起，我把你的杯子＿坏了。 |

### Group 2 · 修　修理　师傅

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk4_0829 | 修 · xiū | 我的自行车坏了，明天得拿去修。 | 我的自行车坏了，明天得拿去＿。 |
| hsk4_0830 | 修理 · xiūlǐ | 这台电脑坏了，需要找人修理一下。 | 这台电脑坏了，需要找人＿一下。 |
| hsk4_0654 | 师傅 · shīfu | 师傅，麻烦您在前面路口停一下车。 | ＿，麻烦您在前面路口停一下车。 |

**Checkpoint** · `rv_s61c_end` · Stamp repaired.

## Closing scene

The stamp shows a waterfall beneath a stone arch. A guide claims to know it.

## Handoff and tests

- **Claim** · In your own checkout create a free branch such as `hsk4/stage-61`. Run `node tools/handover/handover.mjs claim 61 "Your name"` before building. Respect a refusal. Follow [AGENTS.md](../AGENTS.md).
- **Scope** · Suggested module `src/stages/land4stage61.ts`, focused test `tests/integration/land4stage61.spec.ts`. Put `design/stage-61-plan.md` in the first three lines of the module. Use `rv_s61_` for local dialogue and `rv_s61a_`, `rv_s61b_`, `rv_s61c_` for literal step keys. Resolve any clashes against the current board.
- **Entry** · `rv_s60c_end` → `rv_s61a_intro`. Verify the live exit of Stage 60. Test on your branch, then use the handover tool’s turn and connect commands before wiring this transition on main. Preserve older saves.
- **Exit** · `rv_s61c_end` → rv_s62a_intro. Let the Stage 62 owner wire the next link. Keep Rest available.
- **Specific test** · Reverse the pickup and delivery roles. Only the named package should open.
- **Regression** · Exercise all three checkpoints with Rest and reload. Check both languages, phone and desktop with checkSight, a guided retry and independent recall for all 20 IDs. Add the incoming path to the normal story test at integration. Run the current build, unit and browser checks and monitor Test game on main.

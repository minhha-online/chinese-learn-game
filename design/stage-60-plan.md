# Stage 60 · Twenty keys and no guests

[Land 4](land-4-plan.md) · [Handover rules](land-4-plan.md#working-in-parallel) · [Vocabulary](land-4-words.csv) · [Previous](stage-59-plan.md) · [Next](stage-61-plan.md)

**Keep in view** · Innkeeper and An<br>**Load** · 20 new IDs in three chapters. Rest and resume at each boundary.

## Starting position

The bag contains twenty room keys, all labelled with the address of a riverside inn.

The inn is full according to its ledger. The only thing occupying the lobby is a damp umbrella.

> **你有空看看这间空房吗？**<br>
> Bạn có rảnh xem căn phòng trống này không?<br>
> Do you have time to look at this empty room?

Use this exchange at the moment it makes sense. Show each group in action first. Use the table as a separate practice bank with the [shared scoring rules](land-4-plan.md#teaching-every-entry). Read and act, hear without text, then restore the gap later without choices. Give help on any unfamiliar surrounding words.

**Separate records for 空** · hsk4_0435 kòng and hsk4_0436 kōng. Resolve each ID through book.byId and use book.key(word) in stage lists and tests. Check playback, scoring and review by ID. Pass one and reload to verify the other stays unchanged.

## 60A · Booked or decided

Match each recorded booking to a dated sign. The innkeeper fixes the date separately. Use complete phrases for 订 and 定.

### Group 1 · 旅馆　入住　订　定

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk4_0486 | 旅馆 · lǚguǎn | 这家旅馆离火车站很近。 | 这家＿离火车站很近。 |
| hsk4_0623 | 入住 · rùzhù | 请问下午两点可以办理入住吗？ | 请问下午两点可以办理＿吗？ |
| hsk4_0157 | 订 · dìng | 我已经在网上订了火车票。 | 我已经在网上＿了火车票。 |
| hsk4_0158 | 定 · dìng | 我们定好明天上午九点在门口见面。 | 我们＿好明天上午九点在门口见面。 |

### Group 2 · 大厅　牌　牌子

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk4_0137 | 大厅 · dàtīng | 我们九点在酒店大厅见面吧。 | 我们九点在酒店＿见面吧。 |
| hsk4_0541 | 牌 · pái | 这辆车的车牌很容易记。 | 这辆车的车＿很容易记。 |
| hsk4_0545 | 牌子 · páizi | 你喜欢哪个牌子的衣服？ | 你喜欢哪个＿的衣服？ |

**Checkpoint** · `rv_s60a_end` · Ledger sorted.

## 60B · Two kinds of empty

Ask who has time and which room is vacant. Give the key to the available cleaner. Switch the two readings and an empty chair reports for work.

### Group 1 · 窗　窗户　客厅　钥匙

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk4_0088 | 窗 · chuāng | 她喜欢坐在窗边看书。 | 她喜欢坐在＿边看书。 |
| hsk4_0089 | 窗户 · chuānghu | 外面的风很大，快把窗户关上。 | 外面的风很大，快把＿关上。 |
| hsk4_0432 | 客厅 · kètīng | 爸爸正在客厅里看电视。 | 爸爸正在＿里看电视。 |
| hsk4_0856 | 钥匙 · yàoshi | 我把家里的钥匙忘在公司了。 | 我把家里的＿忘在公司了。 |

### Group 2 · 空　空　满

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk4_0435 | 空 · kòng | 你明天下午有空一起喝茶吗？ | 你明天下午有＿一起喝茶吗？ |
| hsk4_0436 | 空 · kōng | 桌子上放着一个空瓶子。 | 桌子上放着一个＿瓶子。 |
| hsk4_0493 | 满 · mǎn | 周末的地铁上总是站满了人。 | 周末的地铁上总是站＿了人。 |

**Checkpoint** · `rv_s60b_end` · Room unlocked.

## 60C · A tenant made of paper

Read the rental agreement to identify which furniture stays. Lift the unclaimed table instead of carrying away a tenant's things.

### Group 1 · 出租　租　房东

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk4_0097 | 出租 · chūzū | 学校附近有房子出租。 | 学校附近有房子＿。 |
| hsk4_0984 | 租 · zū | 我在学校附近租了一套房子。 | 我在学校附近＿了一套房子。 |
| hsk4_0189 | 房东 · fángdōng | 我的房东人很好，经常帮我修东西。 | 我的＿人很好，经常帮我修东西。 |

### Group 2 · 房租　家具　麻烦

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk4_0194 | 房租 · fángzū | 这个月该交房租了。 | 这个月该交＿了。 |
| hsk4_0323 | 家具 · jiājù | 我们昨天买了几件新家具。 | 我们昨天买了几件新＿。 |
| hsk4_0492 | 麻烦 · máfan | 不好意思，又来麻烦你了。 | 不好意思，又来＿你了。 |

**Checkpoint** · `rv_s60c_end` · Delivery hatch open.

## Closing scene

A bundle of undelivered parcels rolls from under the table. Every label says the recipient has moved.

## Handoff and tests

- **Claim** · In your own checkout create a free branch such as `hsk4/stage-60`. Run `node tools/handover/handover.mjs claim 60 "Your name"` before building. Respect a refusal. Follow [AGENTS.md](../AGENTS.md).
- **Scope** · Suggested module `src/stages/land4stage60.ts`, focused test `tests/integration/land4stage60.spec.ts`. Put `design/stage-60-plan.md` in the first three lines of the module. Use `rv_s60_` for local dialogue and `rv_s60a_`, `rv_s60b_`, `rv_s60c_` for literal step keys. Resolve any clashes against the current board.
- **Entry** · `rv_s59c_end` → `rv_s60a_intro`. Verify the live exit of Stage 59. Test on your branch, then use the handover tool’s turn and connect commands before wiring this transition on main. Preserve older saves.
- **Exit** · `rv_s60c_end` → rv_s61a_intro. Let the Stage 61 owner wire the next link. Keep Rest available.
- **Specific test** · Test kòng and kōng in both orders, with independent audio, recall and save records.
- **Regression** · Exercise all three checkpoints with Rest and reload. Check both languages, phone and desktop with checkSight, a guided retry and independent recall for all 20 IDs. Add the incoming path to the normal story test at integration. Run the current build, unit and browser checks and monitor Test game on main.

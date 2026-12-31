# Stage 66 · Two prices for one packet

[Land 4](land-4-plan.md) · [Handover rules](land-4-plan.md#working-in-parallel) · [Vocabulary](land-4-words.csv) · [Previous](stage-65-plan.md) · [Next](stage-67-plan.md)

**Keep in view** · Market seller and customer<br>**Load** · 20 new IDs in three chapters. Rest and resume at each boundary.

## Starting position

The market charged the same packet to two stalls with different names.

The seller recognises both price tags. One records yesterday's price and one records a promise.

> **打折以后多少钱？**<br>
> Giảm giá rồi còn bao nhiêu tiền?<br>
> How much is it after the discount?

Use this exchange at the moment it makes sense. Show each group in action first. Use the table as a separate practice bank with the [shared scoring rules](land-4-plan.md#teaching-every-entry). Read and act, hear without text, then restore the gap later without choices. Give help on any unfamiliar surrounding words.

## 66A · Goods in transit

Read each customer's request and deliver the tea to the correct stall. A mistaken handoff sends a shopping basket back on tiny wheels.

### Group 1 · 市场　生意　商品　货

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk4_0651 | 市场 · shìchǎng | 他们最近正在做市场调查。 | 他们最近正在做＿调查。 |
| hsk4_0645 | 生意 · shēngyi | 这家小店虽然不大，但生意非常好。 | 这家小店虽然不大，但＿非常好。 |
| hsk4_0629 | 商品 · shāngpǐn | 这家超市的商品种类很丰富。 | 这家超市的＿种类很丰富。 |
| hsk4_0308 | 货 · huò | 老板说明天早上就能收到货。 | 老板说明天早上就能收到＿。 |

### Group 2 · 顾客　购买　购物

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk4_0274 | 顾客 · gùkè | 这家饭馆的服务让顾客很满意。 | 这家饭馆的服务让＿很满意。 |
| hsk4_0260 | 购买 · gòumǎi | 很多人习惯在网上购买日常用品。 | 很多人习惯在网上＿日常用品。 |
| hsk4_0261 | 购物 · gòuwù | 周末妈妈喜欢去附近的购物中心。 | 周末妈妈喜欢去附近的＿中心。 |

**Checkpoint** · `rv_s66a_end` · Buyer found.

## 66B · Before the discount

Reconstruct the sequence of high price, discount and lower price. Swap the dates to show why the lowest label need not be the current one.

### Group 1 · 逛　价格　价钱　打折

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk4_0264 | 逛 · guàng | 星期天我和朋友一起去逛街了。 | 星期天我和朋友一起去＿街了。 |
| hsk4_0322 | 价格 · jiàgé | 这件衣服的价格不太贵。 | 这件衣服的＿不太贵。 |
| hsk4_0355 | 价钱 · jiàqián | 我们先问一下这个包的价钱。 | 我们先问一下这个包的＿。 |
| hsk4_0142 | 打折 · dǎzhé | 这家商店周末所有衣服都打折。 | 这家商店周末所有衣服都＿。 |

### Group 2 · 降价　高价　低价

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk4_0331 | 降价 · jiàngjià | 这家超市的水果今天降价了。 | 这家超市的水果今天＿了。 |
| hsk4_0235 | 高价 · gāojià | 不要在网上高价买旧手机。 | 不要在网上＿买旧手机。 |
| hsk4_0156 | 低价 · dījià | 这家店经常用低价吸引顾客。 | 这家店经常用＿吸引顾客。 |

**Checkpoint** · `rv_s66b_end` · Price agreed.

## 66C · Change for Pigsy

Listen for the payment method and return the correct change. A paper coin unfolds into a scale ticket. Let the player decide whether the packet is worth buying.

### Group 1 · 现金　零钱　零花钱

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk4_0799 | 现金 · xiànjīn | 我今天没带现金，能刷卡吗？ | 我今天没带＿，能刷卡吗？ |
| hsk4_0473 | 零钱 · língqián | 不好意思，我身上没有零钱。 | 不好意思，我身上没有＿。 |
| hsk4_0472 | 零花钱 · línghuāqián | 妈妈每个星期都给他一点儿零花钱。 | 妈妈每个星期都给他一点儿＿。 |

### Group 2 · 支付　付　值

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk4_0941 | 支付 · zhīfù | 我用手机支付了午饭钱。 | 我用手机＿了午饭钱。 |
| hsk4_0207 | 付 · fù | 我可以用手机付钱吗？ | 我可以用手机＿钱吗？ |
| hsk4_0935 | 值 · zhí | 这件衣服值两百块钱。 | 这件衣服＿两百块钱。 |

**Checkpoint** · `rv_s66c_end` · Scale ticket recovered.

## Closing scene

The scale ticket says the same packet weighed twice as much on one side of the river.

## Handoff and tests

- **Claim** · In your own checkout create a free branch such as `hsk4/stage-66`. Run `node tools/handover/handover.mjs claim 66 "Your name"` before building. Respect a refusal. Follow [AGENTS.md](../AGENTS.md).
- **Scope** · Suggested module `src/stages/land4stage66.ts`, focused test `tests/integration/land4stage66.spec.ts`. Put `design/stage-66-plan.md` in the first three lines of the module. Use `rv_s66_` for local dialogue and `rv_s66a_`, `rv_s66b_`, `rv_s66c_` for literal step keys. Resolve any clashes against the current board.
- **Entry** · `rv_s65c_end` → `rv_s66a_intro`. Verify the live exit of Stage 65. Test on your branch, then use the handover tool’s turn and connect commands before wiring this transition on main. Preserve older saves.
- **Exit** · `rv_s66c_end` → rv_s67a_intro. Let the Stage 67 owner wire the next link. Keep Rest available.
- **Specific test** · Use play money only. Distinguish exact change from a free choice about value.
- **Regression** · Exercise all three checkpoints with Rest and reload. Check both languages, phone and desktop with checkSight, a guided retry and independent recall for all 20 IDs. Add the incoming path to the normal story test at integration. Run the current build, unit and browser checks and monitor Test game on main.

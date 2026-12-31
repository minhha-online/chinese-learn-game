# Stage 101 · The echo in the wire

[Land 4](land-4-plan.md) · [Handover rules](land-4-plan.md#working-in-parallel) · [Vocabulary](land-4-words.csv) · [Previous](stage-100-plan.md) · [Next](stage-102-plan.md)

**Keep in view** · Operator and Word-Eater<br>**Load** · 20 new IDs in three chapters. Rest and resume at each boundary.

## Starting position

Xiaoman's first question is simple. Why did the machine accept its own echo as a reply? The operator opens the original circuit diagram.

A single ink line connects the loudspeaker to the box marked “reply”. The Word-Eater remembers how it once mistook swallowing a name for having one.

> **机器听到的是自己的声音。**<br>
> Máy nghe thấy chính giọng của nó.<br>
> The machine heard its own voice.

Use this exchange at the moment it makes sense. Show each group in action first. Use the table as a separate practice bank with the [shared scoring rules](land-4-plan.md#teaching-every-entry). Read and act, hear without text, then restore the gap later without choices. Give help on any unfamiliar surrounding words.

## 101A · Cause and effect

Join the cause and consequence with 由于 and 因此. Play the paper circuit forwards. Reversing the clauses makes the receipt appear before the message.

### Group 1 · 原因　由于　因此　引起

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk4_0896 | 原因 · yuányīn | 我到现在还不知道他迟到的原因。 | 我到现在还不知道他迟到的＿。 |
| hsk4_0890 | 由于 · yóuyú | 由于下大雨，航班推迟了两个小时。 | ＿下大雨，航班推迟了两个小时。 |
| hsk4_0864 | 因此 · yīncǐ | 他每天努力练习，因此进步很快。 | 他每天努力练习，＿进步很快。 |
| hsk4_0869 | 引起 · yǐnqǐ | 这篇文章引起了很多人的注意。 | 这篇文章＿了很多人的注意。 |

### Group 2 · 将　使　产生

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk4_0329 | 将 · jiāng | 比赛将于明天上午九点开始。 | 比赛＿于明天上午九点开始。 |
| hsk4_0649 | 使 · shǐ | 老师的鼓励使他重新有了信心。 | 老师的鼓励＿他重新有了信心。 |
| hsk4_0070 | 产生 · chǎnshēng | 她对中国文化产生了兴趣。 | 她对中国文化＿了兴趣。 |

**Checkpoint** · `rv_s101a_end` · Loop isolated.

## 101B · Two voices at once

Identify who sent each signal and which events happened simultaneously. Run the demonstration slowly, then play the same two lines at normal speed. Separate broadcast from reply.

### Group 1 · 由　与　同时　叫作

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk4_0878 | 由 · yóu | 这次活动由王老师负责组织。 | 这次活动＿王老师负责组织。 |
| hsk4_0892 | 与 · yǔ | 我们愿意与你们长期合作。 | 我们愿意＿你们长期合作。 |
| hsk4_0737 | 同时 · tóngshí | 两人几乎同时到了教室。 | 两人几乎＿到了教室。 |
| hsk4_0354 | 叫作 · jiàozuò | 中国有一种动物叫作大熊猫。 | 中国有一种动物＿大熊猫。 |

### Group 2 · 加快　将要　快速

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk4_0324 | 加快 · jiākuài | 快迟到了，我们加快速度吧。 | 快迟到了，我们＿速度吧。 |
| hsk4_0337 | 将要 · jiāngyào | 新年将要到来，大家都很高兴。 | 新年＿到来，大家都很高兴。 |
| hsk4_0443 | 快速 · kuàisù | 这几年城市发展得非常快速。 | 这几年城市发展得非常＿。 |

**Checkpoint** · `rv_s101b_end` · Channels separated.

## 101C · Change one thing

Test the new route with the echo alone, then with a resident's reply. If the tray becomes confused, restore normal speed and inspect each envelope. Only an independent reply lights the receipt.

### Group 1 · 随着　推出　直接

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk4_0706 | 随着 · suízhe | 随着天气变冷，要多穿衣服。 | ＿天气变冷，要多穿衣服。 |
| hsk4_0753 | 推出 · tuīchū | 公司最近推出了新产品。 | 公司最近＿了新产品。 |
| hsk4_0945 | 直接 · zhíjiē | 你有什么问题可以直接问我。 | 你有什么问题可以＿问我。 |

### Group 2 · 乱　正常　改变

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk4_0485 | 乱 · luàn | 你的房间太乱了，快收拾一下吧。 | 你的房间太＿了，快收拾一下吧。 |
| hsk4_0926 | 正常 · zhèngcháng | 手机今天可以正常使用。 | 手机今天可以＿使用。 |
| hsk4_0218 | 改变 · gǎibiàn | 下雨改变了我们的计划。 | 下雨＿了我们的计划。 |

**Checkpoint** · `rv_s101c_end` · Echo rejected.

## Closing scene

The machine finally waits. As night falls, every lamp on the map goes dark except the one beside Xiaoman's home.

## Handoff and tests

- **Claim** · In your own checkout create a free branch such as `hsk4/stage-101`. Run `node tools/handover/handover.mjs claim 101 "Your name"` before building. Respect a refusal. Follow [AGENTS.md](../AGENTS.md).
- **Scope** · Suggested module `src/stages/land4stage101.ts`, focused test `tests/integration/land4stage101.spec.ts`. Put `design/stage-101-plan.md` in the first three lines of the module. Use `rv_s101_` for local dialogue and `rv_s101a_`, `rv_s101b_`, `rv_s101c_` for literal step keys. Resolve any clashes against the current board.
- **Entry** · `rv_s100c_end` → `rv_s101a_intro`. Verify the live exit of Stage 100. Test on your branch, then use the handover tool’s turn and connect commands before wiring this transition on main. Preserve older saves.
- **Exit** · `rv_s101c_end` → rv_s102a_intro. Let the Stage 102 owner wire the next link. Keep Rest available.
- **Specific test** · An echo alone must leave the delivery pending. A later human answer must resolve it exactly once.
- **Regression** · Exercise all three checkpoints with Rest and reload. Check both languages, phone and desktop with checkSight, a guided retry and independent recall for all 20 IDs. Add the incoming path to the normal story test at integration. Run the current build, unit and browser checks and monitor Test game on main.

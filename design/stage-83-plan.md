# Stage 83 · The station that hears itself

[Land 4](land-4-plan.md) · [Handover rules](land-4-plan.md#working-in-parallel) · [Vocabulary](land-4-words.csv) · [Previous](stage-82-plan.md) · [Next](stage-84-plan.md)

**Keep in view** · Reporter and Xiaoman<br>**Load** · 20 new IDs in three chapters. Rest and resume at each boundary.

## Starting position

Behind the river is a microphone labelled “Echo Village Radio”. Its last announcement is still playing.

The presenter asks listeners to answer. An advertisement immediately replies with the same words.

> **这条消息是真的吗？**<br>
> Tin này có thật không?<br>
> Is this message true?

Use this exchange at the moment it makes sense. Show each group in action first. Use the table as a separate practice bank with the [shared scoring rules](land-4-plan.md#teaching-every-entry). Read and act, hear without text, then restore the gap later without choices. Give help on any unfamiliar surrounding words.

## 83A · Find a listener

Separate the reporter's live voice, the ad and the listener message. Route one reply onto the broadcast desk. Wrong routing gives the announcer a sales pitch.

### Group 1 · 广播　收听　听众　记者

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk4_0266 | 广播 · guǎngbō | 爷爷每天早上都听广播新闻。 | 爷爷每天早上都听＿新闻。 |
| hsk4_0682 | 收听 · shōutīng | 爷爷喜欢每天早上收听广播新闻。 | 爷爷喜欢每天早上＿广播新闻。 |
| hsk4_0741 | 听众 · tīngzhòng | 这个节目有很多年轻听众。 | 这个节目有很多年轻＿。 |
| hsk4_0407 | 记者 · jìzhě | 那位记者正在采访一位医生。 | 那位＿正在采访一位医生。 |

### Group 2 · 广告　会员　互联网

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk4_0267 | 广告 · guǎnggào | 电视上正在播一个有趣的广告。 | 电视上正在播一个有趣的＿。 |
| hsk4_0305 | 会员 · huìyuán | 办理会员卡可以打九折。 | 办理＿卡可以打九折。 |
| hsk4_0306 | 互联网 · hùliánwǎng | 现在互联网让生活方便多了。 | 现在＿让生活方便多了。 |

**Checkpoint** · `rv_s83a_end` · Listener channel open.

## 83B · The missing audience

Compare the printed schedule, an offline gathering and a video archive. Follow the fictional site labels without opening a real page. The dates expose a stale clip.

### Group 1 · 网址　网页　网友　网购

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk4_0764 | 网址 · wǎngzhǐ | 你记得那个网站的网址吗？ | 你记得那个网站的＿吗？ |
| hsk4_0762 | 网页 · wǎngyè | 这个网页打不开了。 | 这个＿打不开了。 |
| hsk4_0763 | 网友 · wǎngyǒu | 他经常和网友讨论电影。 | 他经常和＿讨论电影。 |
| hsk4_0760 | 网购 · wǎnggòu | 现在很多年轻人喜欢网购。 | 现在很多年轻人喜欢＿。 |

### Group 2 · 线上　线下　视频

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk4_0801 | 线上 · xiànshàng | 今天下午我们有一次线上会议。 | 今天下午我们有一次＿会议。 |
| hsk4_0802 | 线下 · xiànxià | 周末我们准备参加一个线下活动。 | 周末我们准备参加一个＿活动。 |
| hsk4_0662 | 视频 · shìpín | 我每天晚上都会看中文学习视频。 | 我每天晚上都会看中文学习＿。 |

**Checkpoint** · `rv_s83b_end` · Live recording selected.

## 83C · A borrowed voice

Read the forwarding history and identify the unsupported claim. Use dummy cards for scan and password vocabulary. A verified caller finally speaks through the noise.

### Group 1 · 转发　密码　扫码

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk4_0964 | 转发 · zhuǎnfā | 请你把这条消息转发给同事。 | 请你把这条消息＿给同事。 |
| hsk4_0509 | 密码 · mìmǎ | 我忘记手机的密码了。 | 我忘记手机的＿了。 |
| hsk4_0625 | 扫码 · sǎomǎ | 在这家餐厅，你可以直接扫码点菜。 | 在这家餐厅，你可以直接＿点菜。 |

### Group 2 · 假　信息　判断

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk4_0320 | 假 · jiǎ | 别相信网上的假消息。 | 别相信网上的＿消息。 |
| hsk4_0825 | 信息 · xìnxī | 请确认一下您填写的个人信息。 | 请确认一下您填写的个人＿。 |
| hsk4_0546 | 判断 · pànduàn | 你先仔细判断一下吧。 | 你先仔细＿一下吧。 |

**Checkpoint** · `rv_s83c_end` · Call authenticated.

## Closing scene

The caller is the clinic nurse. Her last weather bulletin was received by every household except the homes beside the river.

## Handoff and tests

- **Claim** · In your own checkout create a free branch such as `hsk4/stage-83`. Run `node tools/handover/handover.mjs claim 83 "Your name"` before building. Respect a refusal. Follow [AGENTS.md](../AGENTS.md).
- **Scope** · Suggested module `src/stages/land4stage83.ts`, focused test `tests/integration/land4stage83.spec.ts`. Put `design/stage-83-plan.md` in the first three lines of the module. Use `rv_s83_` for local dialogue and `rv_s83a_`, `rv_s83b_`, `rv_s83c_` for literal step keys. Resolve any clashes against the current board.
- **Entry** · `rv_s82c_end` → `rv_s83a_intro`. Verify the live exit of Stage 82. Test on your branch, then use the handover tool’s turn and connect commands before wiring this transition on main. Preserve older saves.
- **Exit** · `rv_s83c_end` → rv_s84a_intro. Let the Stage 84 owner wire the next link. Keep Rest available.
- **Specific test** · Use no real accounts or codes. Test a genuine old clip with a misleading new caption.
- **Regression** · Exercise all three checkpoints with Rest and reload. Check both languages, phone and desktop with checkSight, a guided retry and independent recall for all 20 IDs. Add the incoming path to the normal story test at integration. Run the current build, unit and browser checks and monitor Test game on main.

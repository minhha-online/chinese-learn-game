# Stage 84 · The nurse's weather board

[Land 4](land-4-plan.md) · [Handover rules](land-4-plan.md#working-in-parallel) · [Vocabulary](land-4-words.csv) · [Previous](stage-83-plan.md) · [Next](stage-85-plan.md)

**Keep in view** · Clinic nurse and paper puppet<br>**Load** · 20 new IDs in three chapters. Rest and resume at each boundary.

## Starting position

The caller is the clinic nurse. Her last weather bulletin was received by every household except the homes beside the river.

The nurse marks hot days on one chart and body temperatures on another. The broadcaster has been reading them interchangeably.

> **这是体温，不是气温。**<br>
> Đây là thân nhiệt, không phải nhiệt độ không khí.<br>
> That's body temperature, not air temperature.

Use this exchange at the moment it makes sense. Show each group in action first. Use the table as a separate practice bank with the [shared scoring rules](land-4-plan.md#teaching-every-entry). Read and act, hear without text, then restore the gap later without choices. Give help on any unfamiliar surrounding words.

## 84A · Point to the puppet

Listen to the puppet describe its nose, arm or stomach. Place the corresponding label on the body diagram. A wrong tap gives the puppet a second nose.

### Group 1 · 鼻子　胳膊　皮肤　全身

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk4_0040 | 鼻子 · bízi | 我感冒了，鼻子不舒服。 | 我感冒了，＿不舒服。 |
| hsk4_0241 | 胳膊 · gēbo | 我昨天打球时伤了右胳膊。 | 我昨天打球时伤了右＿。 |
| hsk4_0550 | 皮肤 · pífū | 冬天要多喝水，保护皮肤。 | 冬天要多喝水，保护＿。 |
| hsk4_0597 | 全身 · quánshēn | 跑步以后我全身都是汗。 | 跑步以后我＿都是汗。 |

### Group 2 · 肚子　血　心

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk4_0181 | 肚子 · dùzi | 我中午吃得太少了，现在肚子有点儿饿。 | 我中午吃得太少了，现在＿有点儿饿。 |
| hsk4_0812 | 血 · xiě | 他的手受伤了，一直在流血。 | 他的手受伤了，一直在流＿。 |
| hsk4_0814 | 心 · xīn | 听到孩子没事，妈妈的心终于放下了。 | 听到孩子没事，妈妈的＿终于放下了。 |

**Checkpoint** · `rv_s84a_end` · Diagram labelled.

## 84B · Two scales

Read which slip belongs to a checkup and who spoke each recorded line. Match a cough to the spoken report. Medical actions remain offscreen and unscored.

### Group 1 · 体温　体检　大夫　护士

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk4_0729 | 体温 · tǐwēn | 医生先帮他测了体温。 | 医生先帮他测了＿。 |
| hsk4_0739 | 体检 · tǐjiǎn | 我父母每年都会去体检。 | 我父母每年都会去＿。 |
| hsk4_0121 | 大夫 · dàifu | 大夫说他只需要多休息几天。 | ＿说他只需要多休息几天。 |
| hsk4_0316 | 护士 · hùshi | 那位护士对我们非常耐心。 | 那位＿对我们非常耐心。 |

### Group 2 · 打针　咳　咳嗽

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk4_0143 | 打针 · dǎzhēn | 孩子有点儿发烧，医生说需要打针。 | 孩子有点儿发烧，医生说需要＿。 |
| hsk4_0423 | 咳 · ké | 他感冒了，刚刚又咳了两声。 | 他感冒了，刚刚又＿了两声。 |
| hsk4_0430 | 咳嗽 · késou | 我弟弟晚上一直咳嗽。 | 我弟弟晚上一直＿。 |

**Checkpoint** · `rv_s84b_end` · Charts separated.

## 84C · Report it accurately

Relay the speaker's own description of pain or injury. Select the matching quote without deciding a diagnosis. A mismatched quote returns to the nurse for replay.

### Group 1 · 头痛　痛　难受

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk4_0748 | 头痛 · tóutòng | 昨晚没睡好，现在有点儿头痛。 | 昨晚没睡好，现在有点儿＿。 |
| hsk4_0732 | 痛 · tòng | 我的肚子突然很痛。 | 我的肚子突然很＿。 |
| hsk4_0523 | 难受 · nánshòu | 我感冒了，头有点儿难受。 | 我感冒了，头有点儿＿。 |

### Group 2 · 受伤　严重　受不了

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk4_0680 | 受伤 · shòushāng | 他在踢足球的时候不小心受伤了。 | 他在踢足球的时候不小心＿了。 |
| hsk4_0853 | 严重 · yánzhòng | 空气污染的问题越来越严重了。 | 空气污染的问题越来越＿了。 |
| hsk4_0675 | 受不了 · shòubuliǎo | 夏天太热了，我真受不了。 | 夏天太热了，我真＿。 |

**Checkpoint** · `rv_s84c_end` · Report corrected.

## Closing scene

Her missing reports all came from the exercise hall where the old radio relay still works.

## Handoff and tests

- **Claim** · In your own checkout create a free branch such as `hsk4/stage-84`. Run `node tools/handover/handover.mjs claim 84 "Your name"` before building. Respect a refusal. Follow [AGENTS.md](../AGENTS.md).
- **Scope** · Suggested module `src/stages/land4stage84.ts`, focused test `tests/integration/land4stage84.spec.ts`. Put `design/stage-84-plan.md` in the first three lines of the module. Use `rv_s84_` for local dialogue and `rv_s84a_`, `rv_s84b_`, `rv_s84c_` for literal step keys. Resolve any clashes against the current board.
- **Entry** · `rv_s83c_end` → `rv_s84a_intro`. Verify the live exit of Stage 83. Test on your branch, then use the handover tool’s turn and connect commands before wiring this transition on main. Preserve older saves.
- **Exit** · `rv_s84c_end` → rv_s85a_intro. Let the Stage 85 owner wire the next link. Keep Rest available.
- **Specific test** · Use the speaker's severity words only. Never ask the learner to choose treatment.
- **Regression** · Exercise all three checkpoints with Rest and reload. Check both languages, phone and desktop with checkSight, a guided retry and independent recall for all 20 IDs. Add the incoming path to the normal story test at integration. Run the current build, unit and browser checks and monitor Test game on main.

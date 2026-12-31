# Stage 97 · If the line is quiet

[Land 4](land-4-plan.md) · [Handover rules](land-4-plan.md#working-in-parallel) · [Vocabulary](land-4-words.csv) · [Previous](stage-96-plan.md) · [Next](stage-98-plan.md)

**Keep in view** · Rui and radio host<br>**Load** · 20 new IDs in three chapters. Rest and resume at each boundary.

## Starting position

The first station was built to send the sound of rain to children away from home. Somebody later made the sound count as delivery.

Rui connects the jar to the model station. Even with the cable out, the machine insists every village has replied.

> **没收到回复，并不表示没人。**<br>
> Chưa nhận được hồi âm không có nghĩa là không có ai.<br>
> No reply doesn't mean nobody is there.

Use this exchange at the moment it makes sense. Show each group in action first. Use the table as a separate practice bank with the [shared scoring rules](land-4-plan.md#teaching-every-entry). Read and act, hear without text, then restore the gap later without choices. Give help on any unfamiliar surrounding words.

## 97A · Known or possible

Compare a connection test with a guess about why it failed. Choose the actual reading before replaying 要是 and 既然 in different situations. A guess makes the dial flicker.

### Group 1 · 通　也许　恐怕　要是

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk4_0734 | 通 · tōng | 他的电话一直打不通。 | 他的电话一直打不＿。 |
| hsk4_0860 | 也许 · yěxǔ | 也许他路上堵车了，再等等吧。 | ＿他路上堵车了，再等等吧。 |
| hsk4_0437 | 恐怕 · kǒngpà | 现在已经九点了，恐怕来不及了。 | 现在已经九点了，＿来不及了。 |
| hsk4_0855 | 要是 · yàoshi | 要是明天不下雨，我们就去爬山。 | ＿明天不下雨，我们就去爬山。 |

### Group 2 · 既然　尽管　即使

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk4_0400 | 既然 · jìrán | 既然你不想去，那我们就不去了。 | ＿你不想去，那我们就不去了。 |
| hsk4_0390 | 尽管 · jǐnguǎn | 尽管下着雨，他还是准时来了。 | ＿下着雨，他还是准时来了。 |
| hsk4_0402 | 即使 · jíshǐ | 即使明天会下雨，我也要去。 | ＿明天会下雨，我也要去。 |

**Checkpoint** · `rv_s97a_end` · Link tested.

## 97B · Whatever happens

Set a rule that preserves the message regardless of whether anyone answers. Test a silent receiver, a late reply and no connection. Allow natural variants of the universal condition.

### Group 1 · 不管　不论　无论　任何

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk4_0051 | 不管 · bùguǎn | 不管多忙，他每天都会看书。 | ＿多忙，他每天都会看书。 |
| hsk4_0055 | 不论 · búlùn | 不论结果怎样，我们都要试试。 | ＿结果怎样，我们都要试试。 |
| hsk4_0782 | 无论 · wúlùn | 无论多忙，他每天都运动。 | ＿多忙，他每天都运动。 |
| hsk4_0611 | 任何 · rènhé | 如果你有任何问题，随时可以问我。 | 如果你有＿问题，随时可以问我。 |

### Group 2 · 无　无法　只好

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk4_0777 | 无 · wú | 教室里安静得无人说话。 | 教室里安静得＿人说话。 |
| hsk4_0779 | 无法 · wúfǎ | 因为下雨，我们无法出去玩。 | 因为下雨，我们＿出去玩。 |
| hsk4_0942 | 只好 · zhǐhǎo | 外面下大雨，我们只好待在家里。 | 外面下大雨，我们＿待在家里。 |

**Checkpoint** · `rv_s97b_end` · Silence preserved.

## 97C · Wait for evidence

Put a contrast clause after a successful broadcast. Decide whether a reply is confirmed. Mark unknown separately from no and play the missing part of the tape.

### Group 1 · 不必　不过　却

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk4_0045 | 不必 · búbì | 你不必担心，我会准时到的。 | 你＿担心，我会准时到的。 |
| hsk4_0053 | 不过 · búguò | 这件衣服很好看，不过有点儿贵。 | 这件衣服很好看，＿有点儿贵。 |
| hsk4_0600 | 却 · què | 他很想去，却没有时间。 | 他很想去，＿没有时间。 |

### Group 2 · 然而　是否　再说

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk4_0606 | 然而 · rán'ér | 他很努力，然而结果并不理想。 | 他很努力，＿结果并不理想。 |
| hsk4_0653 | 是否 · shìfǒu | 请告诉我你明天是否参加会议。 | 请告诉我你明天＿参加会议。 |
| hsk4_0911 | 再说 · zàishuō | 这件事等明天再说吧。 | 这件事等明天＿吧。 |

**Checkpoint** · `rv_s97c_end` · Third state added.

## Closing scene

With silence marked unknown, a hidden stack of pending addresses appears. Rui needs a plan for visiting them.

## Handoff and tests

- **Claim** · In your own checkout create a free branch such as `hsk4/stage-97`. Run `node tools/handover/handover.mjs claim 97 "Your name"` before building. Respect a refusal. Follow [AGENTS.md](../AGENTS.md).
- **Scope** · Suggested module `src/stages/land4stage97.ts`, focused test `tests/integration/land4stage97.spec.ts`. Put `design/stage-97-plan.md` in the first three lines of the module. Use `rv_s97_` for local dialogue and `rv_s97a_`, `rv_s97b_`, `rv_s97c_` for literal step keys. Resolve any clashes against the current board.
- **Entry** · `rv_s96c_end` → `rv_s97a_intro`. Verify the live exit of Stage 96. Test on your branch, then use the handover tool’s turn and connect commands before wiring this transition on main. Preserve older saves.
- **Exit** · `rv_s97c_end` → rv_s98a_intro. Let the Stage 98 owner wire the next link. Keep Rest available.
- **Specific test** · Repeat all three receiver states. Never mark a delayed acknowledgement as a refusal.
- **Regression** · Exercise all three checkpoints with Rest and reload. Check both languages, phone and desktop with checkSight, a guided retry and independent recall for all 20 IDs. Add the incoming path to the normal story test at integration. Run the current build, unit and browser checks and monitor Test game on main.

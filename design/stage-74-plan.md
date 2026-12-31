# Stage 74 · The child after the bell

[Land 4](land-4-plan.md) · [Handover rules](land-4-plan.md#working-in-parallel) · [Vocabulary](land-4-words.csv) · [Previous](stage-73-plan.md) · [Next](stage-75-plan.md)

**Keep in view** · Teacher and school archivist<br>**Load** · 20 new IDs in three chapters. Rest and resume at each boundary.

## Starting position

The bell is a recording of school roll call. One child's reply has been cut off.

The teacher remembers waiting for the final child to reply. The recording ends precisely when a small hand goes up.

> **点名的时候，她在吗？**<br>
> Lúc điểm danh, bạn ấy có mặt không?<br>
> Was she there at roll call?

Use this exchange at the moment it makes sense. Show each group in action first. Use the table as a separate practice bank with the [shared scoring rules](land-4-plan.md#teaching-every-entry). Read and act, hear without text, then restore the gap later without choices. Give help on any unfamiliar surrounding words.

## 74A · Place the speakers

Follow the classroom dialogue to identify teacher, student and parent. Return each voice to its lesson. An extra teacher starts giving homework to the other teacher.

### Group 1 · 教师　课堂　课程　教学

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk4_0349 | 教师 · jiàoshī | 她毕业后成为了一名中学教师。 | 她毕业后成为了一名中学＿。 |
| hsk4_0431 | 课堂 · kètáng | 大家在课堂上都很认真。 | 大家在＿上都很认真。 |
| hsk4_0426 | 课程 · kèchéng | 这学期的汉语课程很有趣。 | 这学期的汉语＿很有趣。 |
| hsk4_0352 | 教学 · jiàoxué | 这位老师的教学方法很有趣。 | 这位老师的＿方法很有趣。 |

### Group 2 · 教育　师生　家长

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk4_0353 | 教育 · jiàoyù | 父母应该重视孩子的教育。 | 父母应该重视孩子的＿。 |
| hsk4_0665 | 师生 · shīshēng | 这所学校的师生关系非常好。 | 这所学校的＿关系非常好。 |
| hsk4_0364 | 家长 · jiāzhǎng | 星期五下午学校要开家长会。 | 星期五下午学校要开＿会。 |

**Checkpoint** · `rv_s74a_end` · Lesson identified.

## 74B · The cut register

Rebuild the attendance list from enrollment dates, tuition slips and holidays. Find the student whose homework arrives during the break.

### Group 1 · 点名　入学　学院　学费

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk4_0151 | 点名 · diǎnmíng | 上课前，老师先给大家点名。 | 上课前，老师先给大家＿。 |
| hsk4_0622 | 入学 · rùxué | 新生必须按规定办理入学手续。 | 新生必须按规定办理＿手续。 |
| hsk4_0835 | 学院 · xuéyuàn | 我表姐在北京的一所语言学院学习。 | 我表姐在北京的一所语言＿学习。 |
| hsk4_0834 | 学费 · xuéfèi | 新学期开始了，大家要按时交学费。 | 新学期开始了，大家要按时交＿。 |

### Group 2 · 寒假　暑假　功课

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk4_0287 | 寒假 · hánjià | 今年寒假我打算回老家看爷爷。 | 今年＿我打算回老家看爷爷。 |
| hsk4_0688 | 暑假 · shǔjià | 今年暑假我打算去海边旅游。 | 今年＿我打算去海边旅游。 |
| hsk4_0253 | 功课 · gōngkè | 孩子们晚饭后先做功课再睡觉。 | 孩子们晚饭后先做＿再睡觉。 |

**Checkpoint** · `rv_s74b_end` · Student found.

## 74C · Before the lesson

Separate preparing for class, studying alone and teaching oneself. Put the correct notebook beneath the recording spool and a second voice plays.

### Group 1 · 预习　自习　自学

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk4_0909 | 预习 · yùxí | 上课前我们要预习课文。 | 上课前我们要＿课文。 |
| hsk4_0978 | 自习 · zìxí | 晚上我在教室里自习了两个小时。 | 晚上我在教室里＿了两个小时。 |
| hsk4_0981 | 自学 · zìxué | 他工作后一直在自学中文。 | 他工作后一直在＿中文。 |

### Group 2 · 基础　基本　知识

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk4_0367 | 基础 · jīchǔ | 学好拼音能为汉语打好基础。 | 学好拼音能为汉语打好＿。 |
| hsk4_0365 | 基本 · jīběn | 我们已经了解了基本情况。 | 我们已经了解了＿情况。 |
| hsk4_0950 | 知识 · zhīshi | 多读书可以学到很多知识。 | 多读书可以学到很多＿。 |

**Checkpoint** · `rv_s74c_end` · Second track open.

## Closing scene

The child answered in the local way. The clerk heard a different word and struck the name out.

## Handoff and tests

- **Claim** · In your own checkout create a free branch such as `hsk4/stage-74`. Run `node tools/handover/handover.mjs claim 74 "Your name"` before building. Respect a refusal. Follow [AGENTS.md](../AGENTS.md).
- **Scope** · Suggested module `src/stages/land4stage74.ts`, focused test `tests/integration/land4stage74.spec.ts`. Put `design/stage-74-plan.md` in the first three lines of the module. Use `rv_s74_` for local dialogue and `rv_s74a_`, `rv_s74b_`, `rv_s74c_` for literal step keys. Resolve any clashes against the current board.
- **Entry** · `rv_s73c_end` → `rv_s74a_intro`. Verify the live exit of Stage 73. Test on your branch, then use the handover tool’s turn and connect commands before wiring this transition on main. Preserve older saves.
- **Exit** · `rv_s74c_end` → rv_s75a_intro. Let the Stage 75 owner wire the next link. Keep Rest available.
- **Specific test** · Test with shuffled names. A missing recording must never count as proof of absence.
- **Regression** · Exercise all three checkpoints with Rest and reload. Check both languages, phone and desktop with checkSight, a guided retry and independent recall for all 20 IDs. Add the incoming path to the normal story test at integration. Run the current build, unit and browser checks and monitor Test game on main.

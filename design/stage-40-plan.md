# Stage 40 · The class that never graduates

[Land 3](land-3-plan.md) · [AI handoff rules](land-3-plan.md#working-in-parallel) · [Vocabulary](land-3-words.csv) · [Previous](stage-39-plan.md) · [Next](stage-41-plan.md)

**Set** · School gate and blackboard<br>
**Keep in view** · Principal and student messenger<br>
**Load** · 20 new IDs over three chapters. Let the player rest at every chapter boundary.

## Starting position

The sundial points through the school gate. Four years of class photographs are pinned to a single noticeboard.

The same student appears in four different uniforms. She has drawn a small camera in the margin each year. The principal says she graduated long ago.

> **今天有几节课？**<br>
> Hôm nay có mấy tiết học?<br>
> How many lessons are there today?

Use the dialogue above with help when the scene reaches it. Introduce the first group through an action before showing its translation. Play one change of roles or props before the next group. For each row, stage a reading action, a hidden-text listening check and a later unassisted writing turn. Use the [shared scoring rules](land-3-plan.md#teaching-every-entry).

## 40A · Which class

Read grade and class separately, then follow the principal's recorded introductions to seat the pupils. Identical class numbers across grades make a wrong choice seat Pigsy at a tiny desk.

### Group 1 · 校园　校长　班级　年级

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk3_0389 | 校园 · xiàoyuán | 校园很大。 | ＿很大。 |
| hsk3_0390 | 校长 · xiàozhǎng | 校长来了。 | ＿来了。 |
| hsk3_0012 | 班级 · bānjí | 这是我们的班级。 | 这是我们的＿。 |
| hsk3_0281 | 年级 · niánjí | 我上三年级。 | 我上三＿。 |

### Group 2 · 初中　男生　女生

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk3_0068 | 初中 · chūzhōng | 我在读初中。 | 我在读＿。 |
| hsk3_0278 | 男生 · nánshēng | 那个男生在写字。 | 那个＿在写字。 |
| hsk3_0286 | 女生 · nǚshēng | 女生们在看书。 | ＿们在看书。 |

**Checkpoint** · `l3s40a_end` · Register restored.

## 40B · The missing afternoon

Put lessons, dismissal and vacation on a calendar. A note asks for leave on a school day. Move it to the correct date and unlock the homework drawer. Keep dismissal distinct from a holiday.

### Group 1 · 学期　节　放学　放假

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk3_0412 | 学期 · xuéqī | 新学期开始了。 | 新＿开始了。 |
| hsk3_0201 | 节 · jié | 今天有三节课。 | 今天有三＿课。 |
| hsk3_0122 | 放学 · fàngxué | 放学了。 | ＿了。 |
| hsk3_0119 | 放假 · fàngjià | 我们放假了。 | 我们＿了。 |

### Group 2 · 假期　作业　请假

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk3_0200 | 假期 · jiàqī | 假期有几天？ | ＿有几天？ |
| hsk3_0497 | 作业 · zuòyè | 我在写作业。 | 我在写＿。 |
| hsk3_0304 | 请假 · qǐngjià | 我想请假。 | 我想＿。 |

**Checkpoint** · `l3s40b_end` · Leave slip dated.

## 40C · A pencil in the gutter

Hear a passage read from a textbook. Copy the missing note into the notebook by writing 笔. Rub a pencil over the margin to expose the library stamp under the camera drawing.

### Group 1 · 黑板　课本　课文

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk3_0167 | 黑板 · hēibǎn | 请看黑板。 | 请看＿。 |
| hsk3_0233 | 课本 · kèběn | 请打开课本。 | 请打开＿。 |
| hsk3_0236 | 课文 · kèwén | 我在读课文。 | 我在读＿。 |

### Group 2 · 铅笔　笔记　笔记本

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk3_0297 | 铅笔 · qiānbǐ | 这是我的铅笔。 | 这是我的＿。 |
| hsk3_0027 | 笔记 · bǐjì | 请看笔记。 | 请看＿。 |
| hsk3_0029 | 笔记本 · bǐjìběn | 笔记本在书包里。 | ＿在书包里。 |

**Checkpoint** · `l3s40c_end` · Borrower's mark found.

## Closing scene

The student's last homework asks who is missing from a picture of everybody. The answer is tucked inside a library book.

## Handoff and tests

- Claim only Stage 40 in [STATUS.md](../STATUS.md) with your own branch and checkout. Suggested branch `hsk3/stage-40`, module `src/stages/land3stage40.ts`, test `tests/integration/land3stage40.spec.ts`. Reserve `l3s40` for local step and dialogue IDs. Check these proposed names against current main.
- **Entry** · l3s39c_end → `l3s40a_intro`. The incoming owner wires this only after Stage 39 is on main and the latest completed Test game there passes. Use the actual endpoint if it changed.
- **Exit** · `l3s40c_end` → l3s41a_intro. Leave the outgoing link for the Stage 41 owner. Preserve Rest and resume.
- **Specific test** · Check distinct grade and class labels. Use spoken introductions for roles and preserve the stamped notebook on reload.
- **Regression** · Restore each checkpoint on the same save, swap the controls on replay, and check both help languages. Exercise a miss followed by guided recovery and an unaided turn. Use checkSight for the listed actors when visible on phone and desktop. Verify all 20 ID records including the last one. Run the current [repository checks](../AGENTS.md) and add the real incoming transition to the shared story test when connecting.

## As built

- **Module** `src/stages/land3stage40.ts` (steps `l3s40a_*`, `l3s40b_*`, `l3s40c_*`), set and props `src/world/sameclass.ts` (prefix `cg`, place `campus`), lines `data/stages/sameclass_lines.json` (`l3s40_*`), test `tests/integration/land3stage40.spec.ts`. New figures: `principal` and `messenger`.
- **40A** Four doors cross two grades with two classes: a yellow plate for the grade, a blue one for the class, and the name again on the button, so it can be read on a phone. The doors change places for every pupil. A wrong door says whether the grade, the class or both were wrong, and shows Pigsy at a tiny desk.
- **40B** Four leaves of a calendar: Monday with three lessons, Wednesday with two, Friday until noon, Saturday free. 放学 goes to Friday and 放假 to Saturday. The leave slip starts on Saturday and moves to Monday, which opens the homework drawer.
- **40C** A pencil, a notebook, then three rubs over the margin. The step counts for no word and saves nothing: a reload starts it again, and `l3s40c_end` always shows the stamped notebook.
- **The missing pupil** has no name here. Nothing tells who she is.
- **Entry and exit** `l3s40a_intro` is not linked yet: Stage 39's last step must lead to it. `l3s40c_end` has no `next`: Stage 41 links it.
- **Look-alike words** `tests/unit/holds.test.ts` allows 8 for one word, as Stage 34 does, because 学生 now also stands beside 男生 and 女生.
- **Base** The branch holds Stage 29's branch, for the loading of the HSK 3 lists.
- **Checked** The build, 151 unit tests, all of its own browser tests and the story test pass on the branch. Pictures: `production/qa/evidence/stage-40-session-1/`. Not checked by a person: voice, Vietnamese and 20 Hán Việt readings, a real phone.

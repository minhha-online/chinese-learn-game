# Stage 41 · The borrowed ending

[Land 3](land-3-plan.md) · [AI handoff rules](land-3-plan.md#working-in-parallel) · [Vocabulary](land-3-words.csv) · [Previous](stage-40-plan.md) · [Next](stage-42-plan.md)

**Set** · Library desk and a foldout book<br>
**Keep in view** · Librarian and Word-Eater<br>
**Load** · 20 new IDs over three chapters. Let the player rest at every chapter boundary.

## Starting position

The student's last homework asks who is missing from a picture of everybody. The answer is tucked inside a library book.

The last page is missing. Everybody turns to the Word-Eater. It opens its mouth to show that all it has between its teeth is a library card.

> **我来还书。**<br>
> Mình đến trả sách.<br>
> I'm here to return a book.

Use the dialogue above with help when the scene reaches it. Introduce the first group through an action before showing its translation. Play one change of roles or props before the next group. For each row, stage a reading action, a hidden-text listening check and a later unassisted writing turn. Use the [shared scoring rules](land-3-plan.md#teaching-every-entry).

**Audio and save check** · hsk3_0174 huán means return. Preserve hsk1_0067 hái.

## 41A · A word on loan

Borrow a dictionary to look up a character, then hear a request to return it. Match the right volume to the shelf code. A premature return sends the shelf rolling away until the librarian replays the request.

### Group 1 · 图书馆　借　还　字典

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk3_0362 | 图书馆 · túshūguǎn | 图书馆开门了。 | ＿开门了。 |
| hsk3_0202 | 借 · jiè | 我想借书。 | 我想＿书。 |
| hsk3_0174 | 还 · huán | 我来还书。 | 我来＿书。 |
| hsk3_0488 | 字典 · zìdiǎn | 这是我的字典。 | 这是我的＿。 |

### Group 2 · 词典　查　电子书

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk3_0069 | 词典 · cídiǎn | 我在看词典。 | 我在看＿。 |
| hsk3_0050 | 查 · chá | 请查一下。 | 请＿一下。 |
| hsk3_0092 | 电子书 · diànzǐshū | 我喜欢看电子书。 | 我喜欢看＿。 |

**Checkpoint** · `l3s41a_end` · Return slip stamped.

## 41B · One sentence twice

Read the page number and mark one sentence. The librarian asks for it twice. Play the same line twice instead of turning two pages. Rebuild the missing part of the dialogue in the margin.

### Group 1 · 页　句子　句　遍

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk3_0419 | 页 · yè | 请看第一页。 | 请看第一＿。 |
| hsk3_0222 | 句子 · jùzi | 请读这个句子。 | 请读这个＿。 |
| hsk3_0220 | 句 · jù | 请读第一句。 | 请读第一＿。 |
| hsk3_0021 | 遍 · biàn | 请再读一遍。 | 请再读一＿。 |

### Group 2 · 常用　记　对话

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk3_0056 | 常用 · chángyòng | 这是常用的词。 | 这是＿的词。 |
| hsk3_0187 | 记 · jì | 请记下来。 | 请＿下来。 |
| hsk3_0109 | 对话 · duìhuà | 请听对话。 | 请听＿。 |

**Checkpoint** · `l3s41b_end` · Two readings logged.

## 41C · Several endings

Hear two tellings of the school history. Find the common detail under different language labels. The last page folds out of the spine as a programme from a sports day. The Word-Eater stamps its own card.

### Group 1 · 讲　故事　历史

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk3_0194 | 讲 · jiǎng | 你来讲吧。 | 你来＿吧。 |
| hsk3_0159 | 故事 · gùshi | 我爱听故事。 | 我爱听＿。 |
| hsk3_0255 | 历史 · lìshǐ | 我在学历史。 | 我在学＿。 |

### Group 2 · 文化　语言　外语

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk3_0376 | 文化 · wénhuà | 我喜欢中国文化。 | 我喜欢中国＿。 |
| hsk3_0458 | 语言 · yǔyán | 你会几种语言？ | 你会几种＿？ |
| hsk3_0365 | 外语 · wàiyǔ | 我在学外语。 | 我在学＿。 |

**Checkpoint** · `l3s41c_end` · Sports programme open.

## Closing scene

A pencilled arrow points to the last runner. The credit below the finish picture says 林老师, Teacher Lin.

## Handoff and tests

- Claim only Stage 41 in [STATUS.md](../STATUS.md) with your own branch and checkout. Suggested branch `hsk3/stage-41`, module `src/stages/land3stage41.ts`, test `tests/integration/land3stage41.spec.ts`. Reserve `l3s41` for local step and dialogue IDs. Check these proposed names against current main.
- **Entry** · l3s40c_end → `l3s41a_intro`. The incoming owner wires this only after Stage 40 is on main and the latest completed Test game there passes. Use the actual endpoint if it changed.
- **Exit** · `l3s41c_end` → l3s42a_intro. Leave the outgoing link for the Stage 42 owner. Preserve Rest and resume.
- **Specific test** · Use huán for a return and preserve earlier hái. Accept either type of dictionary for a generic lookup and specify the title when one is required.
- **Regression** · Restore each checkpoint on the same save, swap the controls on replay, and check both help languages. Exercise a miss followed by guided recovery and an unaided turn. Use checkSight for the listed actors when visible on phone and desktop. Verify all 20 ID records including the last one. Run the current [repository checks](../AGENTS.md) and add the real incoming transition to the shared story test when connecting.

## As built

- Module `src/stages/land3stage41.ts`, room and props `src/world/library.ts` (props `lb…`), lines `data/stages/library_lines.json` (`l3s41_…`), tests `tests/integration/land3stage41.spec.ts`. The librarian is a new figure in `src/world/models.ts`.
- **41A** · The shelf is matched by the title on the cover, not by a code: a code would need no Chinese. The desk step `l3s41a_desk` takes either dictionary for "I want to look up a character", and only 词典 when that title is asked for. A return that comes too soon sends the shelf rolling off, and the librarian's visitor says the request again.
- **41B** · `l3s41b_aloud`: 请再读一遍 means the sentence that was just read. Turning the page or reading the other sentence is a slip. The board at the back counts the two readings.
- **41C** · `l3s41c_common`: two tellings in one recording, and one detail is in both. The credit under the picture is the last line, 林老师是谁？
- **The second 还** · `还:hsk3_0174` is huán. It has its own record, picture, voice clip and gate question; the record of `hsk1_0067` hái is compared before and after the chapter. The code for two readings of one character is the one of Stages 26 and 34, so that the branches merge without a clash.
- The branch holds Stage 29's branch, because that is where HSK 3 is loaded.
- **When connecting** · `l3s40c_end` must lead on to `l3s41a_intro`. Add the three chapters to `tests/integration/story.spec.ts`. `l3s41c_end` has no `next` yet: Stage 42 adds it.
- **Not checked by a person** · the voice, above all 还 (huán) and 长 (cháng), which the voice program first read as hái and zhǎng; the Vietnamese; 19 Hán Việt readings; a real phone; how hard the two tellings are to hear.

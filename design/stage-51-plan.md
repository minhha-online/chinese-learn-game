# Stage 51 · The line under the picture

[Land 3](land-3-plan.md) · [AI handoff rules](land-3-plan.md#working-in-parallel) · [Vocabulary](land-3-words.csv) · [Previous](stage-50-plan.md) · [Next](stage-52-plan.md)

**Set** · Interview bench and caption press<br>
**Keep in view** · Lin and Word-Eater<br>
**Load** · 20 new IDs over three chapters. Let the player rest at every chapter boundary.

## Starting position

The extra invitation belongs to whoever held the camera. Lin turns it over. On the back is a second blank line for the one who wrote the caption.

The Word-Eater admits it wrote “We are all here” on the birthday photo. It meant to make sure nobody felt left out. Lin asks whether it remembers being in that picture itself.

> **我不但认得你，而且还记得你的名字。**<br>
> Mình không chỉ nhận ra bạn mà còn nhớ tên bạn.<br>
> I recognise you and I remember your name, too.

Use the dialogue above with help when the scene reaches it. Introduce the first group through an action before showing its translation. Play one change of roles or props before the next group. For each row, stage a reading action, a hidden-text listening check and a later unassisted writing turn. Use the [shared scoring rules](land-3-plan.md#teaching-every-entry).

## 51A · Remember me

Sit opposite two speakers. Identify who recognises a face and who understands a relationship. Mixing them up joins the wrong speech bubbles into an enormous moustache. Let the speaker repeat the line.

### Group 1 · 聊　聊天儿　了解　关系

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk3_0250 | 聊 · liáo | 聊一会儿吧。 | ＿一会儿吧。 |
| hsk3_0252 | 聊天儿 · liáotiānr | 我们在聊天儿。 | 我们在＿。 |
| hsk3_0251 | 了解 · liǎojiě | 我想了解你。 | 我想＿你。 |
| hsk3_0153 | 关系 · guānxì | 你们是什么关系？ | 你们是什么＿？ |

### Group 2 · 认得　忘记　明白

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk3_0312 | 认得 · rènde | 你认得我吗？ | 你＿我吗？ |
| hsk3_0369 | 忘记 · wàngjì | 别忘记我。 | 别＿我。 |
| hsk3_0269 | 明白 · míngbai | 我明白了。 | 我＿了。 |

**Checkpoint** · `l3s51a_end` · Names restored.

## 51B · What a caption changes

Read two captions over the same picture. Hear how each affected someone else. Give the microphone to the person whose view was missing. Do not score their opinion as right or wrong.

### Group 1 · 懂得　好多　别人　别的

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk3_0099 | 懂得 · dǒngde | 她懂得照顾别人。 | 她＿照顾别人。 |
| hsk3_0162 | 好多 · hǎoduō | 这里有好多人。 | 这里有＿人。 |
| hsk3_0026 | 别人 · biérén | 请听别人说。 | 请听＿说。 |
| hsk3_0025 | 别的 · biéde | 还有别的吗？ | 还有＿吗？ |

### Group 2 · 其他　受　受到

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk3_0307 | 其他 · qítā | 其他人呢？ | ＿人呢？ |
| hsk3_0334 | 受 · shòu | 他很受欢迎。 | 他很＿欢迎。 |
| hsk3_0337 | 受到 · shòudào | 我受到了大家的欢迎。 | 我＿了大家的欢迎。 |

**Checkpoint** · `l3s51b_end` · Two accounts saved.

## 51C · Both things are true

Keep the images identical, change the caption and find the different consequence. Fit 不但 and 而且 around two compatible statements. Replay a second visit with 又. Ask the Word-Eater what it would write now.

### Group 1 · 影响　一样　不同

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk3_0427 | 影响 · yǐngxiǎng | 天气影响了比赛。 | 天气＿了比赛。 |
| hsk3_0437 | 一样 · yíyàng | 我们的票一样。 | 我们的票＿。 |
| hsk3_0038 | 不同 · bùtóng | 上面的字不同。 | 上面的字＿。 |

### Group 2 · 不但　而且　又

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk3_0039 | 不但 · búdàn | 她不但会唱歌，还会跳舞。 | 她＿会唱歌，还会跳舞。 |
| hsk3_0113 | 而且 · érqiě | 她会唱歌，而且唱得很好。 | 她会唱歌，＿唱得很好。 |
| hsk3_0440 | 又 · yòu | 今天又下雨了。 | 今天＿下雨了。 |

**Checkpoint** · `l3s51c_end` · New caption drafted.

## Closing scene

It writes “Who else would like to join us?” The ink shows through on the back of the letter from the well. Lin asks for a way to answer either yes or no.

## Handoff and tests

- Claim only Stage 51 in [STATUS.md](../STATUS.md) with your own branch and checkout. Suggested branch `hsk3/stage-51`, module `src/stages/land3stage51.ts`, test `tests/integration/land3stage51.spec.ts`. Reserve `l3s51` for local step and dialogue IDs. Check these proposed names against current main.
- **Entry** · l3s50c_end → `l3s51a_intro`. The incoming owner wires this only after Stage 50 is on main and the latest completed Test game there passes. Use the actual endpoint if it changed.
- **Exit** · `l3s51c_end` → l3s52a_intro. Leave the outgoing link for the Stage 52 owner. Preserve Rest and resume.
- **Specific test** · Preserve both accounts when switching captions. Use the Word-Eater's saved name and give the player a neutral fallback if unavailable.
- **Regression** · Restore each checkpoint on the same save, swap the controls on replay, and check both help languages. Exercise a miss followed by guided recovery and an unaided turn. Use checkSight for the listed actors when visible on phone and desktop. Verify all 20 ID records including the last one. Run the current [repository checks](../AGENTS.md) and add the real incoming transition to the shared story test when connecting.

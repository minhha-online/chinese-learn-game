# Stage 48 · The guest nobody announced

[Land 3](land-3-plan.md) · [AI handoff rules](land-3-plan.md#working-in-parallel) · [Vocabulary](land-3-words.csv) · [Previous](stage-47-plan.md) · [Next](stage-49-plan.md)

**Set** · New year stage and ticket booth<br>
**Keep in view** · Visiting student and An<br>
**Load** · 20 new IDs over three chapters. Let the player rest at every chapter boundary.

## Starting position

The office prints an invitation, not an assignment. A visiting student volunteers to take it to Lin at the New Year party.

All the famous guests have been introduced. The student at the back says the quietest guest has already left. A small parcel remains beside the microphone.

> **她一边走一边唱歌。**<br>
> Cô ấy vừa đi vừa hát.<br>
> She walks and sings at the same time.

Use the dialogue above with help when the scene reaches it. Introduce the first group through an action before showing its translation. Play one change of roles or props before the next group. For each row, stage a reading action, a hidden-text listening check and a later unassisted writing turn. Use the [shared scoring rules](land-3-plan.md#teaching-every-entry).

## 48A · The party game

Use the holiday signs to route gifts to the right celebration. Listen to the game instructions. A misplaced gift opens into a long paper chain that leads back to the sender.

### Group 1 · 新年　过节　节日　晚会

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk3_0403 | 新年 · xīnnián | 新年快乐！ | ＿快乐！ |
| hsk3_0158 | 过节 · guòjié | 我们回家过节。 | 我们回家＿。 |
| hsk3_0209 | 节日 · jiérì | 今天是什么节日？ | 今天是什么＿？ |
| hsk3_0372 | 晚会 · wǎnhuì | 晚会开始了。 | ＿开始了。 |

### Group 2 · 礼物　开心　游戏

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk3_0258 | 礼物 · lǐwù | 这是给你的礼物。 | 这是给你的＿。 |
| hsk3_0227 | 开心 · kāixīn | 我很开心。 | 我很＿。 |
| hsk3_0445 | 游戏 · yóuxì | 我们玩游戏吧。 | 我们玩＿吧。 |

**Checkpoint** · `l3s48a_end` · Gift tag found.

## 48B · The wrong celebrity

Match the travellers' own introductions to the destination board. Announce the guest from out of town rather than the celebrity with a similar name. Replay the introductions in reverse order.

### Group 1 · 机会　名人　有名　游客

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk3_0212 | 机会 · jīhuì | 这是个好机会。 | 这是个好＿。 |
| hsk3_0271 | 名人 · míngrén | 他是名人。 | 他是＿。 |
| hsk3_0444 | 有名 · yǒumíng | 这个地方很有名。 | 这个地方很＿。 |
| hsk3_0443 | 游客 · yóukè | 游客来了。 | ＿来了。 |

### Group 2 · 外地　国家　世界

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk3_0363 | 外地 · wàidì | 他来自外地。 | 他来自＿。 |
| hsk3_0157 | 国家 · guójiā | 你去过哪些国家？ | 你去过哪些＿？ |
| hsk3_0333 | 世界 · shìjiè | 世界很大。 | ＿很大。 |

**Checkpoint** · `l3s48b_end` · Student at microphone.

## 48C · Two things at once

The student describes studying abroad and a new hobby. Make the puppet walk while waving, then compare with walking first and waving second. Fill both 一边 gaps in a single scored line.

### Group 1 · 留学　留学生　感兴趣

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk3_0256 | 留学 · liúxué | 我想出国留学。 | 我想出国＿。 |
| hsk3_0257 | 留学生 · liúxuéshēng | 她是留学生。 | 她是＿。 |
| hsk3_0137 | 感兴趣 · gǎn xìngqù | 我对音乐感兴趣。 | 我对音乐＿。 |

### Group 2 · 兴趣　特别　一边

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk3_0401 | 兴趣 · xìngqù | 你有什么兴趣？ | 你有什么＿？ |
| hsk3_0349 | 特别 · tèbié | 今天特别热。 | 今天＿热。 |
| hsk3_0421 | 一边 · yìbiān | 我一边走一边唱歌。 | 我＿走＿唱歌。 |

**Checkpoint** · `l3s48c_end` · Parcel returned.

## Closing scene

The parcel contains a photograph of a ferry. On the back Lin has written that this is where she goes when she wants a quiet hour.

## Handoff and tests

- Claim only Stage 48 in [STATUS.md](../STATUS.md) with your own branch and checkout. Suggested branch `hsk3/stage-48`, module `src/stages/land3stage48.ts`, test `tests/integration/land3stage48.spec.ts`. Reserve `l3s48` for local step and dialogue IDs. Check these proposed names against current main.
- **Entry** · l3s47c_end → `l3s48a_intro`. The incoming owner wires this only after Stage 47 is on main and the latest completed Test game there passes. Use the actual endpoint if it changed.
- **Exit** · `l3s48c_end` → l3s49a_intro. Leave the outgoing link for the Stage 49 owner. Preserve Rest and resume.
- **Specific test** · Show simultaneous and sequential versions using the same motions. Credit the paired expression once. No melody recognition is required.
- **Regression** · Restore each checkpoint on the same save, swap the controls on replay, and check both help languages. Exercise a miss followed by guided recovery and an unaided turn. Use checkSight for the listed actors when visible on phone and desktop. Verify all 20 ID records including the last one. Run the current [repository checks](../AGENTS.md) and add the real incoming transition to the shared story test when connecting.

## As built

- **Module** `src/stages/land3stage48.ts` (steps `l3s48a_*`, `l3s48b_*`, `l3s48c_*`), set and props `src/world/gala.ts` (prefix `gl`, place `gala`), lines `data/stages/gala_lines.json` (`l3s48_*`), test `tests/integration/land3stage48.spec.ts`. New figure: `visitor`, the visiting student. An is there at every beginning and end.
- **The student's name** is 小文 (Tiểu Văn, Xiaowen), so that the celebrity 大文 (Đại Văn, Dawen) differs by one character. 文 stands in no word list by itself; it is drawn from 课文's stroke data.
- **48A** Four gift tables carry their signs in Chinese: 新年, 生日, 晚会, 游戏. The speaker says what a gift is for. A wrong table answers with its own sign, and the gift opens into a paper chain. The tag it pulls out says 林老师的.
- **48B** Four doors: 外地, 名人, 游客, 老师. Three introductions are heard, and then the same ones backwards, in five rounds. Mixing up 大文 and 小文 has an answer of its own.
- **48C** Puppets with the same two motions, at once or one after the other; each has a picture plate, `+` or `→`. 一边 counts for the first and the last line. The line with 先 and 再 counts for no word. The pair of 一边 in the written line counts once.
- **The parcel** is something Lin forgot. The student wraps it up again and asks the player to take it back, so Stage 49 can begin with the ferry.
- **Lin** is spoken of and never seen.
- **Entry and exit** `l3s48a_intro` is not linked yet: Stage 47's last step must lead to it. `l3s48c_end` has no `next`: Stage 49 links it.
- **Voice** `tools/voice/make_voice.py` now gives 外地 its falling 地 and 去过 its light 过.
- **Base** The branch holds Stage 29's branch, for the loading of the HSK 3 lists.
- **Checked** on 2026-12-30: all 161 browser tests of the stage, the unit tests and the story test pass on the branch. Pictures: [stage-48-session-1](../production/qa/evidence/stage-48-session-1/) (`p` phone, `d` desktop). Not checked by a person: the voice, the Vietnamese, the 20 Hán Việt readings and a real phone.

# Stage 44 · A laugh behind the lens

[Land 3](land-3-plan.md) · [AI handoff rules](land-3-plan.md#working-in-parallel) · [Vocabulary](land-3-words.csv) · [Previous](stage-43-plan.md) · [Next](stage-45-plan.md)

**Set** · Photo studio and shadow screen<br>
**Keep in view** · Painter and Word-Eater<br>
**Load** · 20 new IDs over three chapters. Let the player rest at every chapter boundary.

## Starting position

The visitor was Lin. She left the camera at her studio and brought nothing to the hospital except a toothbrush and a picture of home.

The painted family looks miserable. In the recording everyone is laughing. The Word-Eater suspects the painter has been listening to the wrong second.

> **我好像听见她的声音了。**<br>
> Hình như mình nghe thấy giọng cô ấy.<br>
> I think I heard her voice.

Use the dialogue above with help when the scene reaches it. Introduce the first group through an action before showing its translation. Play one change of roles or props before the next group. For each row, stage a reading action, a hidden-text listening check and a later unassisted writing turn. Use the [shared scoring rules](land-3-plan.md#teaching-every-entry).

## 44A · Before the shutter

Position the painter in front of the camera. Read the programme and choose the headphones that play its spoken introduction. Use a tap to advance each still. A false start projects Pigsy's elbow.

### Group 1 · 照相　面前　画家　表演

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk3_0470 | 照相 · zhàoxiàng | 我们照相吧。 | 我们＿吧。 |
| hsk3_0268 | 面前 · miànqián | 他站在我面前。 | 他站在我＿。 |
| hsk3_0173 | 画家 · huàjiā | 她是画家。 | 她是＿。 |
| hsk3_0024 | 表演 · biǎoyǎn | 表演开始了。 | ＿开始了。 |

### Group 2 · 节目　音乐　耳机

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk3_0208 | 节目 · jiémù | 你喜欢哪个节目？ | 你喜欢哪个＿？ |
| hsk3_0431 | 音乐 · yīnyuè | 我在听音乐。 | 我在听＿。 |
| hsk3_0112 | 耳机 · ěrjī | 这是我的耳机。 | 这是我的＿。 |

**Checkpoint** · `l3s44a_end` · Picture and sound paired.

## 44B · Three sounds

Follow a click, a sigh and a laugh. Read the speaker's own description of how she felt and place it on the correct side of the click. Let her correct the painter's first interpretation.

### Group 1 · 耳朵　声音　声　难听

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk3_0111 | 耳朵 · ěrduo | 我的耳朵疼。 | 我的＿疼。 |
| hsk3_0329 | 声音 · shēngyīn | 我听见了你的声音。 | 我听见了你的＿。 |
| hsk3_0325 | 声 · shēng | 请大声说。 | 请大＿说。 |
| hsk3_0280 | 难听 · nántīng | 这个声音很难听。 | 这个声音很＿。 |

### Group 2 · 难过　哭　生气

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk3_0275 | 难过 · nánguò | 她很难过。 | 她很＿。 |
| hsk3_0238 | 哭 · kū | 别哭。 | 别＿。 |
| hsk3_0328 | 生气 · shēngqì | 你生气了吗？ | 你＿了吗？ |

**Checkpoint** · `l3s44b_end` · Voices separated.

## 44C · The unpainted moment

Compare what seems to be happening with what the speaker says. Extend the strip one frame. A hand appears beside the family and a laugh comes from behind the lens.

### Group 1 · 感到　心里　身边

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk3_0138 | 感到 · gǎndào | 我感到很高兴。 | 我＿很高兴。 |
| hsk3_0402 | 心里 · xīnlǐ | 我心里很难过。 | 我＿很难过。 |
| hsk3_0324 | 身边 · shēnbiān | 我在你身边。 | 我在你＿。 |

### Group 2 · 好像　突然　发现

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk3_0165 | 好像 · hǎoxiàng | 他好像在笑。 | 他＿在笑。 |
| hsk3_0361 | 突然 · tūrán | 他突然站起来了。 | 他＿站起来了。 |
| hsk3_0126 | 发现 · fāxiàn | 你发现了什么？ | 你＿了什么？ |

**Checkpoint** · `l3s44c_end` · Extra frame saved.

## Closing scene

An older voice calls Lin “little sister”. Find the woman in the family album who would know the rest of the story.

## Handoff and tests

- Claim only Stage 44 in [STATUS.md](../STATUS.md) with your own branch and checkout. Suggested branch `hsk3/stage-44`, module `src/stages/land3stage44.ts`, test `tests/integration/land3stage44.spec.ts`. Reserve `l3s44` for local step and dialogue IDs. Check these proposed names against current main.
- **Entry** · l3s43c_end → `l3s44a_intro`. The incoming owner wires this only after Stage 43 is on main and the latest completed Test game there passes. Use the actual endpoint if it changed.
- **Exit** · `l3s44c_end` → l3s45a_intro. Leave the outgoing link for the Stage 45 owner. Preserve Rest and resume.
- **Specific test** · Do not score emotion by facial expression alone. Verify the same event order with text assistance and with replayed sound.
- **Regression** · Restore each checkpoint on the same save, swap the controls on replay, and check both help languages. Exercise a miss followed by guided recovery and an unaided turn. Use checkSight for the listed actors when visible on phone and desktop. Verify all 20 ID records including the last one. Run the current [repository checks](../AGENTS.md) and add the real incoming transition to the shared story test when connecting.

## As built (2026-12-30)

- Steps in `src/stages/land3stage44.ts`, the studio and its props in `src/world/studio.ts`, the lines in `data/stages/studio_lines.json`, the tests in `tests/integration/land3stage44.spec.ts`. Local IDs start with `l3s44`, props with `zl`.
- Every chapter: teach, read (T6), hear (T10), write (T8), teach, spot the wrong label (T5), its own task (T10), build a sentence (T6), write from memory (T12), catch Pigsy out (T9). Every word is read, heard and written at least once.
- **44A, match the still:** the studio's loudspeaker announces an item of the programme, and the player shows its still. The stills change places between rounds; a wrong one shows Pigsy's elbow.
- **44B, the shutter:** each line says whether it was before, at or after the photograph, and the player puts it on that part of the tape. Nothing is timed.
- **44C, face and heart:** 好像 tells the face and 心里 the heart, so the four stills need both halves of the sentence. Then the film strip is laid in its order and played.
- In the first writing task every character is written twice, over its guide and then from memory, so the long ones are written in part.
- The voice tool gave 心里 a light second syllable; it now says xīnlǐ, as the word list does.
- **To connect:** let `l3s43c_end` lead on to `l3s44a_intro`, and add the way to `tests/integration/story.spec.ts`. The outgoing link from `l3s44c_end` is Stage 45's. The branch also loads HSK 3 words (`loadLand(3)`) and changes a few shared files; reconcile them with what the stages before it put on `main`.
- **Not checked by a person:** the voice, the Vietnamese and 20 Hán Việt readings, a real phone.

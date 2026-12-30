# Stage 46 · Everyone was there

[Land 3](land-3-plan.md) · [AI handoff rules](land-3-plan.md#working-in-parallel) · [Vocabulary](land-3-words.csv) · [Previous](stage-45-plan.md) · [Next](stage-47-plan.md)

**Set** · Newspaper press and archive screen<br>
**Keep in view** · Editor and Lin's sister<br>
**Load** · 20 new IDs over three chapters. Let the player rest at every chapter boundary.

## Starting position

The newspaper printed a family picture with the words “Everyone was there.” Lin underlined the word “everyone” twice.

The editor has printed the same headline every year. An sets last year's front page beside the class picture. The names are different, but the words underneath never change.

> **我以为大家都来了。**<br>
> Tôi cứ tưởng mọi người đều đã đến.<br>
> I thought everyone had come.

Use the dialogue above with help when the scene reaches it. Introduce the first group through an action before showing its translation. Play one change of roles or props before the next group. For each row, stage a reading action, a hidden-text listening check and a later unassisted writing turn. Use the [shared scoring rules](land-3-plan.md#teaching-every-entry).

## 46A · The ink trail

Read the topic labels and match the website story to the printed report. Drag the original photograph under 根据. A wrong match prints a tiny unrelated sports result in the margin.

### Group 1 · 报纸　新闻　网站　关注

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk3_0016 | 报纸 · bàozhǐ | 我在看报纸。 | 我在看＿。 |
| hsk3_0404 | 新闻 · xīnwén | 今天有什么新闻？ | 今天有什么＿？ |
| hsk3_0371 | 网站 · wǎngzhàn | 这是学校的网站。 | 这是学校的＿。 |
| hsk3_0156 | 关注 · guānzhù | 他很关注这件事。 | 他很＿这件事。 |

### Group 2 · 关于　有关　根据

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk3_0155 | 关于 · guānyú | 这是关于学校的。 | 这是＿学校的。 |
| hsk3_0441 | 有关 · yǒuguān | 这跟他有关。 | 这跟他＿。 |
| hsk3_0146 | 根据 · gēnjù | 这是根据照片画的。 | 这是＿照片画的。 |

**Checkpoint** · `l3s46a_end` · Source established.

## 46B · Heard or seen

Listen to three witnesses. Put 听说 on the rumour and 以为 on a belief later corrected. Replay the sister's direct account before choosing which sentence the press can support.

### Group 1 · 清楚　听说　其实　以为

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk3_0303 | 清楚 · qīngchu | 请说清楚。 | 请说＿。 |
| hsk3_0354 | 听说 · tīngshuō | 我听说他来了。 | 我＿他来了。 |
| hsk3_0306 | 其实 · qíshí | 其实我在家。 | ＿我在家。 |
| hsk3_0435 | 以为 · yǐwéi | 我以为你走了。 | 我＿你走了。 |

### Group 2 · 认为　相信　看来

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk3_0313 | 认为 · rènwéi | 你认为呢？ | 你＿呢？ |
| hsk3_0385 | 相信 · xiāngxìn | 我相信你。 | 我＿你。 |
| hsk3_0228 | 看来 · kànlái | 看来他不在。 | ＿他不在。 |

**Checkpoint** · `l3s46b_end` · Corrections recorded.

## 46C · The second edition

Arrange the event, the first report and the later development by their time phrases. Change the headline to “Who took the picture?” A sheet rolls out with a meeting notice on the reverse.

### Group 1 · 发生　后来　刚才

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk3_0125 | 发生 · fāshēng | 发生了什么？ | ＿了什么？ |
| hsk3_0170 | 后来 · hòulái | 后来她回来了。 | ＿她回来了。 |
| hsk3_0140 | 刚才 · gāngcái | 刚才谁来了？ | ＿谁来了？ |

### Group 2 · 不久　最近　发展

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk3_0041 | 不久 · bùjiǔ | 不久他就来了。 | ＿他就来了。 |
| hsk3_0495 | 最近 · zuìjìn | 你最近好吗？ | 你＿好吗？ |
| hsk3_0127 | 发展 · fāzhǎn | 城市发展很快。 | 城市＿很快。 |

**Checkpoint** · `l3s46c_end` · Question printed.

## Closing scene

The town office has a list of every person invited to the next picture. Someone has signed for the photographer.

## Handoff and tests

- Claim only Stage 46 in [STATUS.md](../STATUS.md) with your own branch and checkout. Suggested branch `hsk3/stage-46`, module `src/stages/land3stage46.ts`, test `tests/integration/land3stage46.spec.ts`. Reserve `l3s46` for local step and dialogue IDs. Check these proposed names against current main.
- **Entry** · l3s45c_end → `l3s46a_intro`. The incoming owner wires this only after Stage 45 is on main and the latest completed Test game there passes. Use the actual endpoint if it changed.
- **Exit** · `l3s46c_end` → l3s47a_intro. Leave the outgoing link for the Stage 47 owner. Preserve Rest and resume.
- **Specific test** · Replay with witnesses reordered. Check evidence rather than whether the player agrees with an opinion.
- **Regression** · Restore each checkpoint on the same save, swap the controls on replay, and check both help languages. Exercise a miss followed by guided recovery and an unaided turn. Use checkSight for the listed actors when visible on phone and desktop. Verify all 20 ID records including the last one. Run the current [repository checks](../AGENTS.md) and add the real incoming transition to the shared story test when connecting.

## As built

- **Module** `src/stages/land3stage46.ts` (steps `l3s46a_*`, `l3s46b_*`, `l3s46c_*`), set and props `src/world/newspaper.ts` (prefix `np`, place `press`), lines `data/stages/newspaper_lines.json` (`l3s46_*`), test `tests/integration/land3stage46.spec.ts`. New figures: `editor` and `linsis` (Lin's sister). If Stage 45 brings its own figure for the sister, keep one of the two when connecting.
- **46A** Four stories of the website go to four printed pages. A wrong page prints a football score. The last one puts the photo over 根据: the claim has a picture, and still no source.
- **46B** Four witnesses and four trays: 听说, 认为, 看见 and 以为. Both the witnesses and the trays change their order at every visit. Only the evidence counts, never the player's view. 看见 is not a word of this stage, so its round counts for no word. Then the sister's account is heard again, and only what she saw can be set in type.
- **46C** Four days on easels, one for each time word. Then the plate goes into the press, two pulls bring the sheet out, and its back is the notice. This step counts for no word and saves nothing: a reload starts it again.
- **The photographer** still has no signature here: only that somebody signed.
- **Entry and exit** `l3s46a_intro` is not linked yet: Stage 45's last step must lead to it. `l3s46c_end` has no `next`: Stage 47 links it.
- **Base** The branch holds Stage 29's branch, for the loading of the HSK 3 lists, and main's change that lets browser tests skip painting (f0c8920).
- **When connecting** `PARTS` in `src/play/cards.ts` gets 最 from Stage 23 and 注 from Stage 32 as well: keep one of each. `tools/voice/make_voice.py` now says 照片 as *piàn*, not *piān*, the same fix as on Stage 30's branch.
- **Checked** The build, 151 unit tests and the voice measurements pass on the branch. All 166 of its own browser tests pass. Pictures: `production/qa/evidence/stage-46-session-1/`. The story test and Stage 29's tests pass too (202). Not checked by a person: voice, Vietnamese and 20 Hán Việt readings, a real phone.

# Stage 45 · Two sisters, one sleeve

[Land 3](land-3-plan.md) · [AI handoff rules](land-3-plan.md#working-in-parallel) · [Vocabulary](land-3-words.csv) · [Previous](stage-44-plan.md) · [Next](stage-46-plan.md)

**Set** · Family album on a kitchen wall<br>
**Keep in view** · Lin's sister and An<br>
**Load** · 20 new IDs over three chapters. Let the player rest at every chapter boundary.

## Starting position

An older voice calls Lin “little sister”. Find the woman in the family album who would know the rest of the story.

The two sisters wore matching coats. They took turns photographing each other. After Lin became the town photographer, one sister stopped appearing in the album.

> **以前，我们一起照相。**<br>
> Ngày trước, hai chị em tôi chụp ảnh cùng nhau.<br>
> We used to take pictures together.

Use the dialogue above with help when the scene reaches it. Introduce the first group through an action before showing its translation. Play one change of roles or props before the next group. For each row, stage a reading action, a hidden-text listening check and a later unassisted writing turn. Use the [shared scoring rules](land-3-plan.md#teaching-every-entry).

## 45A · Who is speaking

Play introductions from the child and the adult. Use kinship terms from each speaker's viewpoint. A mistaken label puts a portrait in the wrong generation and the frame swivels back.

### Group 1 · 阿姨　叔叔　老人　老

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk3_0005 | 阿姨 · āyí | 阿姨来了。 | ＿来了。 |
| hsk3_0343 | 叔叔 · shūshu | 叔叔在家。 | ＿在家。 |
| hsk3_0244 | 老人 · lǎorén | 请让老人先走。 | 请让＿先走。 |
| hsk3_0243 | 老 · lǎo | 他是我的老朋友。 | 他是我的＿朋友。 |

### Group 2 · 年轻　男人　女人

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk3_0282 | 年轻 · niánqīng | 她很年轻。 | 她很＿。 |
| hsk3_0277 | 男人 · nánrén | 那个男人是我爸爸。 | 那个＿是我爸爸。 |
| hsk3_0285 | 女人 · nǚrén | 那个女人是我妈妈。 | 那个＿是我妈妈。 |

**Checkpoint** · `l3s45a_end` · Speakers labelled.

## 45B · One pair twice

Place the two sisters beside the couple who raised them. Use narrated marriage and birth dates to order the photos. Match 爱人 to the speaker's spouse. Appearance never settles a family relationship.

### Group 1 · 大人　姐妹　夫妻　爱人

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk3_0077 | 大人 · dàren | 大人也可以玩。 | ＿也可以玩。 |
| hsk3_0207 | 姐妹 · jiěmèi | 她们是姐妹。 | 她们是＿。 |
| hsk3_0132 | 夫妻 · fūqī | 他们是夫妻。 | 他们是＿。 |
| hsk3_0002 | 爱人 · àiren | 这是我的爱人。 | 这是我的＿。 |

### Group 2 · 结婚　出生　前年

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk3_0205 | 结婚 · jiéhūn | 他们去年结婚了。 | 他们去年＿了。 |
| hsk3_0066 | 出生 · chūshēng | 我在这里出生。 | 我在这里＿。 |
| hsk3_0298 | 前年 · qiánnián | 前年我在中国。 | ＿我在中国。 |

**Checkpoint** · `l3s45b_end` · Family row complete.

## 45C · The dated back

Pin a reference day, then follow 前天 and 后天. Change to a year scale for 前年 and 后年. Restore the older picture under the newer one to find an original newspaper credit.

### Group 1 · 前天　后年　后天

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk3_0299 | 前天 · qiántiān | 前天我去过。 | ＿我去过。 |
| hsk3_0171 | 后年 · hòunián | 后年我上大学。 | ＿我上大学。 |
| hsk3_0172 | 后天 · hòutiān | 后天见。 | ＿见。 |

### Group 2 · 以前　以后　旧

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk3_0432 | 以前 · yǐqián | 我以前住这儿。 | 我＿住这儿。 |
| hsk3_0424 | 以后 · yǐhòu | 以后我来。 | ＿我来。 |
| hsk3_0217 | 旧 · jiù | 这是旧照片。 | 这是＿照片。 |

**Checkpoint** · `l3s45c_end` · Credit uncovered.

## Closing scene

The newspaper printed a family picture with the words “Everyone was there.” Lin underlined the word “everyone” twice.

## Handoff and tests

- Claim only Stage 45 in [STATUS.md](../STATUS.md) with your own branch and checkout. Suggested branch `hsk3/stage-45`, module `src/stages/land3stage45.ts`, test `tests/integration/land3stage45.spec.ts`. Reserve `l3s45` for local step and dialogue IDs. Check these proposed names against current main.
- **Entry** · l3s44c_end → `l3s45a_intro`. The incoming owner wires this only after Stage 44 is on main and the latest completed Test game there passes. Use the actual endpoint if it changed.
- **Exit** · `l3s45c_end` → l3s46a_intro. Leave the outgoing link for the Stage 46 owner. Preserve Rest and resume.
- **Specific test** · Use a fixed calendar anchor across reload. Show both sisters in the same frame before asking which speaker remembers it.
- **Regression** · Restore each checkpoint on the same save, swap the controls on replay, and check both help languages. Exercise a miss followed by guided recovery and an unaided turn. Use checkSight for the listed actors when visible on phone and desktop. Verify all 20 ID records including the last one. Run the current [repository checks](../AGENTS.md) and add the real incoming transition to the shared story test when connecting.

## As built

- **Module** `src/stages/land3stage45.ts` (steps `l3s45a_*`, `l3s45b_*`, `l3s45c_*`), set and props `src/world/album.ts` (prefix `al`, place `album`), lines `data/stages/album_lines.json` (`l3s45_*`), test `tests/integration/land3stage45.spec.ts`. New figure: `linsis`, Lin's elder sister.
- **45A** A voice says who somebody is to Lin, the gold star. Every frame has a family tree with a red dot on its speaker, so the relation decides and not the looks. A wrong frame swings round and says whose words those were. The sister's own frame never speaks, and the last scene says so.
- **45B** Four year pages, 1988 to 1991, and a pin that says 今年. Each photo goes on the year the sister tells. The pin starts on 1990 and then moves to 1991, so the same words point at other pages.
- **45C** The calendar is fixed: today is day 10, this year is 1990. 前天 and 后天 are counted on days, 前年 and 后年 on years. Then the old picture is asked for and lifted at three corners, which shows the newspaper credit. That last step counts for no word and saves nothing: a reload starts it again.
- **Entry and exit** `l3s45a_intro` is not linked yet: Stage 44's last step must lead to it. `l3s45c_end` has no `next`: Stage 46 links it.
- **Voice** 照相 after 不 was read with a wrong tone (*xiāng*). `tools/voice/make_voice.py` now corrects it.
- **Base** The branch holds Stage 29's branch, for the loading of the HSK 3 lists. With it came an older copy of Stage 27's `journey.ts` files, so the handover board shows a clash with Stage 27. Rename nothing: when connecting, take the files that are on `main`. `tests/unit/holds.test.ts` allows 8 look-alike words for one word, as in Stage 40.
- **Checked** On the branch: both builds, 151 unit tests, all of its own browser tests, those of Stage 29 and the story test pass. Pictures: `production/qa/evidence/stage-45-session-1/`. Not checked by a person: voice, Vietnamese and 20 Hán Việt readings, a real phone.

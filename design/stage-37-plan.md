# Stage 37 · The coat with nobody in it

[Land 3](land-3-plan.md) · [AI handoff rules](land-3-plan.md#working-in-parallel) · [Vocabulary](land-3-words.csv) · [Previous](stage-36-plan.md) · [Next](stage-38-plan.md)

**Set** · Tailor's screen and puppet rack<br>
**Keep in view** · Tailor and two cloth cats<br>
**Load** · 20 new IDs over three chapters. Let the player rest at every chapter boundary.

## Starting position

Inside the lid is a tailor's pattern. A person has been cut neatly out of the centre, leaving just two paper shoes.

The tailor can make the missing figure as tall as a house. An spots the flaw. Nobody has asked whose coat it is.

> **这件大衣合适吗？**<br>
> Chiếc áo khoác này có vừa không?<br>
> Does this coat fit?

Use the dialogue above with help when the scene reaches it. Introduce the first group through an action before showing its translation. Play one change of roles or props before the next group. For each row, stage a reading action, a hidden-text listening check and a later unassisted writing turn. Use the [shared scoring rules](land-3-plan.md#teaching-every-entry).

## 37A · A pair with one foot

Read the garment order. Count pairs of shoes by ear. If the player gives a single shoe to each puppet, the pair hop together until reunited.

### Group 1 · 衬衫　大衣　上衣　短裤

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk3_0060 | 衬衫 · chènshān | 这件衬衫很好看。 | 这件＿很好看。 |
| hsk3_0082 | 大衣 · dàyī | 请穿大衣。 | 请穿＿。 |
| hsk3_0322 | 上衣 · shàngyī | 上衣是新的。 | ＿是新的。 |
| hsk3_0107 | 短裤 · duǎnkù | 我想买短裤。 | 我想买＿。 |

### Group 2 · 裙子　鞋　双

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk3_0310 | 裙子 · qúnzi | 这条裙子很长。 | 这条＿很长。 |
| hsk3_0393 | 鞋 · xié | 我的鞋呢？ | 我的＿呢？ |
| hsk3_0341 | 双 · shuāng | 我买了两双。 | 我买了两＿。 |

**Checkpoint** · `l3s37a_end` · Outfit assembled.

## 37B · A very short table

Compare a short sleeve with a low table using 短 and 矮. Try two coloured garments against a measured paper silhouette. Change the fabrics on replay so colour cannot solve the fit.

### Group 1 · 试　合适　短　身高

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk3_0331 | 试 · shì | 我想试一下。 | 我想＿一下。 |
| hsk3_0168 | 合适 · héshì | 大小很合适。 | 大小很＿。 |
| hsk3_0106 | 短 · duǎn | 这条裤子太短了。 | 这条裤子太＿了。 |
| hsk3_0326 | 身高 · shēngāo | 她的身高是一米六。 | 她的＿是一米六。 |

### Group 2 · 矮　黄色　蓝

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk3_0001 | 矮 · ǎi | 这张桌子很矮。 | 这张桌子很＿。 |
| hsk3_0176 | 黄色 · huángsè | 我要黄色的。 | 我要＿的。 |
| hsk3_0242 | 蓝 · lán | 那件是蓝的。 | 那件是＿的。 |

**Checkpoint** · `l3s37b_end` · Sleeve measured.

## 37C · The wrong likeness

Use 胖 and 瘦 only for the two stuffed cats. Change the painted face and hair, then let the tailor criticise a crooked seam. Compare the finished coat with the negative space.

### Group 1 · 头发　脸　胖

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk3_0359 | 头发 · tóufa | 她的头发很长。 | 她的＿很长。 |
| hsk3_0246 | 脸 · liǎn | 请洗脸。 | 请洗＿。 |
| hsk3_0290 | 胖 · pàng | 这只猫很胖。 | 这只猫很＿。 |

### Group 2 · 瘦　像　难看

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk3_0335 | 瘦 · shòu | 那只猫很瘦。 | 那只猫很＿。 |
| hsk3_0382 | 像 · xiàng | 它像我的猫。 | 它＿我的猫。 |
| hsk3_0276 | 难看 · nánkàn | 这张画有点儿难看。 | 这张画有点儿＿。 |

**Checkpoint** · `l3s37c_end` · Paw print revealed.

## Closing scene

The outline fits neither puppet. A tiny paw print in the lining points to the animal park where the owner once worked.

## Handoff and tests

- Claim only Stage 37 in [STATUS.md](../STATUS.md) with your own branch and checkout. Suggested branch `hsk3/stage-37`, module `src/stages/land3stage37.ts`, test `tests/integration/land3stage37.spec.ts`. Reserve `l3s37` for local step and dialogue IDs. Check these proposed names against current main.
- **Entry** · l3s36c_end → `l3s37a_intro`. The incoming owner wires this only after Stage 36 is on main and the latest completed Test game there passes. Use the actual endpoint if it changed.
- **Exit** · `l3s37c_end` → l3s38a_intro. Leave the outgoing link for the Stage 38 owner. Preserve Rest and resume.
- **Specific test** · Test garment length and model height separately. Never ask the player to judge a person's attractiveness or body.
- **Regression** · Restore each checkpoint on the same save, swap the controls on replay, and check both help languages. Exercise a miss followed by guided recovery and an unaided turn. Use checkSight for the listed actors when visible on phone and desktop. Verify all 20 ID records including the last one. Run the current [repository checks](../AGENTS.md) and add the real incoming transition to the shared story test when connecting.

## How it was built

- **Files:** `src/stages/land3stage37.ts` (steps `l3s37a_*`, `l3s37b_*`, `l3s37c_*`), `src/world/puppets.ts` (the workshop and every prop; names start with `tl`), `data/stages/puppet_lines.json` (47 lines), `tests/integration/land3stage37.spec.ts`. The scene is `scenery.now === 'puppets'`.
- **The fitting** (`l3s37b_fit`): a coat fits only by its length, against a red line on the paper figure. The second figure is taller and needs a longer coat. The cloths and the pegs change in every round and on every replay, so a remembered colour or place is no help. A wrong coat costs nothing and says whether it is too short or too long.
- **The likeness** (`l3s37c_like`): a comb and a brush change the hair and the face of a painted puppet until it is like the outline.
- **One shoe is not a pair:** the shelf with a single shoe is there for every call, and choosing it sends a pair hopping.
- 胖 and 瘦 are said only of the two cloth cats. 难看 is said only of a crooked seam, and is never a lie to judge, because that would be a matter of taste.
- The paw print has a scene of its own (`l3s37c_lining`), before the last step, whose card of won words would cover it.
- **Voice:** `tools/voice/make_voice.py` now reads 长 after 很, 不 and 又 as cháng, and 只 after 这, 那 and 两 as zhī. The dictionary read them as zhǎng and zhǐ, in five older clips too (`hsk1_0119_ex`, `hsk1_0201_ex`, `hsk1_0232_ex`, `hsk2_0090_ex`, `rv_two_dogs`); those were made again.
- **When connecting:** link the end of Stage 36 to `l3s37a_intro`, and add the three chapters to the story test. `l3s37c_end` has no way on yet: Stage 38 adds it.
- **For a person to check:** the voice, the Vietnamese, the 20 Hán Việt readings (least sure: 胖 "bàn"), and a real phone.

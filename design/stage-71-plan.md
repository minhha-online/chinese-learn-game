# Stage 71 · A family of postmarks

[Land 4](land-4-plan.md) · [Handover rules](land-4-plan.md#working-in-parallel) · [Vocabulary](land-4-words.csv) · [Previous](stage-70-plan.md) · [Next](stage-72-plan.md)

**Keep in view** · Xiaoman and her grandmother<br>**Load** · 20 new IDs in three chapters. Rest and resume at each boundary.

## Starting position

The badge belonged to Xiaoman's grandmother. Its reverse shows three generations of carriers.

Every carrier in the family signed with a fish. The youngest fish has a small crescent missing from its tail.

> **我们俩都是送信的。**<br>
> Cả hai bà cháu đều đưa thư.<br>
> We both deliver letters.

Use this exchange at the moment it makes sense. Show each group in action first. Use the table as a separate practice bank with the [shared scoring rules](land-4-plan.md#teaching-every-entry). Read and act, hear without text, then restore the gap later without choices. Give help on any unfamiliar surrounding words.

## 71A · Change the narrator

Listen first to the parent and then to the child. Put father and daughter or mother and daughter on the same two-person photograph from the right viewpoint.

### Group 1 · 家庭　父母　父亲　母亲

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk4_0360 | 家庭 · jiātíng | 她来自一个非常幸福的家庭。 | 她来自一个非常幸福的＿。 |
| hsk4_0209 | 父母 · fùmǔ | 周末我常回家看望父母。 | 周末我常回家看望＿。 |
| hsk4_0211 | 父亲 · fùqīn | 我的父亲是一名医生。 | 我的＿是一名医生。 |
| hsk4_0517 | 母亲 · mǔqīn | 周末我回家看望母亲。 | 周末我回家看望＿。 |

### Group 2 · 父女　父子　母女

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk4_0210 | 父女 · fùnǚ | 这对父女的关系非常好。 | 这对＿的关系非常好。 |
| hsk4_0216 | 父子 · fùzǐ | 他们父子俩都很喜欢运动。 | 他们＿俩都很喜欢运动。 |
| hsk4_0515 | 母女 · mǔnǚ | 这对母女长得真像。 | 这对＿长得真像。 |

**Checkpoint** · `rv_s71a_end` · Photographs paired.

## 71B · Three fish

Follow the family introductions across two generations. A swapped grandchild gives both brothers the same badge until the family tree is corrected.

### Group 1 · 母子　孙女　孙子　亲戚

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk4_0518 | 母子 · mǔzǐ | 这对母子正在公园里散步。 | 这对＿正在公园里散步。 |
| hsk4_0708 | 孙女 · sūnnǚ | 爷爷经常接孙女放学。 | 爷爷经常接＿放学。 |
| hsk4_0709 | 孙子 · sūnzi | 周末奶奶去学校看孙子。 | 周末奶奶去学校看＿。 |
| hsk4_0584 | 亲戚 · qīnqi | 春节我们要去看望亲戚。 | 春节我们要去看望＿。 |

### Group 2 · 兄弟　俩　年龄

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk4_0828 | 兄弟 · xiōngdì | 他们两兄弟长得非常像。 | 他们两＿长得非常像。 |
| hsk4_0459 | 俩 · liǎ | 我们俩认识快十年了。 | 我们＿认识快十年了。 |
| hsk4_0534 | 年龄 · niánlíng | 报名这个班没有年龄限制。 | 报名这个班没有＿限制。 |

**Checkpoint** · `rv_s71b_end` · Youngest fish found.

## 71C · The tail mark

Order the badges by dated life events. Hear when the youngest carrier was born and match the commemorative card to her badge. Avoid inferring ages from faces.

### Group 1 · 儿童　少年　青年

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk4_0183 | 儿童 · értóng | 公园里有很多儿童在玩儿。 | 公园里有很多＿在玩儿。 |
| hsk4_0634 | 少年 · shàonián | 少年时期是学习新知识的好时候。 | ＿时期是学习新知识的好时候。 |
| hsk4_0581 | 青年 · qīngnián | 很多青年喜欢来这个城市工作。 | 很多＿喜欢来这个城市工作。 |

### Group 2 · 中年　老年　生

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk4_0958 | 中年 · zhōngnián | 他是一位热心的中年人。 | 他是一位热心的＿人。 |
| hsk4_0456 | 老年 · lǎonián | 很多老年人喜欢早上在公园散步。 | 很多＿人喜欢早上在公园散步。 |
| hsk4_0643 | 生 · shēng | 王阿姨上个月生了一个可爱的女儿。 | 王阿姨上个月＿了一个可爱的女儿。 |

**Checkpoint** · `rv_s71c_end` · Birthday mark dated.

## Closing scene

Grandmother invites everyone to the anniversary dinner where the old route was last announced.

## Handoff and tests

- **Claim** · In your own checkout create a free branch such as `hsk4/stage-71`. Run `node tools/handover/handover.mjs claim 71 "Your name"` before building. Respect a refusal. Follow [AGENTS.md](../AGENTS.md).
- **Scope** · Suggested module `src/stages/land4stage71.ts`, focused test `tests/integration/land4stage71.spec.ts`. Put `design/stage-71-plan.md` in the first three lines of the module. Use `rv_s71_` for local dialogue and `rv_s71a_`, `rv_s71b_`, `rv_s71c_` for literal step keys. Resolve any clashes against the current board.
- **Entry** · `rv_s70c_end` → `rv_s71a_intro`. Verify the live exit of Stage 70. Test on your branch, then use the handover tool’s turn and connect commands before wiring this transition on main. Preserve older saves.
- **Exit** · `rv_s71c_end` → rv_s72a_intro. Let the Stage 72 owner wire the next link. Keep Rest available.
- **Specific test** · Retell the family links from the other speaker. Keep the named relatives fixed.
- **Regression** · Exercise all three checkpoints with Rest and reload. Check both languages, phone and desktop with checkSight, a guided retry and independent recall for all 20 IDs. Add the incoming path to the normal story test at integration. Run the current build, unit and browser checks and monitor Test game on main.

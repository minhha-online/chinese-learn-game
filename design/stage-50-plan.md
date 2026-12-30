# Stage 50 · A class of twenty-one

[Land 3](land-3-plan.md) · [AI handoff rules](land-3-plan.md#working-in-parallel) · [Vocabulary](land-3-words.csv) · [Previous](stage-49-plan.md) · [Next](stage-51-plan.md)

**Set** · Classroom and counting frame<br>
**Keep in view** · Lin and the principal<br>
**Load** · 20 new IDs over three chapters. Let the player rest at every chapter boundary.

## Starting position

Lin takes the ticket. “You invited the photographer. Did anyone count the one holding the invitation?” She asks the player to bring it to the old classroom.

There are twenty desks, twenty faces and twenty-one invitations. Pigsy counts his own ears twice before Lin asks him to turn the photo over.

> **除了他们，还有谁？**<br>
> Ngoài họ ra còn ai nữa?<br>
> Who else is there besides them?

Use the dialogue above with help when the scene reaches it. Introduce the first group through an action before showing its translation. Play one change of roles or props before the next group. For each row, stage a reading action, a hidden-text listening check and a later unassisted writing turn. Use the [shared scoring rules](land-3-plan.md#teaching-every-entry).

## 50A · A sensible mistake

Revisit the class register and count people, then seats. Ask a different question about the same image. A wrong answer makes a spare desk appear under the teacher. Lift it to try again.

### Group 1 · 数学　复习　回答　认真

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk3_0344 | 数学 · shùxué | 我喜欢数学。 | 我喜欢＿。 |
| hsk3_0134 | 复习 · fùxí | 我在复习。 | 我在＿。 |
| hsk3_0180 | 回答 · huídá | 请回答。 | 请＿。 |
| hsk3_0314 | 认真 · rènzhēn | 她学习很认真。 | 她学习很＿。 |

### Group 2 · 聪明　难　容易

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk3_0070 | 聪明 · cōngmíng | 他很聪明。 | 他很＿。 |
| hsk3_0273 | 难 · nán | 第一题很难。 | 第一题很＿。 |
| hsk3_0316 | 容易 · róngyì | 这个很容易。 | 这个很＿。 |

**Checkpoint** · `l3s50a_end` · Two totals written.

## 50B · Almost everybody

Use a full row and a row with one empty space. Compare the exact count with 大概 and 几乎. Give a labelled reference for 更. Accept a reasonable estimate when the question asks for one.

### Group 1 · 简单　更　比较　挺

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk3_0193 | 简单 · jiǎndān | 问题很简单。 | 问题很＿。 |
| hsk3_0145 | 更 · gèng | 今天更冷。 | 今天＿冷。 |
| hsk3_0028 | 比较 · bǐjiào | 这条路比较近。 | 这条路＿近。 |
| hsk3_0353 | 挺 · tǐng | 这本书挺好。 | 这本书＿好。 |

### Group 2 · 一般　大概　几乎

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk3_0420 | 一般 · yìbān | 我一般七点起床。 | 我＿七点起床。 |
| hsk3_0071 | 大概 · dàgài | 大概有十个人。 | ＿有十个人。 |
| hsk3_0211 | 几乎 · jīhū | 我几乎每天都来。 | 我＿每天都来。 |

**Checkpoint** · `l3s50b_end` · Estimate beside exact count.

## 50C · Both ends included

Set a rule for 十岁以上 and another for 十岁以下. Put the ten-year-old on the common boundary in separate trials. Count everyone except the seated pupils. Write the remaining name in pencil.

### Group 1 · 以上　以下　以外

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk3_0433 | 以上 · yǐshàng | 十岁以上可以参加。 | 十岁＿可以参加。 |
| hsk3_0436 | 以下 · yǐxià | 十岁以下可以参加。 | 十岁＿可以参加。 |
| hsk3_0434 | 以外 · yǐwài | 学校以外还有什么地方？ | 学校＿还有什么地方？ |

### Group 2 · 除了　比如　用

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk3_0064 | 除了 · chúle | 除了我还有谁？ | ＿我还有谁？ |
| hsk3_0035 | 比如 · bǐrú | 比如这张照片。 | ＿这张照片。 |
| hsk3_0439 | 用 · yòng | 请用铅笔。 | 请＿铅笔。 |

**Checkpoint** · `l3s50c_end` · Twenty-first person counted.

## Closing scene

The extra invitation belongs to whoever held the camera. Lin turns it over. On the back is a second blank line for the one who wrote the caption.

## Handoff and tests

- Claim only Stage 50 in [STATUS.md](../STATUS.md) with your own branch and checkout. Suggested branch `hsk3/stage-50`, module `src/stages/land3stage50.ts`, test `tests/integration/land3stage50.spec.ts`. Reserve `l3s50` for local step and dialogue IDs. Check these proposed names against current main.
- **Entry** · l3s49c_end → `l3s50a_intro`. The incoming owner wires this only after Stage 49 is on main and the latest completed Test game there passes. Use the actual endpoint if it changed.
- **Exit** · `l3s50c_end` → l3s51a_intro. Leave the outgoing link for the Stage 51 owner. Preserve Rest and resume.
- **Specific test** · Test both inclusive boundaries independently and reject a demand for an exact number after an approximate prompt.
- **Regression** · Restore each checkpoint on the same save, swap the controls on replay, and check both help languages. Exercise a miss followed by guided recovery and an unaided turn. Use checkSight for the listed actors when visible on phone and desktop. Verify all 20 ID records including the last one. Run the current [repository checks](../AGENTS.md) and add the real incoming transition to the shared story test when connecting.

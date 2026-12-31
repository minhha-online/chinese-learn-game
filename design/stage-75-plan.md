# Stage 75 · Two ways to say home

[Land 4](land-4-plan.md) · [Handover rules](land-4-plan.md#working-in-parallel) · [Vocabulary](land-4-words.csv) · [Previous](stage-74-plan.md) · [Next](stage-76-plan.md)

**Keep in view** · Translator and archivist<br>**Load** · 20 new IDs in three chapters. Rest and resume at each boundary.

## Starting position

The child answered in the local way. The clerk heard a different word and struck the name out.

The class used a local nickname for the village. The translator draws a fish on the blackboard instead of crossing anything out.

> **这两种说法有什么区别？**<br>
> Hai cách nói này khác nhau thế nào?<br>
> How do these two expressions differ?

Use this exchange at the moment it makes sense. Show each group in action first. Use the table as a separate practice bank with the [shared scoring rules](land-4-plan.md#teaching-every-entry). Read and act, hear without text, then restore the gap later without choices. Give help on any unfamiliar surrounding words.

## 75A · Two scripts

Compare a spoken introduction with its written version. Place the missing place label on the correct drawing. An incorrect label gives a fish the school desk.

### Group 1 · 普通话　口语　听力　语法

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk4_0561 | 普通话 · pǔtōnghuà | 她的普通话说得很标准。 | 她的＿说得很标准。 |
| hsk4_0439 | 口语 · kǒuyǔ | 她每天都跟中国朋友练习口语。 | 她每天都跟中国朋友练习＿。 |
| hsk4_0740 | 听力 · tīnglì | 我每天练习半小时听力。 | 我每天练习半小时＿。 |
| hsk4_0904 | 语法 · yǔfǎ | 这个句子的语法很清楚。 | 这个句子的＿很清楚。 |

### Group 2 · 词语　文字　翻译

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk4_0101 | 词语 · cíyǔ | 请解释一下这个词语的意思。 | 请解释一下这个＿的意思。 |
| hsk4_0776 | 文字 · wénzì | 这本书的文字很简单。 | 这本书的＿很简单。 |
| hsk4_0196 | 翻译 · fānyì | 你能帮我把这段话翻译成中文吗？ | 你能帮我把这段话＿成中文吗？ |

**Checkpoint** · `rv_s75a_end` · Voices paired.

## 75B · Give an example

Listen to a fluent reply and pick an example of what the child meant. Let the translator explain the same thing in a different sentence.

### Group 1 · 交流　流利　答　答案

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk4_0347 | 交流 · jiāoliú | 大家经常在一起交流学习经验。 | 大家经常在一起＿学习经验。 |
| hsk4_0480 | 流利 · liúlì | 她的英语说得非常流利。 | 她的英语说得非常＿。 |
| hsk4_0111 | 答 · dá | 他答对了老师问的所有问题。 | 他＿对了老师问的所有问题。 |
| hsk4_0113 | 答案 · dá'àn | 请把你的答案写在纸上。 | 请把你的＿写在纸上。 |

### Group 2 · 举例　例如　例子

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk4_0415 | 举例 · jǔlì | 你能举例说明一下吗？ | 你能＿说明一下吗？ |
| hsk4_0477 | 例如 · lìrú | 我喜欢运动，例如跑步和游泳。 | 我喜欢运动，＿跑步和游泳。 |
| hsk4_0484 | 例子 · lìzi | 老师举了一个很容易懂的例子。 | 老师举了一个很容易懂的＿。 |

**Checkpoint** · `rv_s75b_end` · Meaning confirmed.

## 75C · Only a nickname

Move 仅 and 仅仅 in complete captions to reveal what is limited. Join the two names to the same house without deleting either.

### Group 1 · 解释　理解　仅

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk4_0372 | 解释 · jiěshì | 你能再解释一遍这个问题吗？ | 你能再＿一遍这个问题吗？ |
| hsk4_0468 | 理解 · lǐjiě | 谢谢你一直这么理解我。 | 谢谢你一直这么＿我。 |
| hsk4_0380 | 仅 · jǐn | 从这里走路仅需要五分钟。 | 从这里走路＿需要五分钟。 |

### Group 2 · 仅仅　区别　说法

| ID | Target | Read and hear | Recall |
|---|---|---|---|
| hsk4_0395 | 仅仅 · jǐnjǐn | 他来中国仅仅三个月，汉语就不错了。 | 他来中国＿三个月，汉语就不错了。 |
| hsk4_0598 | 区别 · qūbié | 这两个词有什么区别？ | 这两个词有什么＿？ |
| hsk4_0694 | 说法 · shuōfǎ | 我不太同意他的这种说法。 | 我不太同意他的这种＿。 |

**Checkpoint** · `rv_s75c_end` · Alias restored.

## Closing scene

The original name survives on an exam form filed by the child years later.

## Handoff and tests

- **Claim** · In your own checkout create a free branch such as `hsk4/stage-75`. Run `node tools/handover/handover.mjs claim 75 "Your name"` before building. Respect a refusal. Follow [AGENTS.md](../AGENTS.md).
- **Scope** · Suggested module `src/stages/land4stage75.ts`, focused test `tests/integration/land4stage75.spec.ts`. Put `design/stage-75-plan.md` in the first three lines of the module. Use `rv_s75_` for local dialogue and `rv_s75a_`, `rv_s75b_`, `rv_s75c_` for literal step keys. Resolve any clashes against the current board.
- **Entry** · `rv_s74c_end` → `rv_s75a_intro`. Verify the live exit of Stage 74. Test on your branch, then use the handover tool’s turn and connect commands before wiring this transition on main. Preserve older saves.
- **Exit** · `rv_s75c_end` → rv_s76a_intro. Let the Stage 76 owner wire the next link. Keep Rest available.
- **Specific test** · Accept both expressions where valid. Test meaning, never accent or spoken production.
- **Regression** · Exercise all three checkpoints with Rest and reload. Check both languages, phone and desktop with checkSight, a guided retry and independent recall for all 20 IDs. Add the incoming path to the normal story test at integration. Run the current build, unit and browser checks and monitor Test game on main.

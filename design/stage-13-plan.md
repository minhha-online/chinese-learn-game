# Stage 13, The Night School: plan and notes

It goes straight on from the end of Stage 12 (`design/stage-12-plan.md`, step `sc_end`), where the Word-Eater stands under a lit window and hears children read aloud. The title and the 18 words come from the plan of ten stages (`design/stage-9-plan.md`). The story below was written in this session.

## The idea

The Word-Eater has eaten characters by the thousand and is still hungry. Here it learns the other way to have a word: a word one reads is not used up, and everybody else may have it too.
It wants to go to school and does not dare to ask. In its first lesson the old habit wins: it eats the page a girl has just written. 它是大问题！ says the class. 问题 means a problem and also a question, and the teacher uses both: 它不是问题，它是同学。 Then it asks its first question, 这是什么字？, and hears 好问题！
The school owns one book, and the last pages of it are missing. The tailor comes in with something under her arm. In Stage 12 she kept the rags of paper that the Word-Eater used to wear: 这是你的衣服，也是一本书。 It reads the page it wore over its heart for years without knowing what it said: 我们都是同学。

What the words are for is what happens: 上学 is a wish it never dared to say; 问题 is what it is called, and then what it has; 第三本 and 三本 are two different things to ask of a shelf; 读 is what it does at last with words instead of 吃. It is a night school, so grown-ups learn there as well: nobody is too old, or too late, to be a 学生. In the end that includes the player.

The story, the goal and the ending are the same for everybody. Speaking is never needed.

## The three chapters

| Chapter 1, under the lit window (学校 学生 老师 同学 上学 学习) | Skill |
|---|---|
| 上班 is known. So who is on the way to 上学? | read, a first guess |
| Writes 生, 老, 师 and a part of 校 | taught |
| New signs at the gate: one hangs over the wrong one | read |
| People come to the gate: whom or what are they looking for? | listen |
| Writes 同, 习 and a part of 学 | taught |
| Asks 你想上学吗？, and tells the teacher 它想学习 | read |
| 师, 生 and 同 run about | read |
| The nameplates at the door: 学校, 老师, 学生 | write |
| Pigsy says who is who | listen |
| 我想上学。 and the door opens | story |

| Chapter 2, the first lesson (课 上课 下课 写 汉字 问题) | Skill |
|---|---|
| Writes 写, 汉 and a part of 课 | taught |
| 下班 is known. So where is it 下课? | read, a first guess |
| The timetable: one sign is wrong | read |
| Rings the bell and follows the teacher's call | listen |
| 写一个汉字, and not 吃一个汉字 | read |
| Writes 问 and a part of 题 | taught |
| The copybook: 写, 汉, 问, 题, first over a guide, then from memory | write |
| Pigsy in class | listen |
| It eats a page. 它是大问题！ — 它不是问题，它是同学。 | story |
| Writes the page again: 同, 课, 汉 | write |
| Raises its paw: 我有问题 | read |
| 这是什么字？ — 好问题！ | story |

| Chapter 3, the book with no end (第 本 读 读书 汉语 中文) | Skill |
|---|---|
| Writes 本 and parts of 第 and 读 | taught |
| 读 and 书 are known. Who is 读书? | read, a first guess |
| 第三本, or 三本? 第二本, or 两本? | listen |
| Writes 文, 语 and 书 | taught |
| Signs on the shelf, and which book is 中文 | read |
| 读这本书, and then 我们学习汉语 | read |
| New labels for the old book: 第, 本, 读, 文 | write |
| Pigsy and the books | listen |
| The last pages are gone. The tailor brings them back | story |
| Reads the page: 我们都是同学 | read |
| 你也是我的同学。 | story |

It ends with the homework on the board, 你想做什么？, which leads to Stage 14, Who will you become?

## Support

As in Stages 9 to 12 (`src/game/skill.ts`), fitted anew at the start of each chapter, skill by skill:
- Listening: only what is wanted; or what is not wanted and what is, in one sentence.
- Writing: a part of the character for who struggles, all of it for the others. Characters of ten strokes and more are written in part by everybody.
- Whoever has the sound off reads the line in every listening scene.

## Choices made while building

- Never against each other, here or at the Morning Gate: 汉语 with 中文; 学习 with 学, 读书, 上学 and 上课; 上学 with 上课 and 读书; 课 with 上课; 学生 with 同学, 孩子 and 小朋友; 同学 with 朋友 and 小朋友; 汉字 with 字 and 中文; 本 with 书 and 个; 问题 with 问; 读 with 看 and 读书.
- 第 and 弟 sound the same. No listening scene has a 弟弟 in it, and 第 is heard only against its absence: 第三本, 三本.
- 学习汉字 and 写汉语 are good Chinese or nearly so, and are never offered as wrong answers.
- 汉语 is what one speaks, 中文 the language, written too. They are taught as one thing with two names.
- Step prefixes in use now: also ta, tb, tc. Lines begin with `ns_`.
- The classroom is one more scenery of the same meadow place (`src/world/school.ts`).
- A long line of a story scene may be told to break only at its comma (`clauses` in a step): on a phone 问题 and 衣服 were cut in two, just where the word mattered.
- The key V on the first screen of the trial goes straight to Stage 13.

## Found while testing

- Two people in one picture can hold a book now; there was only one book for everybody.
- A desk in front of the Word-Eater hid its mouth, and the player stood in front of the teacher at the shelves and of the Word-Eater at the bell.
- Four shelves in a row were cut off at both edges of a phone, and one counts from the left there.
- In 写一个汉字 a slip was put down to 一个, which is no word of the list: the step has to name the word of each row (`about`).
- 课 and 读 were taught and then never tested on their own.
- The name over the panel fell back to the old villager after the last answer of a listening scene. `name` must not become empty where the speaker is no one of the five.
- With six more beginnings and ends, one test that visits all of them ran out of time. The story test now takes three chapters at a time, and a new stage gets its own part by itself.
- On a phone with a slightly taller font, the text of `tc_tailor` covered the tailor and the Word-Eater. GitHub's machine found it, this one had 36 pixels left. Everybody stands higher there now; the other scenes have 60 or more.

## In the one story

- `sc_end` leads on to `ta_intro`, also for a player whose save already waits there. Each chapter begins and ends with “Nghỉ, về làng”, and the old villager by the well leads back to where the story was left.
- After `tc_end` the story waits. Stage 14 begins where `tc_end` gets its `next`.
- `tests/integration/story.spec.ts` plays the three chapters on the normal save.

## Not checked

- The voice clips were compared with the written tones by a tool, not listened to by a person. The same goes for the feel on a real phone.
- The 18 new Hán Việt readings and the Vietnamese lines were not read by a second person.
- With a person: how long and how hard a chapter is, and whether 它不是问题，它是同学 and the last page move anybody.
- The trial page is 14.0 MB of the 16 MB it may have, and a stage adds about 2 MB. It is full after one or two more stages.

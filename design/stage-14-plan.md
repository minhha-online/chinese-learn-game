# Stage 14, Who Will You Become?: plan and notes

It goes straight on from the end of Stage 13 (`design/stage-13-plan.md`, step `tc_end`), where the homework is one question, 你想做什么？, and the Word-Eater has never thought further than its next meal. The title and the 16 words come from the plan of ten stages (`design/stage-9-plan.md`). The story below was written in this session.

## The idea

To say what it wants to become, the Word-Eater first has to find out what it is. It is a 小学生, older than the hills and on the smallest stool. It is one year old, counted from the day it was given a name. And it can do one thing that is not eating: 我会写字. For years it gnawed the signs off people's doors; now it takes a job writing them back. Then it asks the player the teacher's question.

The story, the goal and the ending are the same for everybody. Speaking is never needed.

## The three chapters

| Chapter 1, three schools (小学 小学生 中学 中学生 大学 大学生) | Skill |
|---|---|
| 小 and 学 are known. So whose is a 小学? | read, a first guess |
| Writes 小, 中, 大 | taught |
| Each pupil wears a sign, and one is wrong | read |
| Who is speaking? 我是中学生。 | listen |
| Tells the teacher 它是小学生 | read |
| Signs at the three gates, from memory | write |
| Pigsy introduces the students | listen |
| 我是小学生！ | story |

| Chapter 2, how old are you? (年 今年 去年 明年 岁) | Skill |
|---|---|
| 你几岁？ It has never counted | story |
| Writes 年, 今, 去 | taught |
| 明天 is known. So which board is 明年? | read, a first guess |
| A line of time, ← ● →: one sign is wrong | read |
| Which year does the sentence speak of? | listen |
| Writes the moon of 明, and 岁 | taught |
| 它今年一岁 | read |
| The calendar, from memory | write |
| Who tells their true age? | listen |
| 我今年一岁！ | story |

| Chapter 3, what can you do? (国 中国 工作 公司 会) | Skill |
|---|---|
| 你会做什么？ | story |
| Writes 工, 公, 司 and part of 作 | taught |
| 中 is known. So what is 中国? | read, a first guess |
| Writes part of 国, and 会 | taught |
| New signs in the lane: one is wrong | read |
| Where to, and for what? | listen |
| 我会写字 | read |
| The street's signs, from memory | write |
| Pigsy wants a job | listen |
| 我想工作！ and then: 你想做什么？ | story |

It ends with a cough from out on the meadow, which leads to Stage 15, The sick dragon (`design/stage-15-plan.md`). The ending does not say who coughs: Stage 15 opens by finding out.

## Support

As in Stages 9 to 13 (`src/game/skill.ts`), fitted anew at the start of each chapter.

## Choices made while building

- The years are three boards marked ← (gone), ● (now) and → (to come): a year cannot be pictured otherwise.
- The three schools are told apart by the size of who learns there.
- Never against each other, here or at the Morning Gate: 年 with 今年, 明年, 去年 and 岁; 国 with 中国; 工作 with 上班; 公司 with 商店; 会 with 想.
- Step prefixes in use now: also ua, ub, uc. Lines begin with `gr_`.
- The key T on the first screen of the trial goes straight to Stage 14.
- New scenery: a tall office house and a map on a stand (`src/world/school.ts`).

## Not checked

- The voice clips were not listened to by a person. The same goes for the feel on a real phone.
- The 16 new Hán Việt readings and the Vietnamese lines were not read by a second person.
- With a person: how long and how hard a chapter is.

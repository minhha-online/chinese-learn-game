# Stage 16, The Broken Clock: plan and notes

It goes straight on from the end of Stage 15 (`design/stage-15-plan.md`, step `dc_end`), where the dragon's last sneeze stops the big clock of the village. The title and the 15 words come from the plan of ten stages (`design/stage-9-plan.md`). The story below was written in this session.

## The idea

The clock of the tower stands at midnight, and the village lives by it: whoever wakes up by day looks at the tower, reads midnight and sleeps on. The player climbs the ninety-nine steps to mend the clock and finds nothing broken.
A folded note is stuck between two wheels. The Word-Eater would once have swallowed it. Now it opens it and reads, until it comes to a word it does not know: 我……来. At the end of chapter 3 it can read all of it: 我星期天来。 The child of the clock keeper wrote it long ago, and never came. The dragon had nothing to do with it: its sneeze held the clock up for a while, and gave the keeper an idea. At midnight, before it could turn Monday, he stopped it himself: 现在还是星期天。 As long as the hand does not move, nobody is late.
It is the Word-Eater who understands him, because it once swallowed 明天 and shut a whole village in one day (Stage 6): 没有明天，他什么时候来？ Nobody tells him to get over it. They tell him 我们有时间, and stay while he starts the clock. Then the telephone rings.

What the words are for is what happens: 零点 is where the hands stand; 还 is his whole trouble, 还是星期天; 什么时候 is what he does not dare to ask; 时间 is what he is given. 三点 and 三个小时 are the two ways to speak of time, a point and a stretch, and the stage keeps coming back to them.

The story, the goal and the ending are the same for everybody. Speaking is never needed.

## The three chapters

| Chapter 1, zero o'clock (零 分 分钟 小时 一半) | Skill |
|---|---|
| 三点半 is known. So which plate is 一半? | read, a first guess |
| Up the tower: 它睡了 | story |
| Writes a part of 零, and 分, 钟, 时 | taught |
| Labels on clocks: one is wrong | read |
| 三个小时 or 三点? 十分钟 or 零点十分? | listen |
| 吃一半, and then 睡十分钟 | read |
| The keeper's notebook: 零, 分钟, 时, 半 | write |
| Pigsy tells the time | listen |

| Chapter 2, a village asleep by day (白天 正在 还 再 时候) | Skill |
|---|---|
| Writes 正 and 还 | taught |
| 白 and 天 are known. When is 白天? | read, a first guess |
| Labels on pictures: one is wrong | read |
| Who sleeps, who reads, by day or in the evening? | listen |
| Writes 再 and a part of 候 | taught |
| 还, 再 and 白 run about | read |
| 不要再睡！, and then 大家正在睡觉 | read |
| Notices for the village: 还, 再, 正, 候, first over a guide, then from memory | write |
| Pigsy carries the news | listen |
| 你什么时候睡觉？ | read |
| The note between the wheels | story |

| Chapter 3, Sunday (星期 星期日 星期天 号 时间) | Skill |
|---|---|
| Writes 星, a part of 期, and 号 | taught |
| 星期一 to 星期六 have numbers. Which one is 星期天? | read, a first guess |
| Reads the note: 我星期天来 | story |
| Calendars on the wall: one sign is wrong | read |
| 一个星期, 七号 or 星期天? | listen |
| Writes 日, 天 and 间 | taught |
| 今天是星期天 | read |
| Pigsy tears off the old leaves | listen |
| 现在还是星期天。 — 没有明天，他什么时候来？ | story |
| 我们有时间 | read |
| The three locks of the clock: 星期, 号, 时间 | write |
| 零点零一分！, and a telephone: 谁打电话？ | story |

It ends with his hand on the receiver, which leads to Stage 17, The phone call home.

## Support

As in Stages 9 to 13 (`src/game/skill.ts`), fitted anew at the start of each chapter, skill by skill:
- Listening: only what is wanted; or what is not wanted and what is, in one sentence.
- Writing: a part of the character for who struggles, all of it for the others. Characters of ten strokes and more are written in part by everybody.
- Whoever has the sound off reads the line in every listening scene.

## Choices made while building

- Never against each other, here or at the Morning Gate: 时候, 小时 and 分钟 with 时间; 小时 with 点; 分 with 分钟; 一半 with 半; 星期日 with 星期天, and both with 星期; 白天 with 天, 日, 上午, 中午 and 下午; 号 with 日 and 天; 正在 with 在 and 现在; 还 with 也 and 再.
- 星期日 and 星期天 are taught as one day with two names, one more for writing and one more for speaking.
- 星期一 is thứ HAI: Vietnamese counts one further. The Vietnamese text says so when the word is taught, and again when the sign is chosen. The English text does not need it.
- The great clock stands still in every scene until `kc_run`. Its hands, wheels and pendulum move from there on.
- The rooms and things are in `src/world/clock.ts`: a clock with any time on it, a stretch of minutes, one hourglass for each hour, a leaf of a calendar, seven lanterns for a week, a window by day or by night.
- Step prefixes in use now: also ka, kb, kc. Lines begin with `ck_`.

## Found while testing

- The voice read 一 as in counting only where nothing follows. In 零点零一分 and 五月一号 it bent the tone. `tools/voice/make_voice.py` keeps the first tone there now; the second one is an example sentence of the word list and was wrong since it was recorded.
- In 你什么时候睡觉 a slip was put down to 什么时候, which is no word of the list: the step has to name the word of each row.
- The windows in the scene with the labels were as tall as the signs behind them and covered what was written there.
- On a phone the text of `kb_intro` covered the child and the Word-Eater, and in `kc_when` it covered them for a beginner, whose panel also shows pinyin and meaning. The tests look at beginners too now.
- The long first line of chapter 2 was cut on a phone in the middle of 大家. It breaks only at its comma now. The shared check looks at names of two characters only, so the tests of this stage also look for every HSK 1 word that starts in one row and ends in the next.
- The keeper stood too close to the sleepers on a phone when he speaks of them.
- GitHub draws the text a little taller, and there it covered the people of `kc_run` and `kc_intro` on a phone. They stand higher now, and the test keeps 50 pixels free for such a font.

## In the one story

- `dc_end`, the end of Stage 15, leads on to `ka_intro`, also for a player whose save already waits there. The village blames the dragon, and the end of chapter 1 clears its name.
- Each chapter begins and ends with “Nghỉ, về làng”. `tests/integration/story.spec.ts` plays the three chapters on the normal save.
- After `kc_end` the story waits. Stage 17 begins where `kc_end` gets its `next`.

## Not checked

- The voice clips were compared with the written tones by a tool, not listened to by a person. The same goes for the feel on a real phone.
- The 15 new Hán Việt readings and the Vietnamese lines were not read by a second person.
- With a person: how long and how hard a chapter is, and whether the keeper's reason moves anybody.
- The trial page (`npm run build:trial`) is 18.1 MB with Stages 15 and 16, more than the 16 MiB a published page may have. To share it again it has to leave out stages the person has seen. The game itself has no such limit.

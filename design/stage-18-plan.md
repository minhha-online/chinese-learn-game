# Stage 18, The Lanterns Return: plan and notes

It goes straight on from the end of Stage 17. The title and the 14 words come from the plan of ten stages (`design/stage-9-plan.md`). The story below was written in this session. With these words and those of Stage 14, all 300 words of HSK 1 are in the game.

## The idea

At the end of Stage 17 lights appear on the river. The lanterns that the village let go at the festival are coming back, UP the river. The dragon that was ill in Stage 15 pushes them. Villages far down the river found them, and every lantern asks the same thing: 你们有歌吗？

Only now does anybody notice that this village never sings. The very first thing the Word-Eater ever took was a song. It loved it so much that it swallowed it, and then could not hear it any more. So it ate another word, and another. It has given back everything else, and is afraid to give away the last one: 给你们了，我还有吗？

What the words are for is what happens:
- 它 is what the dragon, the cat and the Word-Eater are called. 我非常喜欢它 is about the song.
- 只 is heard alone. The ferryman says only the word he counts with, and that is enough to know what he wants.
- 下雨 is the dragon weeping along with a sad friend. The rain stops when the Word-Eater sings, and the dragon did nothing.
- 有的人知道，有的人不知道: everybody has kept one bitten piece of the old song.
- 给 is first a flame, passed from lantern to lantern. The flame that is given away still burns, and so does the song: 歌还在我这儿！
- 吧 is how one encourages somebody: 没事，唱吧！ and how the lanterns leave: 去吧！

The song has four lines, and takes up the first pages of the game (water, tea, a bite) and its last thought (大家, a big home):

> 大家来，来我家。/ 喝喝水，喝喝茶。/ 你一口，我一口。/ 大家，大家，一个家。

The words are spoken by the voice of the game, and a small melody follows (`sfx.song` in `src/audio.ts`).
The story, the goal and the ending are the same for everybody. Speaking and singing are never needed.

## The three chapters

| Chapter 1, lights on the river (它 只 玩 好玩儿 歌) | Skill |
|---|---|
| 那是什么？ — 它是谁？ | story |
| Writes 它 and 只 | taught |
| Signs on the guests from the lanterns: one is wrong | read |
| 一只, 一本 or 一件? The ferryman unloads | listen |
| Writes a part of 玩 | taught |
| What is 好玩儿? | read, a first guess |
| 它想玩。 and 很好玩儿！ | read |
| 它, 只 and 玩 run about, with 他 and 元 | read |
| 你们有歌吗？ | story |
| Writes a part of 歌 | taught |
| The lanterns: 它, 只, 玩, 歌, first over a guide, then from memory | write |
| Pigsy counts the guests | listen |
| 我们没有歌。 The Word-Eater sits alone | story |

| Chapter 2, under the ferryman's roof (天气 下雨 非常 有的 有些) | Skill |
|---|---|
| 今天天气不好。 | story |
| What is 下雨? | read, a first guess |
| Writes 气 and a part of 雨 | taught |
| Signs on windows with weather: one is wrong | read |
| The dragon reads out its timetable | listen |
| Writes parts of 非 and 常, and 有 and 些 | taught |
| 今天不要下雨。 and 天气非常好。 | read |
| Pigsy tells who does what: 有的…有的… | listen |
| 有的人知道，有的人不知道。 | story |
| A letter: 气, 雨, 非, 有 | write |
| 有些人知道一点儿。 | read |
| 它不高兴。 — 歌在我这儿。 | story |

| Chapter 3, a song is given away (事 唱 给 吧) | Skill |
|---|---|
| 我有一件事。 | story |
| Who is 唱? | read, a first guess |
| Writes 事 and a part of 唱 | taught |
| 我非常喜欢它。 — 给你们了，我还有吗？ | story |
| Writes parts of 给 and 吧 | taught |
| For whom is the flame? | listen |
| 没事，唱吧！ and 给我们唱歌吧。 | read |
| The song, and 歌还在我这儿！ | story |
| Pictures that teach the song: one has the wrong sign | read |
| 给, 唱, 事, 吧 on the lanterns | write |
| Pigsy announces the singers | listen |
| 我们做什么？ | the player's own answer |
| 去吧！ and the end of the song | story |

## Support

As in Stages 9 to 17 (`src/game/skill.ts`), fitted anew at the start of each chapter, skill by skill:
- Listening: only what is wanted; or what is not wanted and what is, in one sentence.
- Writing: a part of the character for who struggles, all of it for the others. Long characters are written in part by everybody.
- Whoever has the sound off reads the line in every listening scene.

## Choices made while building

- 他, 她 and 它 sound the same. They are told apart only where they can be read, never by ear.
- 有的 and 有些 mean nearly the same, so they never stand against each other, here or at the Morning Gate. All such pairs are in `src/game/holds.ts`.
- The last text counts the words of HSK 1 that the player has met, from the save. It promises no number.
- 只 alone was read zhǐ by the voice tool. `tools/voice/make_voice.py` now says zhī, and 喝喝 with a light second syllable.
- The bank, the floating lanterns, the weather windows and the notes are in `src/world/river.ts`. The keeper, the listening scene with four things and the errands are those of Stages 9 to 16.
- Step prefixes in use now: also va, vb, vc. Lines begin with `rv_`.

## Found while testing

- The windows with the weather stood in front of the signs, and the ferryman's roof hid the big board. The windows are smaller there, and the roof stands further back during tests.
- The card with the words covered the Word-Eater alone at the water. It has a step of its own now (`va_alone`).
- 知道 was torn in two at the end of a row on a phone. A line on its own never tears a word now, in any stage (`src/play/panel.ts`).

## In the one story

- `hc_end` of Stage 17 leads on to `va_intro`, and `tests/integration/story.spec.ts` plays it. Its last text now looks forward to the river.
- The three chapters lead on to each other, and each begins and ends with “Nghỉ, về làng”.
- `vc_end` leads on to `ra_intro` of Stage 19: one of the lanterns turns round with a bus ticket stuck to it. Stage 19 was on `main` first and followed Stage 17 until now. It uses the step names ra, rb and rc, so this stage has va, vb and vc.

## Not checked

- The voice clips were measured by a tool, not listened to by a person. The same goes for the melody and the feel on a real phone.
- The 9 new Hán Việt readings and the Vietnamese lines were not read by a second person.
- With a person: how long and how hard a chapter is, and whether the end of the song is felt.

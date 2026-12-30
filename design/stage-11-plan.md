# Stage 11, Lost at the Festival: plan and notes

It goes straight on from the end of Stage 10 (`design/stage-10-plan.md`, step `nc_end`), where 小明 asks 我家在哪儿？ The title and the 17 words come from the plan of ten stages (`design/stage-9-plan.md`). The story below was written in this session.

## The idea

小明 has a name again and wants to go home, but the lantern festival is in the way. Nobody there knows the heroes, so they must ask, and ask politely.
What the player learns at the end of chapter 1: the moment they wrote the name back on the lantern in Stage 10, it also came back to 小明's mother. For the first time she can call her child. She is at the festival too, looking for him, while he is looking for her, and each runs to where the other one just was.

What the words are for is what happens in the story: 对不起 and 没关系 are first said over spilled apples, and at the end by the one who ate the name and the mother who forgives it. My 这儿 is your 那儿: that is why the two keep missing each other. 前, 后 and 外 find the house, and 我到家了 is what 小明 says at the door.

The story, the goal and the ending are the same for everybody. Speaking is never needed.

## The three chapters

| Chapter 1, excuse me (请问 找 哪里 对不起 没关系 不客气) | Skill |
|---|---|
| Writes 对, 关, 客 | taught |
| Spilled apples, a sore foot, a thank-you: what does one say? | read |
| Writes 问, 找, 哪 | taught |
| The lost-and-found: who is looking for which animal, and which one do they already have? | listen |
| 请问，小明的家在哪里？ | read |
| The notice board: 问, 找, 哪, 关 | write |
| Pigsy's manners: does what he says fit what he did? | listen |
| A woman is looking for her child. She has just remembered his name | story |

| Chapter 2, here and there (这儿 那儿 这里 那里 这边 那边 边) | Skill |
|---|---|
| Writes 儿, 里, 边: three ways to say here, three to say there | taught |
| One dog, three people: whose sign is wrong? 这儿 depends on who speaks | read |
| 边, 这, 那 run about | read |
| 他在那儿！ Two people call from two sides; the same words send you to opposite places | listen |
| Notes for the festival: 儿, 里, 边 | write |
| 你坐那儿, then 我们去那边 | read |
| Caught! But his mother has gone home, in case he comes there | story |

| Chapter 3, home (前 后 外 到) | Skill |
|---|---|
| Writes 前, 后, 外, 到 | taught |
| The cat and the hamper: one sign is wrong | read |
| Three houses: what is in front, what is behind? | listen |
| Signs in the dark lane: 前, 后, 外, 到 | write |
| Pigsy is sure that they are there already | listen |
| 我到家了 | read |
| The mother, the row of lanterns without a name, 对不起 and 没关系 | story |

It ends with the Word-Eater shivering in its rags, which leads to Stage 12, The costume shop.

## Support

As in Stages 9 and 10 (`src/game/skill.ts`), fitted anew at the start of each chapter, skill by skill:
- Listening: "I am looking for my cat" alone; or the animal they have and the one they look for in one sentence; or two animals at once. At the third house: what is in front, or what is neither in front nor behind.
- Writing: a part of the character for who struggles, all of it for the others.

## Choices made while building

- 这儿, 这里 and 这边 mean the same, and so do 那儿, 那里 and 那边. The game says so, and never sets them against each other, here or at the Morning Gate. The same goes for 哪里 and 哪儿; for 不客气, 没关系 and 没事 (all "không sao / không có gì" in Vietnamese); for 边 and the words made with it; for 外 and 外边; for 请问 and 问.
- 哪里 and 那里 differ in the tone alone. They are told apart by reading and writing, not by ear.
- Someone who is thanked is offered 不客气, never 没关系 beside it, as many people do answer thanks that way.
- Where near and far are tested, the speaker is always on the screen, right beside the one thing and far from the other.
- 前面 and 后面 are used in the sentences, as in the example of 前 in the word list: 家前 alone is not how people speak.
- 没关系 and 不客气 are not asked in writing at the gate, as 系 and 气 were not written.
- The festival and the lane are two more sceneries of the same meadow place, so everything that stood there can stand here.
- The first screen of the trial has a button to go straight to Stage 11.
- Step prefixes in use now: also la, lb, lc. Lines begin with `lf_`.

## Found while testing

- A step's `name` is a function (`() => Both | null`). Set as a getter it broke every scene with a changing speaker: use `Object.assign(step, { name: () => ... })`.
- With three answer boards (T6), people at x ±3.4 stood in front of the outer boards. They now stand before the gaps, at x ±1.55 and z 1.5.
- Words and picture must agree: Pigsy "ate a bun" while he held an apple, a "hat" was caught that nobody could see, a lantern was spoken of that was not there, and 你们坐 was answered as if it were 你们去.
- A hint must fit the sentence that was really said: the beginner's third house speaks of apples only, so its hint must not speak of cats.
- The cat behind the basket seemed to sit on it: only its head looks over now.
- A small house in front of the big one looked like one house with two roofs: the big one at the end of the lane is the home.
- With the sound off, a chapter with two listening scenes asked for the sound twice. Whoever comes in muted now reads the line in every listening scene of this stage. That proves nothing about the words, as in the serving scenes.
- On a phone 小明 stood in front of his mother in the hug: they stand further apart.
- Rows of text could start with a comma, and a name like 大口 could be torn in two, as a browser may break beside any drawn character. `rich` in `src/play/panel.ts` keeps a Chinese word and its marks together now, in the panel of every stage. Cards and notes use `drawn`, which may still break anywhere: with whole words kept together, 13 checks found cards grown too tall.

## Not checked

- The voice clips were compared with the written tones by a tool, not listened to by a person. The same goes for the feel on a real phone.
- The 15 new Hán Việt readings and the Vietnamese lines were not read by a second person.

## After the stage: the daily review

The user (2026-12-30): the Morning Gate may ask up to 10 new words a day. `gate_new` went from 4 to 10, so a whole chapter comes back the next day instead of over two days. The gate still asks 10 words in all: after two or three chapters in one day, older words wait a day longer.

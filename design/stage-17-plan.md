# Stage 17, The Phone Call Home: plan and notes

It goes straight on from the end of Stage 16. The title and the 15 words come from the plan of ten stages (`design/stage-9-plan.md`). The story below was written in this session.

## The idea

At the end of Stage 16 the clock runs again, a telephone rings, and the clock keeper picks it up. He has not talked to anybody for years and cannot get a word out. So the player tells him what to say: 喂，您好！

A woman answers, very politely: 先生，您好！ Neither knows who the other is. She is looking for her father. She has called every Sunday for years: 星期天，我都打电话。 The bell of the telephone is driven by the wheels of the tower. The keeper stopped the clock to wait for his child, and because of that he could not hear his child call.
He thought she had forgotten him. She thought he was angry. There had been no train that day, that was all: 那天没有火车。

What the words are for is what happens:
- 您 is for strangers. The turn of chapter 2 is the change to 你: 你是我女儿。
- 听见 is the whole misfortune: he did not hear.
- 儿子, 女儿 and 家人 are the photographs in a letter box he never opened, one for every year.
- 回 is the question he does not dare to ask: 你们回家，好吗？ It comes true in 爸爸，我回来了！
- 先生，您好！ comes back as a joke when the two stand face to face.

The end asks the player 你想见谁？, and every answer is right. Then the first lanterns come back on the river, which leads to Stage 18, The lanterns return.
The story, the goal and the ending are the same for everybody. Speaking is never needed.

## The three chapters

| Chapter 1, a voice in the wire (喂 您 先生 女士 听见) | Skill |
|---|---|
| 喂 has a mouth 口 on the left. When does one say it? | read, a first guess |
| Writes a part of 喂 and of 您 | taught |
| 喂，您好！ | read |
| Writes 先, 士 and 见 | taught |
| The old directory: one sign is wrong | read |
| The wires are crossed: for whom is the call? | listen |
| A note beside the telephone: 喂, 您, 先, 士, first over a guide, then from memory | write |
| Pigsy keeps watch | listen |
| 您听见了吗？ | read |
| 我找我爸爸。 — 星期天，我都打电话。 | story |

| Chapter 2, who is who (儿子 女儿 家人 男朋友 女朋友) | Skill |
|---|---|
| Which photo is 女儿? | read, a first guess |
| Writes 女 and 子 | taught |
| 你是我女儿。 | read |
| The letter box: 他们是谁？ | story |
| Writes 男, 友 and a part of 家 | taught |
| Words on the photos: one is wrong | read |
| Whom does she mean? | listen |
| The album: 子, 女, 家, 男 | write |
| Pigsy guesses | listen |
| 喂，您是谁？ — 我是妈妈的爸爸。 | story |
| 我们都是一家人。 | read |
| 那天没有火车。 | story |

| Chapter 3, the way home (住 房间 回 出租车 见) | Skill |
|---|---|
| 您住在哪儿？ | story |
| Writes 住, 回 and 见 | taught |
| 你们回家，好吗？, and then 我很想见你们。 | read |
| What is a 出租车? | read, a first guess |
| Writes 出 and a part of 房 | taught |
| The boy's map: one sign is wrong | read |
| What is in his room, how will they come? | listen |
| 住, 回 and 见 run about | read |
| Signs along the road: 回, 住, 房, 出 | write |
| Pigsy looks out for the guests | listen |
| 他们几点到？ — 先生，您好！ — 爸爸，我回来了！ | story |
| 你想见谁？ | the player's own answer |
| 你们看！ | story |

## Support

As in Stages 9 to 16 (`src/game/skill.ts`), fitted anew at the start of each chapter, skill by skill:
- Listening: only what is wanted; or what is not wanted and what is, in one sentence.
- Writing: a part of the character for who struggles, all of it for the others. Characters of eight strokes and more are written in part by everybody.
- Whoever has the sound off reads the line in every listening scene.

## Choices made while building

- 喂 is recorded as wèi, as in the word list. Many people say wéi when they pick up a telephone; the text says so when the word is guessed.
- Never against each other, here or at the Morning Gate: the pairs are in `src/game/holds.ts` (儿子 and 女儿 with 孩子, 您 with 你, 见 with 看见, 家人 and 住 with 家, 男朋友 and 女朋友 with 朋友, and more).
- 您 and 喂 have no Hán Việt reading here, as it could not be confirmed.
- On a photo a gold ring shows who is meant, and everybody else is pale. A ring around everybody is the family.
- The clock runs in the whole stage. In the lane the tower shows three o'clock when the guests come.
- New things are in `src/world/phone.ts`; the daughter and the grandson are in `src/world/models.ts`. Anybody can hold a receiver to their ear now (`phone` in `src/world/picnic.ts`).
- The tower, the keeper and the listening scene with four things are those of Stage 16 (`src/stages/clock.ts`).
- Step prefixes in use now: also ha, hb, hc. Lines begin with `ph_`.

## Found while testing

- The card with the words of the day covered the window with the lanterns, which is the end of the story. It has a step of its own now (`hc_river`).
- In `hc_you` the boards hid the people who ask. They stand between the boards now.
- Four rooms and photos side by side were cut off at both edges of a phone.
- On the photos the gold ring was too thin to see on a phone.
- 吗 was missing in the words of `ha_ask`, so a slip there would have counted for no word.
- Two lines were as wide as the panel of a phone. They are shorter now, or break at a comma.

## In the one story

- Stage 16 was not on `main` when this stage was built, and the person asked to check the step from Stage 16 to 17 after Stage 18 is finished.
- To connect it: give `kc_end` in `src/stages/clock.ts` `next: 'ha_intro'`, move its “Hẹn bạn lần sau” into the shape of a chapter's end, and add `['ha_intro', 'ha_end'], ['hb_intro', 'hb_end'], ['hc_intro', 'hc_end']` to `CHAPTERS` in `tests/integration/story.spec.ts`.
- The three chapters lead on to each other already, each begins and ends with “Nghỉ, về làng”, and `tests/integration/phone.spec.ts` plays them.
- After `hc_end` the story waits. Stage 18 begins where `hc_end` gets its `next`: the first lanterns are on the river, seen from the tower, in the evening.

## Not checked

- The voice clips were measured by a tool, not listened to by a person. The same goes for the feel on a real phone.
- The 13 new Hán Việt readings and the Vietnamese lines were not read by a second person.
- With a person: how long and how hard a chapter is, and whether the turn from 您 to 你 is felt.
- The trial page (`npm run build:trial`) is 20.3 MB now, over the 16 MB a shared page may have. It has to leave out the stages the person has already seen before it can be shared again.

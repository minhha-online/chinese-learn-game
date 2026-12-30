# Stage 15, The Sick Dragon: plan and notes

The title and the 15 words come from the plan of ten stages (`design/stage-9-plan.md`). The story below was written in this session. It starts on the meadow by day, some time after the lantern festival, and needs nothing from the stage before it: so it can follow Stage 13 now, and Stage 14 once that one is in the game.

## The idea

A hill that was not there yesterday lies on the meadow, and it coughs. It is the dragon that brings the rain. That is why the well was dry on the very first day, and why it is running low again.
The dragon is ill, and says to everybody 没事，没事。 The Word-Eater knows those words: it used to say them too. Asked twice, slowly, the dragon says at last: 我觉得不太好。
It does not fit into the hospital, so the hospital comes out. The doctor listens for a long time and then asks something that has nothing to do with coughing: 昨天睡觉了吗？ — 没有，我很忙。 It has not rested for as long as it can remember, because it thinks that nobody would need it without the rain. The prescription has two characters: 休息.
It asks everybody who comes 你们好吗？, and everybody says “fine”, begs for rain and goes. Nobody has ever said 你呢？ The player does. The village carries the water itself, so that it can sleep, and the old villager by the well, whom the player brought water on the first day, says 没事，你休息一下。
It wakes up, and the same 没事 is true now. The rain comes. Then it uses the words it has learned, and asks the player: 我很好，你呢？ Every answer is right.

What the words are for is what happens: 没事 is a lie, then a comfort, then the truth; 觉得 is what one says when 没事 is not enough; 可以 is leave to rest, which nobody ever gave the dragon; 能 is what the village can do without it; 呢 is the smallest word of the stage and the medicine that works.

The story, the goal and the ending are the same for everybody. Speaking is never needed.

## The three chapters

| Chapter 1, the hill that coughs (怎么 怎么样 觉得 有点儿 没事) | Skill |
|---|---|
| Writes parts of 怎 and 样 | taught |
| Asks 你怎么了？ and hears 没事 | read |
| All three have just fallen: who can say 没事 and mean it? | read, a first guess |
| Writes 事, 儿 and a part of 得 | taught |
| Three thermometers: 不热, 有点儿热, 很热. One sign is wrong | read |
| Quilt, small fan or giant fan? 有点儿冷, 有点儿热, 很热 | listen |
| It sneezes, and 怎, 样 and 得 fly away | read |
| Writes them again, and 事 and 儿 | write |
| Asks once more: 你觉得怎么样？ | read |
| Pigsy takes temperatures | listen |
| 我觉得不太好。 | story |

| Chapter 2, the hospital that is too small (病 生病 医生 医院 看病) | Skill |
|---|---|
| Writes 医 and parts of 病 and 院 | taught |
| 看 and 病 are known. So where is it 看病? | read, a first guess |
| Tells the neighbour 它生病了, and the village 我们去医院 | read |
| 我是医生。 The hospital comes out | story |
| Writes 生 and 看 | taught |
| Signs in the yard: one is in the wrong place | read |
| Visitors: where is the hospital, who is the doctor, who is ill? | listen |
| Cards for the patient: 医, 院, 病, first over a guide, then from memory | write |
| Pigsy shows people round | listen |
| 昨天睡觉了吗？ — 没有，我很忙。 | story |
| The doctor's book: 看, 医, 病 | write |
| 请你看一下。 The prescription | story |

| Chapter 3, two characters on a prescription (休息 一下 能 可以 呢) | Skill |
|---|---|
| A person at a tree, and a heart: who is 休息? | read, a first guess |
| Writes 休, 下 and a part of 息 | taught |
| 我不能休息。 | story |
| Writes 可, 以 and a part of 能 | taught |
| What is 可以吃, and what is not? One sign is wrong | read |
| Tells it 你可以休息, and for the village 我们能做 | read |
| The doctor's orders: rice, water, bed. The tea is a trap | listen |
| 你们好吗？ | story |
| Writes a part of 呢 | taught |
| Answers, and asks back: 我们很好，你呢？ | read |
| Copies the prescription for everybody: 休息, 能, 可, 呢 | write |
| Pigsy, head nurse | listen |
| It sleeps, wakes, and it rains | story |
| 我很好，你呢？ Says how they are themselves | read, every answer is right |

It ends with the very last sneeze, which stops the big village clock. That leads to Stage 16, The broken clock.

## Support

As in Stages 9 to 13 (`src/game/skill.ts`), fitted anew at the start of each chapter, skill by skill:
- Listening: only what is wanted; or what is not wanted and what is, in one sentence.
- Writing: a part of the character for who struggles, all of it for the others. Characters of ten strokes and more are written in part by everybody.
- Whoever has the sound off reads the line in every listening scene.

## Choices made while building

- 能 and 可以 can very often stand for each other. They are never offered against each other, and the text says so.
- Pairs that never stand against each other, here or at the Morning Gate, are in `src/game/holds.ts`, such as 病 with 生病, 怎么 with 怎么样 and 没事 with 好.
- 觉 is read jué in 觉得 and jiào in 睡觉. It is not written on its own, and the card says that the reading changes.
- 有点儿 is said yǒudiǎnr, and 可以 kéyǐ. Two third tones in a row change the first; the pinyin on the screen stays as it is written.
- 龙, dragon, is not a word of HSK 1. The dragon is 它, or has no name in the Chinese lines.
- Step prefixes in use now: also da, db, dc. Lines begin with `dr_`.
- The yard of the hospital is one more scenery of the same meadow place (`src/world/clinic.ts`).
- The key B on the first screen of the trial goes straight to Stage 15.

## Found while testing

- In 你怎么了 a slip in the second row was put down to 怎么了, which is no word of the list: the step names the word of each row (`about`).
- The small fan stood right in front of the dragon's face. The low quilt is in the middle now.
- At the last question the middle board hid the dragon, just when it bows its head to the player. It hovers above the boards now, and it is well enough to fly.

- With a way on, the end of Stage 13 has three buttons, and on GitHub's slightly taller font its card covered the text on a phone. The text is shorter now, and no longer says “until next time”. `dc_end` has the same three buttons since Stage 16, and a shorter text too.

## In the one story

- `tc_end`, the end of Stage 13, leads on to `da_intro`, because Stage 14 was not on `main` yet when this stage was finished. A stage that opens only by a hidden address is not allowed.
- **For Stage 14:** let `tc_end` (`src/stages/school.ts`) lead on to its own first step, and its last step to `da_intro`. The first test of `tests/integration/dragon.spec.ts` starts from `tc_end` and has to start from the end of Stage 14 then. Whoever has gone past `tc_end` before that will not be sent back to it.
- `dc_end` leads on to `ka_intro`, the first step of Stage 16.
- Each chapter begins and ends with “Nghỉ, về làng”. `tests/integration/story.spec.ts` plays the three chapters on the normal save.

## Not checked

- The voice clips were compared with the written tones by a tool, not listened to by a person. The same goes for the feel on a real phone.
- The new Hán Việt readings and the Vietnamese lines were not read by a second person.
- With a person: how long and how hard a chapter is, and whether 你呢？ moves anybody.
- The trial page (`npm run build:trial`) is 16.0 MB with this stage, about 15.3 of the 16 MiB a published page may have. It does not hold another stage. The game itself has no such limit.

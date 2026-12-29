# Stage 10, The Child With No Name: plan and notes

It goes straight on from the end of Stage 9 (`design/stage-9-plan.md`, step `fm_end`), on the same meadow. The title and the 18 words were approved by the user on 2026-12-29 with the plan of ten stages. The story below was written in this session.

## The idea

The child who was given the player's seat cannot say their name: it was eaten. The player learns what a name is for, finds out who took it, and learns why:
the Word-Eater, as small as a cat since the end of Land 1, never had a name of its own, and thought that swallowing one would give it one. So there are two of them without a name.
The child gets theirs back, 小明, "Little Bright One". Then the child is the only one who sees the Word-Eater leave, and asks it the question nobody ever asked it: 你叫什么名字？ The player gives it a name.

What the words are for is what happens in the story: 小朋友 is what one calls a child whose name one does not know, 的 needs a name, 大家 must be everybody, 也 is why the Word-Eater did it, and 它是我的朋友 is said when somebody raises an oar.

The story, the goal and the ending are the same for everybody. The name the player gives is theirs to choose, and every one is right. Speaking is never needed.

## The three chapters

| Chapter 1, what is a name for? (叫 名字 孩子 小朋友 朋友 的) | Skill |
|---|---|
| Writes 朋, 友 and a part of 孩 | taught |
| Who is a 小朋友? | read, a first guess |
| The old man calls 小朋友, and the girl, the dog and the cat all look up | story |
| Writes 名, 叫, 的; evening comes with 名, whose parts are an evening and a mouth | taught |
| Asks the girl for her name, then for the name of the boy asleep: 你 or 他, 叫 or 吃 | read |
| In the dark every guest needs a lantern with a name on it: whose, the child's or the friend's? | listen |
| Nibbled signs: 名, 叫, 友, 的 | write |
| Pigsy says everything is his; the sign says whose it is | listen |
| The last lantern has tooth marks and no name | story |

| Chapter 2, one guest too many (们 我们 你们 他们 她们 它们 大家) | Skill |
|---|---|
| Writes 们 twice: 我 becomes 我们, 你 becomes 你们 | taught |
| 你们坐 and 我们来: is the speaker in it or not? | read |
| Writes 她 and 它 | taught |
| Every group under its sign, one is wrong | read |
| Who is 大家? | read, a first guess |
| 它, 她 and 他 fell off the signs and run about | read |
| Pigsy says who is doing what: 我们, 他们, 大家 | listen |
| Signs for the picture: 们, 她, 它 and the roof of 家 | write |
| The picture, and one face too many in it | story |

| Chapter 3, two names (认识 高兴 很 也 和) | Skill |
|---|---|
| Writes 认, 兴, 很 | taught |
| 很高兴 or 不高兴: one sign is wrong | read |
| 很高兴认识你, and not 很高兴吃你 | read |
| Writes 也, 和 | taught |
| 苹果和牛奶 are two things; 我也喜欢 is understood by whoever remembers what was said before | listen |
| The note: 我不认识你们。我也想要名字。我和孩子都没有。我很不高兴。 | write |
| 日 + 月 = 明, and 小明 goes back on the lantern | story, not counted |
| A name for the Word-Eater: 大口, 小猫 or 好吃 | none, every answer is right |
| 它是我的朋友 | read |

It ends with 我家在哪儿？, which leads to Stage 11, Lost at the festival.

## Support

As in Stage 9 (`src/game/skill.ts`), fitted anew at the start of each chapter, skill by skill:
- Listening: "My child is called..." alone; or child and friend in one sentence; or two lanterns at once and one that is not wanted. 我也喜欢 alone, or with the drink named.
- Reading: the lanterns show how a name is said, until reading is strong.
- Writing: a part of the character for who struggles, all of it for the others; 小明 over a guide, or from memory.

## Choices made while building

- 他们, 她们 and 它们 sound the same. The game says so, and only reading and writing tell them apart. By ear, 我们, 他们 and 大家 are told apart by who is really in the picture.
- Never against each other, here or at the Morning Gate: 孩子, 小朋友 and 朋友; all words with 们 and 大家; 你 or 你们 and 朋友 (both are "bạn" in Vietnamese); 叫 and 名字; 认识 and 知道; 很 and 太.
- 孩子, 小朋友, 认识 and 高兴 are not asked in writing at the gate, as only parts of them were written.
- A group of men and women under 他们 is right, and the game says so when a player doubts it.
- 小明 is the name in the example sentence of 叫 in the word list.
- 它 on its own belongs to Stage 18. It is written here because 它们 needs it, and is not counted as learned.
- The first screen of the trial has a button to go straight to Stage 10.
- Stage prefixes in use now: also na, nb, nc. Lines begin with `nm_`.
- The checks every chapter on the meadow must pass are shared by Stages 9 and 10 (`checkChapter` in `tests/integration/meadow.ts`).

## Found while testing

- The dog sat in front of the Word-Eater in the very scene that shows it. The check "in plain sight" now also covers the Word-Eater, and twelve scenes of this stage on two screens.
- Golden characters could not be read on the red and white cloth. The pieces of 明 and the running characters are on the grass now.
- The card with the seven words of chapter 2 was too tall for a phone.
- 很高兴 and 不高兴 on the signs had no sound and no meaning when the scene was solved.
- The check that makes every mistake went round in circles in orders of three boards, as it could not read the drawn characters. Every wrong order is now tried one by one as well.

## Not checked

- A real phone; the voice by a native speaker; the Vietnamese and the 18 new Hán Việt readings by the user.
- With a person: how long and how hard a chapter is, whether the story moves anybody, and which words are remembered the next day.
- Open since Stage 9: the Morning Gate keeps 4 places for new words (`gate_new`), so the 5 to 7 words of a chapter need two days to come back.

# Stage 12, The Costume Shop: plan and notes

It goes straight on from the end of Stage 11 (`design/stage-11-plan.md`, step `lc_end`), where the Word-Eater shivers in its rags and the mother looks at the tailor's shop. The title and the 18 words come from the plan of ten stages (`design/stage-9-plan.md`). The story below was written in this session.

## The idea

In Stage 11 the Word-Eater said 对不起 and was forgiven. Here it learns what comes after a sorry: making good.
Long ago it ate the characters off the tailor's sign. Without a sign nobody found her shop, and for years she went on sewing for customers who never came. Now it stands before her, cold, and wants a coat.
She gives it a coat to choose, a price it cannot pay, and work to do. It helps to write back the sign it once ate, and the customers come. In the end a fine lady offers the full price for the one coat it dreamed of. It takes the coat down and hands it over: it has learned not to swallow what it longs for. Then the tailor says 这件不卖。

What the words are for is what happens in the story: 店 is the word that was missing for years; 哪件 is a question nobody ever asked it; 这个 and 那个 are what one points with in a shop; 一千元 is out of reach; 真漂亮 is said first of the coat, and at last of the one who wears it.

The story, the goal and the ending are the same for everybody. Speaking is never needed.

## The three chapters

| Chapter 1, the shop nobody finds (店 商店 超市 衣服 穿 件) | Skill |
|---|---|
| 书店 and 饭店 are known. So what is a 店? | read, a first guess |
| Writes 店 and 市, and parts of 商 and 超 | taught |
| New signs for the lane: one hangs over the wrong place | read |
| Last time we asked the way. Now people ask us: where do they want to go? | listen |
| 有人来了！ The first visitor in years | story |
| Writes 衣, 服, 穿, 件 | taught |
| 穿衣服, and not 吃衣服. Then 买一件衣服, not 一个 | read |
| Pigsy counts coats | listen |
| Labels: 衣服, 穿, 件 | write |
| 谁吃了我的字？ The old sign has tooth marks | story |

| Chapter 2, this one or that one (这个 那个 哪 这些 那些 哪些) | Skill |
|---|---|
| Writes 哪, 个, 些 | taught |
| One coat or many, near or far: whose sign is wrong? | read |
| Two people point, from two sides of the shop | listen |
| Asks 你喜欢哪个？ and 你们喜欢哪些？ | read |
| 些, 哪, 个 run about | read |
| Order slips: 哪, 个, 些 | write |
| Pigsy says which ones are big: near him, or far away? | listen |
| Too big, too small, and then the coat in the window | story |

| Chapter 3, a thousand yuan (新 漂亮 真 几 元 千) | Skill |
|---|---|
| Writes 千, 元, 几 | taught |
| Price tags: ten, a hundred, a thousand | listen |
| Writes parts of 新, 漂 and 真, and 亮 | taught |
| New or not new? One sign is wrong | read |
| The sign of the shop, and what hangs in the window: 店, 新, 真, 千, 元 | write |
| Customers! 你要几件？ and 这件真漂亮！ | read |
| Pigsy reads the tags aloud | listen |
| 我要那件，一千元！ — it hands the coat over — 这件不卖。 | story |
| 你真漂亮！ | read |
| The tailor sews its name into the collar. 这是什么字？ | story |

It ends with the Word-Eater, who has eaten thousands of characters and cannot read one, listening at a lighted window where children read aloud: Stage 13, The night school.

## Support

As in Stages 9 to 11 (`src/game/skill.ts`), fitted anew at the start of each chapter, skill by skill:
- Listening: only what is wanted; or what is not wanted and what is, in one sentence.
- Reading: price tags show how they are said, until reading is strong.
- Writing: a part of the character for who struggles, all of it for the others.
- Whoever has the sound off reads the line in every listening scene.

## Choices made while building

- 哪/那, 哪个/那个 and 哪些/那些 differ in the tone alone. They are told apart by reading and writing, never by ear.
- Where 这 and 那 are tested, the speaker is on the screen, close to the one thing and far from the other, as in Stage 11.
- Never against each other, here or at the Morning Gate: 店 with 商店, 书店, 饭店 and 超市; 商店 with 超市 and 书店; 几 with 多少, 些 and 一些; 真 with 很 and 太; 漂亮 with 好看; 元 with 块; 件 with 个; 这 with 这个 and 这些; 那 with 那个 and 那些; 哪 with 哪个 and 哪些.
- 一个衣服 is not good Chinese, so it may be a wrong answer. 你要几个 of clothes is said by some people, so it is not offered.
- 漂亮 is a matter of taste: no sign claims it of a thing. The player says it.
- 新 was easier to test than its opposite, which is not in HSK 1: the signs say 新衣服 and 不新.
- Step prefixes in use now: also sa, sb, sc. Lines begin with `cs_`.

- The shop is one more scenery of the same meadow place (`src/world/shop.ts`). The coat in its window can be switched off (`scenery.robe`), as it leaves the window near the end.
- The kind of test is still T10, but the panel calls it by what happens (lead the way, fetch it, listen for the price): the shop is not dark.
- The first screen of the trial has a button to go straight to Stage 12.

## Found while testing

- With three answer boards in a row, somebody at x ±3.3 stood in front of the outer two, and on a phone there is no room beside them. The Word-Eater now sits in front, low enough to stay under the writing (x -2.35, z 2.6).
- Clothes on both sides hid the one who points at them. They hang further apart, and who points stands a little in front.
- "The coat right beside you" hung no nearer to the player than the one "far away".
- The voice tool read 哪些 as něixiē. The word list writes nǎxiē, so `make_voice.py` now says it that way, as it already did for 哪个.
- `near()` cuts off whoever stands at the side on a phone: the close scenes with two or three people use `close()` in `src/stages/shop.ts`.
- Text again spoke of things that were not in the picture: a sign in the corner, money on the table, the only lit window.
- The tailor's glasses hung under her nose and looked like a moustache.
- `torn` (words torn between two rows) moved from the test of Stage 11 to `tests/integration/meadow.ts`, so that every stage can use it.

## Checked

On the final build: 856 browser tests, 138 unit tests, the type check and 893 voice clips, all passed. The pictures are in `production/qa/evidence/stage-12-session-1/`.

## Not checked

- The voice clips were compared with the written tones by a tool, not listened to by a person. The same goes for the feel on a real phone.
- The 18 new Hán Việt readings and the Vietnamese lines were not read by a second person.
- With a person: how long and how hard a chapter is, and whether 这件不卖 moves anybody.

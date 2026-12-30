# Land 1 Spec: The Village (HSK 1)

Status: draft, waiting for the user's OK. Sessions follow `design/land-1-plan.md`.

## In the user's words
- "if we just stick strictly to the vocabulary topics, how is that any different from me reading a textbook and doing exercises?"
- "Be more creative in making connections. And be creative with the games."
- "I'm a complete beginner in Chinese"
- Walking in 3D: "Fun". Length: "It's depend on the hard."
- "We should have test with variable kinds of test to more fun and more study"
- No speaking tests: "Leave speaking out, i will test by my self"

## Rules every stage must keep
1. **Chinese is the magic, not the test.** Take the Chinese out: if the puzzle still works, cut it.
2. **See what a word does before what it means.** The translation comes after the effect.
3. **3 to 5 new words at a time,** then play with them before the next group.
4. **A wrong answer does something funny and true to what the player chose,** then they try again.
5. **Never the same kind of test twice in a row.**
6. **A word counts as learned only after 3 different kinds of test,** at least one from memory, with no choices shown.
7. **Vietnamese fades.** Stage 1 is almost all Vietnamese with single Chinese words. The boss is all Chinese.
8. 3D, walkable, small busy places. Vietnamese and English help. Recorded voice. No game over before the boss.

## The four connections
| Connection | Example | Used most in |
|---|---|---|
| Characters are pictures | 人 → 大 → 天; 看 is a hand over an eye | Stage 1 |
| Parts tell a story or give a sound | 家 is a roof over a pig; 妈 and 吗 borrow their sound from 马 | Stage 3 |
| Words snap together | 电 + 话 = telephone | Stage 5 |
| Vietnamese already knows it | 学生 học sinh, 大学 đại học, 电影 điện ảnh | All |

Real origins and memory tricks are labelled differently on screen, so a trick is never taught as history.

## The tests: 14 kinds
Every test is something that happens in the world, never a question page.
"From memory" means no choices are shown.

| Id | Name | Skill | What the player does |
|---|---|---|---|
| T1 | Shape Shift | read | Becomes the character that fits the obstacle |
| T2 | Tone Flight | listen | Flies the cloud along the tone they hear |
| T3 | Word Forge | read | Joins parts or words to make a new one |
| T4 | Runaway | read | Chases one character through a crowd of look-alikes |
| T5 | Impostor | read | Finds the sign that does not match its place |
| T6 | Do As I Say | read | Gives an order in Chinese; Pigsy does exactly that, even when it is silly |
| T7 | Order Rush | listen | Serves customers by ear, faster each round |
| T8 | Disappearing Ink | write, from memory | Writes a character after its guide has faded |
| T9 | Lie Detector | listen | Decides if a sentence matches what they can see |
| T10 | In the Dark | listen | Lights are out: finds things by sound alone |
| T11 | First Guess | read | Guesses a new word from parts they know |
| T12 | Missing Piece | write, from memory | Repairs a sign or sentence with a hole in it |
| T13 | Name It | write, from memory | Sees only the thing and brings up its word |
| T14 | Correct Pigsy | read | Pigsy explains a word wrongly; the player puts him right |

## How hard, and how long
Length follows difficulty. Every scene is a safe place to stop, and the game saves there.

**At most 12 or 13 new words in one sitting.** Bigger stages are split into two chapters, best played on different days.

| Difficulty | Stages | Chapters | Planned length of one chapter |
|---|---|---|---|
| Easy | 1 | 1 | 8 to 10 minutes |
| Easy | 3 | 2 | 8 to 10 minutes |
| Medium | 2, 4, 5 | 2 | 10 to 15 minutes |
| Hard | 6, 7 | 2 | 15 to 20 minutes |
| Hard | Boss | 1 | 15 to 20 minutes |

Starting values, all kept in config and tuned by play:
- 3 right in a row: less help (first Vietnamese goes, then pinyin, then choices).
- 2 misses on one word: the same word returns in an easier kind of test.
- A missed word **escapes** and hides in a later scene, where the story needs it.
- Learned words come back after 1, 3, 7 and 14 days.

## The Morning Gate
The first time the player returns on a later day, the village gate asks for about 10 earlier words,
in mixed kinds of test and without help. It gives a small gift and never blocks the way.
- Target: 7 of 10.
- Under 5 of 10 after a stage: that stage is redesigned before the next one is built.

## The stages
New words are all in the HSK 1 data. Parts such as 宀 or 马 are shown as pictures and not scored.

### Stage 1. 72 Transformations (easy)
- **Story:** The Word-Eater has eaten the shapes of things. Wukong lends the world his own body.
- **Play:** Pose as 大 to hold a falling gate, shrink as 小 through a mouse hole, 上 and 下 as living lifts, 日 and 月 to switch day and night, and 一 二 三 as bridges of one, two and three planks.
- **New words:** 人 大 小 天 上 下 口 日 月 一 二 三
- **Tests:** T1, T4, T5, T13, T8 (小 and 天)
- **Best moment:** 人 opens his arms into 大, then holds up the sky as 天.

### Stage 2. Cloud Road (medium)
- **Story:** The village on the cliff can only be reached by cloud, and the cloud obeys tones.
- **Play:** The path in the sky has the shape of the tone. A wrong tone lands on the wrong wish: ask for 水 as 睡 and everyone falls asleep.
- **New words:** 水 睡 喝 我 你 要 不要 雨 雪 学 四 十 冷 热
- **Tests:** T2, T10, T9, T7, T12
- **Best moment:** A village asleep on its feet because of one tone.

### Stage 3. Pigsy's House (easy)
- **Story:** Pigsy's house has fallen into parts, and his borrowed family is lost in the rubble.
- **Play:** Lift parts and set them together: 宀 over the pig is 家, 女 beside 子 is 好. The finished word becomes a room, and the right person moves in.
- **New words:** 家 女 男 好 你好 妈妈 爸爸 哥哥 弟弟 姐姐 妹妹 他 她 字 爱 谢谢 是
- **Tests:** T3, T14, T5, T11, T8 (好 and 家)
- **Best moment:** The roof drops onto the pig, and it is home.

### Stage 4. Night Market (medium)
- **Story:** To earn the ferry fare, the heroes run a stall for one night.
- **Play:** Customers shout, you serve. Mix up 买 and 卖 and you sell your own stool. Haggle with 太贵. Pigsy eats the stock when nobody watches.
- **New words:** 买 卖 钱 多少 块 个 两 百 太 贵 便宜 吃 好吃 茶 包子 鸡蛋 五 六 七 八 九
- **Tests:** T7, T9, T6, T13, T4
- **Best moment:** The rush at midnight, all by ear.

### Stage 5. Lightning Workshop (medium)
- **Story:** A thunder spirit has power but no words to pour it into.
- **Play:** Carry 电 to other words and see what wakes up. Real mixes make machines you can use. Mixes that are not words fizzle, and the game says they are not words.
- **New words:** 电话 打电话 电脑 电视 电影 电影院 手机 飞机 车 火车 开 开车 看 听 说话 好看 好听 书 书店 饭店
- **Tests:** T3, T11, T6, T5, T10
- **Best moment:** Opening 书店 by yourself, because you know 书 and have just seen 店.

### Stage 6. The Stuck Day (hard)
- **Story:** The Word-Eater ate 明天 (tomorrow), so the same day repeats.
- **Play:** Write 早 or 晚 to move the sun, and meet each villager at the right hour. Read their routines, set up a chain of small favours, and free 明天.
- **New words:** 早 晚 早上 上午 中午 下午 晚上 今天 明天 昨天 现在 点 半 起床 睡觉 上班 下班 早饭 午饭 晚饭 忙 来 去
- **Tests:** T8, T9, T12, T6, T10
- **Best moment:** The first new sunrise.

### Stage 7. Who Ate the Egg? (hard)
- **Story:** The last 鸡蛋 is gone, and everyone looks guilty.
- **Play:** Build your own questions with 谁, 哪儿 and 什么. Answers are in Chinese. Check them against the room, find the lie, name the thief.
- **New words:** 谁 什么 哪儿 哪个 这 那 在 有 没有 吗 不 了 里 外边 猫 狗 桌子 椅子 杯子 东西 看见 知道 问 说 对
- **Tests:** T6, T9, T12, T14, T13
- **Best moment:** The first real conversation, with questions you made.

### Boss. The Word-Eater (hard)
- **Story:** It bites words out of the world, and those things vanish.
- **Play:** Each round takes away something you need, and you bring it back with a different kind of test. It chooses the words you are weakest at.
- **New words:** 再见
- **Tests:** All 14 may appear, never the same twice in a row.
- **Best moment:** Your adventure plays as a shadow-puppet 电影 in Chinese with no translation, and you understand it.

## The rest of the 300 words
About 130 words are taught by the stages. The others live in the world as signs, labels and chatter,
and can be tapped to hear. They are not tested until a stage uses them.

## Data rules
- `assets/data/chinese/` is changed only under a data claim (`AGENTS.md`). Otherwise read it and report mistakes to the user.
- New files load by themselves. Progress is saved by word `id`, never by position.
- The source list is marked non-commercial. Permission is needed before the game is sold.

## Still to be checked
- The recorded voice, by a native listener.
- Vietnamese and Hán Việt wording, by the user.
- Comparing Chinese tones with Vietnamese tones: helpful but not exact, so check before showing it.
- Speed on a real phone.

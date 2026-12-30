# Stage 9, The Festival of Returning Lanterns: plan and notes

## The road to all 300 words (approved by the user on 2026-12-29)

A stage teaches at least 5 and at most 20 new words, and there are as few stages as that allows without being too few. After the picnic's 4 words, 161 were left.
Ten stages, 9 to 18, teach these 165. A stage has two or three chapters, best played on different days: the game's own limit is 12 or 13 new words in one sitting.

| Stage | Theme | New words | Which |
|---|---|---|---|
| 9 | The feast (chapter 1 is the picnic) | 19 | 牛奶 苹果 水果 喜欢 · 饭 米饭 面包 面条儿 饺子 菜 做 做饭 · 多 少 一点儿 一些 些 坐 都 |
| 10 | The child with no name | 18 | 叫 名字 朋友 认识 高兴 很 也 的 我们 你们 他们 她们 它们 们 大家 小朋友 孩子 和 |
| 11 | Lost at the festival | 17 | 这儿 那儿 哪里 这里 那里 这边 那边 边 前 后 外 到 找 请问 对不起 没关系 不客气 |
| 12 | The costume shop | 18 | 商店 店 超市 衣服 穿 件 新 漂亮 真 元 千 这个 那个 哪 几 这些 那些 哪些 |
| 13 | The night school | 18 | 学校 学生 老师 同学 上课 下课 课 学习 写 读 读书 本 汉字 汉语 中文 问题 上学 第 |
| 14 | Who will you become? | 16 | 大学 大学生 中学 中学生 小学 小学生 年 今年 明年 去年 岁 国 中国 工作 公司 会 |
| 15 | The sick dragon | 15 | 病 生病 看病 医生 医院 休息 觉得 有点儿 一下 能 可以 没事 怎么 怎么样 呢 |
| 16 | The broken clock | 15 | 时候 时间 小时 分 分钟 一半 星期 星期日 星期天 白天 号 零 还 再 正在 |
| 17 | The phone call home | 15 | 儿子 女儿 家人 男朋友 女朋友 先生 女士 您 住 房间 喂 听见 回 出租车 见 |
| 18 | The lanterns return | 14 | 唱 歌 玩 好玩儿 天气 下雨 非常 只 它 事 有的 有些 给 吧 |

Stage 9 brings back everything of HSK 1 in small adventures, one session at a time. The story, the goal and the ending are the same for everybody.
What changes with the player is only the support.

## Session 01: The Empty Seat (a prototype)

The old villager who spoke the first line of the game, 我想喝水, lays a picnic. One seat is empty and nobody says who it is for. It is the player's:
through the whole game the player listened to what others wanted, and now somebody asks the player.

New words: 喜欢, 牛奶, 苹果, 水果. Used again: 茶, 水, 喝, 吃, 想, 不, 包子, 你, 我, 什么, 请. 牛 alone is no HSK 1 word: it is shown for the joke and never asked.

| Beat | What the player does | Skill |
|---|---|---|
| The cart | Hears the names of four things | none, only met |
| The villager's cup | Hears what they like, brings it | listen |
| The closed hampers | Reads 我想吃水果。 and finds the fruit behind words: 苹果, 水, 包子 (and 茶) | read, a first guess |
| Pigsy's milk | His note says 牛□, so he brings a cow. Writes 奶 back | write |
| The little girl | She likes other things: the same words, another answer | listen |
| The empty seat | 你喜欢喝什么？ Every answer is right | none |

### Support, skill by skill (`src/game/skill.ts`)
- The save keeps the newest first tries of listening, reading and writing apart. Reading well never hides that listening is hard.
- Under 4 tries nothing is known, and the player gets the usual version. At most 60% right: more support. At least 80% over 8 tries: less. **These numbers are guesses** in `data/config.json`, to be tuned by play.
- One slip only makes the next request easier, in the same visit.
- Never counted against the player: being slow, listening again, playing without sound. Asking again earns nothing for that word, but is no miss either. A first guess never counts.

| | Listening | Reading | Writing |
|---|---|---|---|
| More support | Short sentences, and the game says that one may ask again | Pinyin under the note | Traces 奶, then its right half from memory |
| Usual | Short, then with a contrast after a clean answer | Pinyin under the note | The same |
| Less support | A contrast; strong in all three: two wishes and one refusal | No pinyin, a fourth hamper | All of 奶 from memory; strong in all three: traced once, and 牛奶 from memory on a later visit |

### The words come back
- The four words are due the next day, however the picnic went.
- The Morning Gate keeps up to 4 of its 10 places (`gate_new`) for the newest words that are due and were never asked on a later day. In a simulated save with 133 older words they came back only after weeks.
- At the gate they are not asked in writing: nobody taught how to write all of them yet. 苹果 and 水果 never stand against each other, as an apple is a fruit.

### How to open it
Since 2026-12-30 it is part of the one story, on the player's normal save: the end of the boss fight leads straight to it, and so does the old villager by the well once the Word-Eater is small. Each chapter begins and ends with a way back to the village, and the story waits at the next chapter.

By its address it is still a trial, on a save of its own; the player's own save is never written to there.
`#picnic` uses the player's own words. `#picnic-beginner`, `#picnic-reader`, `#picnic-nopen` and `#picnic-strong` use made-up players (`data/stages/picnic_players.json`).
`npm run build:trial` makes a small page with the picnic only (4.6 MB; the whole game in one file is 18.7 MB, over the 16 MB that a shared page may have).

### Choices made while building
- The camera goes close to whoever tastes something: from afar the milk moustache could not be seen.
- The three answers at the end stand on their boards as 喝水, 喝茶, 喝牛奶; the whole sentence is said and shown once chosen. Whole sentences were too small to read on a phone.

### Found while testing
- The last line always offered water, whatever the player had chosen.
- After one slip the order with two wishes got a second round, as the support was worked out anew in the middle of the scene. It is now fixed when the scene begins.

### Not checked
- On a real phone, only at phone size on a computer.
- The recorded voice by a native speaker, and the Vietnamese by the user.
- With a person: whether the end moves anybody, how long it takes, and whether the four versions feel different. The sample players only show that the rules work.
- Whether the words are remembered the next day.

The user's words after the first playtest question (2026-12-29): "everything is good". Which words were remembered the next day is not known yet.

## Session 02: The Feast (chapters 2 and 3)

The seat was kept for the player. Now the player feeds the guests, and in the end gives the seat away, with the first sentence of their own: 请坐。
The child who gets it has no name, which leads to Stage 10.

| Chapter 2, a meal for everybody (8 words) | Skill |
|---|---|
| Writes 米, 面, 条, then 饭, 饺, and parts of 菜 and 做; each brings out its dish | taught |
| One sign hangs over the wrong dish | read |
| Who is doing 做饭? | read, a first guess |
| Pigsy cooks exactly what he is told: 做, 吃 or 买, and which dish | read |
| Three guests order; three things they do not want stand beside it | listen |
| The steam washed out the menu: 米饭, 饺 | write |
| Pigsy names dishes with his eyes shut | listen |

| Chapter 3, room for one more (7 words) | Skill |
|---|---|
| Writes 多, 少, 点, 些, 坐 and a part of 都 | taught |
| Too much, too little: one sign is wrong | read |
| 多做 or 少吃: Pigsy obeys | read |
| Two guests say how much they want | listen |
| 这都是…: true only when it is true of every plate | listen |
| Signs for the table: 多, 少, 些, 坐 | write |
| The child: 请坐 | read |

- Support works as in chapter 1 (`src/game/skill.ts`), and is fitted anew at the start of each chapter: short or contrasting requests, two wishes at once for a strong player, and part of a character or all of it in writing.
- 些 and 一些 are not set against each other, nor 一点儿 and 一些, 少 and 一点儿, 饭 and 米饭: a sign with either could be true.
- 请吃 is good Chinese, so the task says plainly that the child must be asked to sit.
- 面条儿 and 一点儿 are not asked in writing at the gate: nobody wrote 儿 yet.
- Open: the Morning Gate keeps 4 places for new words (`gate_new`), and a chapter has up to 8, so a chapter's words need two days to come back.

### Found while testing
- One slip on 做 or 吃 cost 多, 少, 一点儿 and 一些 as well.
- Who knows the words but cannot write them got whole characters to write. Now a part of each is there.
- The child was hidden by the cow, by Wukong or by the edge of a phone in every scene that is about them. A test now checks that they are in plain sight.

### Not checked
- A real phone; the voice by a native speaker; the Vietnamese by the user; how long and how hard a chapter is for a person; whether giving the seat away moves anybody.

# Land 1 Plan: one session, one part

Spec: `design/land-1-spec.md`. Status: draft, waiting for the user's OK.

To start a part, open a new session and write: **"Do Session N from design/land-1-plan.md"**.

## Every stage session, in this order
1. Read the spec, this plan and the notes at the bottom. Pull the latest `main`.
2. **Check the words.** Read every entry of this session's HSK 1 file, plus the stage's own words. Give the user a list: id, current text, correction. Do not edit the data.
3. **Show a one-page stage plan:** scenes, which test comes where, and what each wrong answer does. Wait for the user's OK.
4. **Build it,** with tests and the recorded voice for its words.
5. **Check it:** play it through at computer and phone size, hear the voice, look at pictures of every scene.
6. **Hand over** a private page to play, and say what was not checked.
7. **The user plays,** then returns another day for the Morning Gate.
8. Fix what they ask for. Add the result to the notes below. The next session starts only after their OK.

A stage is done when:
- it can be finished from start to end without the keyboard,
- its new words each appear in at least 3 kinds of test, one of them from memory,
- the same kind of test never comes twice in a row,
- taking the Chinese out would break every puzzle,
- the user has played it and said OK.

## The sessions

| Session | Part | Also check | What the user reviews |
|---|---|---|---|
| **0** | Foundations | - | Is the Dry Well still as good, now with the real words? |
| **1** | Stage 1: 72 Transformations | `words_hsk1_01` | Do you see the picture in each character? |
| **2** | Stage 2: Cloud Road | `words_hsk1_02` | Can you hear the tones apart? |
| **3** | Stage 3: Pigsy's House | `words_hsk1_03` | Do the parts help you remember? |
| **4** | Stage 4: Night Market | `words_hsk1_04` | Is the rush exciting or stressful? |
| **5** | Stage 5: Lightning Workshop | `words_hsk1_05` | Did you guess a new word by yourself? |
| **6** | Stage 6: The Stuck Day | `words_hsk1_06` | Is the puzzle clear without explanations? |
| **7** | Stage 7: Who Ate the Egg? | All of the stage's sentences | Could you build your own questions? |
| **8** | Boss and the shadow movie | Weakest words so far | How much of the movie did you understand? |
| **9** | Look back at Land 1 | Morning Gate results | What should HSK 2 keep, change or drop? |

### Session 0: Foundations
Builds no new stage. It makes the later ones quick to build.
1. Bring the branch `claude/modest-newton-l6184y` (both games) onto `main`.
2. Grow the 3D game into the real project folders, following the `/prototype` skill's grow step. The prototypes stay as they are.
3. Load the word lists from `assets/data/chinese/`, so that a new file is picked up by itself. Load one land at a time, to stay light on phones.
4. Save progress by word id: met, heard, read, used, remembered on a later day.
5. Build the shared parts: walking, camera, talking, handwriting, voice, the 14-test system with 5 kinds to begin with (T5, T8, T9, T12, T13), escaped words, and the Morning Gate.
6. Test the voice service: can it make about 40 clips for one stage, in one steady voice? If not, bring the user the choices.
7. Turn the Dry Well into the village square, where the doors to the stages are. Its fire quiz goes, because 火 is an HSK 4 word.

### New kinds of test, built when first needed
| Session | New kinds |
|---|---|
| 0 | T5, T8, T9, T12, T13 |
| 1 | T1, T4 |
| 2 | T2, T7, T10 |
| 3 | T3, T11, T14 |
| 4 | T6 |
| 5 to 8 | None: more energy goes into the story and puzzles |

## Risks
| Risk | What we do |
|---|---|
| The free voice service limits or changes its voice | Tested in Session 0: it does both. The clips are now made by our own script with an open voice, no limit and no cost |
| Fun, but nothing stays in memory | The Morning Gate shows it. Under 5 of 10, we redesign before going on |
| Stages 6 and 7 are too hard for a beginner | They come last, in two chapters, with help that returns after 2 misses |
| Slow on a phone | The user tries a real phone in Session 1 |

## After Land 1
HSK 2 to 6 get their own spec, one land at a time, using what Session 9 taught us.
HSK 7 to 9 waits: its word files are about a third done.

## Notes from each session
(Newest first. Results of the Morning Gate and the user's own words go here.)

### Session 8 (2026-12-29): built, waiting for the user to play
**What there is now**
- The mouth in the village opens when all seven doors are finished, and stays open. Inside are six rounds of three tests. Each round bites away what is needed right then: the light, the bridge, the sound, the friends, the help button; in the last it is so full that it hiccups words.
- Which 18 words are asked, and how, is dealt from the player's own records (`src/game/boss.ts`, the numbers in `data/config.json`). `src/play/summon.ts` can ask any taught word in any fitting kind of test, so later lands can use it too.
- Three slips lose the round and nothing else: the same three words come back, asked in other ways, with more lamps from the second fall on.
- Then 再见, the film of the whole journey in ten scenes (`src/world/shadow.ts`), and the goodbye, written from memory. After that the mouth is a tiny cinema, where the film and the fight can be had again. A second fight takes nothing away.

**Choices made while building**
- Words that could pass for each other never stand side by side: the pairs are in `data/stages/boss_words.json`, and a test walks every word in every kind.
- What a place in the fight can never hold is one rule (`fits` in `src/game/boss.ts`), for the first deal and for every new deal after it.
- The end says how many scenes were watched without opening the meaning, and claims nothing more.

**Found by the review** (by a session that did not build it)
- After a fall in the round without sound, the new questions had to be heard: nobody could have won that round, except by guessing. It happened every time.
- "Play without sound" could leave a listening test in, for a player who knows few words.
- 了 is no longer the word Pigsy gets wrong: it has no meaning of its own to mix up.
- With all seven doors open, the closed mouth was not among the nine marked places, so it could not say which doors are left. Its test skipped that check without a word; it can not skip it any more.
- Nothing may draw from the shared random numbers while the page loads: it changes what every seeded test sees.
- In the film, Wukong stood in front of the puppets after three scenes, and on a phone a full stop could begin a row. The English said both Mum and Mom; it says Mom everywhere now, as in the word list.

**After the user's first look: "not good"** (they did not say what; the feel of the fight was the guess)
- Big moments looked like small ones. Now a won round throws the head back, with fireworks at both sides and its own sound; at the end everything holds its breath, and the monster tumbles down to a cat's size to the victory music; a bite shakes the picture; a lost lamp flares and goes up in smoke.
- The sums are in `src/game/feel.ts`, the one place that shakes or stops the game is `src/play/feel.ts`, the numbers are in `data/config.json`. Other stages can use the same two calls. The rules came from the skill `.claude/skills/game-feel`.
- A key pressed while the game stands still counts afterwards. Where the device asks for less movement, nothing shakes, flares or tumbles.
- Pictures before and after: `feel-*.jpg` in the evidence of Session 8.

**Not checked**
- On a real phone, only at phone size on a computer.
- The voice by a native speaker, and the Vietnamese by the user.
- How long the fight takes a person, and whether it is too hard for somebody who falls often.
- The single file is 17.6 MB, too big for ways that stop at 16.

### Session 9, look back
Needs the user's real Morning Gate results from later days. Nobody may make them up. Not started.

### Session 7 (2026-12-29): built, waiting for the user to play
**What there is now**
- Door 七 is open: somebody ate the egg, and everybody looks at Pigsy. For once he is innocent. The player builds the questions from boards, asks four suspects, reads their answers in a notebook, and says in Chinese who did it.
- 25 words: 猫 狗 桌子 椅子 在 里 外边 杯子 有 没有 东西 这 那, then 谁 什么 哪儿 吗 了 不 看见 知道 问 说 对 哪个. 19 tests, with a rest between the chapters.
- The boards make 108 sentences, each with or without 吗. What the game says about each one is in `src/game/egg.ts`, and a test holds all 216 answers, written by hand. Only a word that is really misused counts as a slip.
- Only one suspect says anything untrue, and the clues leave only him. Wrong accusations cost nothing.

**Choices made while building**
- 什么 and 谁 with 吗 are good Chinese: 你看见了什么吗？ asks "did you see anything?". The game says so and counts no slip.
- 你看见了谁？ and 你吃了鸡蛋吗？ are accepted. People more often say 你看见谁了？ and 你吃鸡蛋了吗？; the game never calls that order wrong. A native speaker should judge it.
- 有 没有 东西 and 这 那 are on two cards, because five words did not fit a phone.
- On a phone the notebook folds to one line while a question is on the scroll.

**Not checked**
- On a real phone, and the voice by a native speaker. All suspects share one voice.
- The Vietnamese and the new Hán Việt readings by the user, and how long a chapter takes.

### Session 6 (2026-12-29): built, waiting for the user to play
**What there is now**
- Door 六 is open: a village where today never ends. Writing 早 or 晚 really moves the sun, and the sky, the shadows, the tower clock and every villager move with it. Who is where at which hour is in `data/stages/day_routines.json`; the rules are in `src/game/day.ts`.
- 23 words: 早 晚 起床 睡觉 早上 中午 晚上 点 早饭 午饭 晚饭, then 上午 下午 半 现在 上班 下班 忙 来 去 昨天 今天 明天. 20 tests, with a rest between the chapters.
- The puzzle is a chain of four favours. The player reads the notices on the doors, moves the sun to the right hour and meets the right person. At the end three lanterns get their names back, and the first new day comes.
- Nothing carried is lost for good: past 22:00 the day jumps back to 6:00, and the thing flies home. Two misses bring help.

**Choices made while building**
- No sensible hour is called wrong: where two hours would do, the wish itself gives the reason for one. A test walks every order the boards can make.
- Of 晚 the player writes only 免, and of 起 觉 班 only a part.
- Taking a wrong hour blames no word, unless the boards named it.

**Found by the review, for later stages too**
- True and false must not take turns: three tests could be passed by walking 对, 不对, 对.
- What the clock shows is what counts, not a hidden number behind it.
- Every character written from memory must have been taught (床 and 在 had not been).

### Session 5 (2026-12-29): built, waiting for the user to play
**What there is now**
- Door 五 is open: the workshop of a thunder spirit who has all the power and no word to pour it into. The player carries 电 to another word-part, lightning joins them, and a real word becomes a machine that stays. The rules are in `src/game/wordforge.ts`, the forge in `src/play/spark.ts`.
- 20 words: 电话 电视 电脑 看 听 说话 打电话 电影 好看 好听, then 车 火车 开 开车 飞机 手机 书 饭店 书店 电影院. 19 tests, with a rest between the chapters.
- The best moment: the player opens the bookshop with 书 + 店, a word nobody taught.
- Other real words really happen too: 开火 fires a cannon, 书院 is a school of the old days.

**Choices made while building**
- All stages share one table of step names. Two stages with the same name sent the player into the wrong stage and changed the saved place, so `addSteps` now stops with an error when a name is taken. Stage prefixes in use: c f g h k l m r s w wa wb dy, and eg ea bo for the stages to come.
- A slip names its word exactly (`src/game/order.ts`): 车 no longer costs 火车.
- `src/content/content.ts` loads every `data/stages/*_lines.json` by itself. `tests/unit/lines.test.ts` checks all lines.

**Word check, to pass on to Antigravity** (all 100 words of `words_hsk1_05` and `_06`)
- To correct: hsk1_0257 衣服, "Bộ quần áo này" should be "Chiếc áo này". hsk1_0275 早上, "Buổi sáng tôi đi học" should be "Buổi sáng tôi đến trường". hsk1_0222 我们, "Ngày mai chúng ta cùng đi học" should be "Ngày mai chúng ta cùng đến trường". hsk1_0077 和 now also says "êm dịu, hòa hoãn", which is far above its level and shows on the cards: "và; với" is enough.
- Worth checking: hsk1_0218 喂 is usually said wéi on the phone. hsk1_0293 中学生 has xuéshēng, hsk1_0249 学生 has xuésheng. hsk1_0211 uses 来自, above its level.
- HSK levels were not compared with the published list.

**Not checked, for Sessions 5 and 6**
- On a real phone, only at phone size on a computer.
- The voice by a native speaker. The Vietnamese, the new Hán Việt readings and the list of "not a word" pairs in `src/game/wordforge.ts` by the user (好影 is the least sure). 睡觉 has no Hán Việt reading, on purpose.
- How long the stages take a person, and the results of the Morning Gate.

### Session 4 (2026-12-29): built, waiting for the user to play
**What there is now**
- Door 四 in the village is open. It leads to a night market by a river, where the heroes run a stall to save one hundred coins for the ferry. The coins pile up on the stall, and at the end the ferry sails. The game saves at every step, with a rest at midnight.
- 21 words (吃 茶 包子 鸡蛋 好吃 买 卖 个 两 五 六, then 七 八 九 百 钱 块 多少 太 贵 便宜). 19 tests: T5 ×3, T6 ×3, T12 ×3, T7 ×2, T8 ×2, T9 ×2, T11 ×2, T4, T13. Never the same kind twice in a row. A clean run passes every word in 3 kinds, one from memory; an automatic check plays it and counts.
- T6, Do As I Say, is new: the player builds an order word by word, and Pigsy does exactly that. Say 买 in place of 卖 and he buys the guest's buns with your stool. Only the wrong word counts as missed.
- T7, Rush: guests order in spoken Chinese. When they wait too long they ask again, and Pigsy eats from the stock.
- 70 new voice clips. The check of all 204 clips found none to listen to again.

**Choices made while building**
- T5, T8, T11 and T12 were added to the kinds the spec names, so that every word gets three kinds and one from memory.
- 两 is taught as the two for counting things, next to 二 for the number.
- Tests that several stages share are now in `src/play/craft.ts`, and T6 is in `src/play/order.ts`. Stages 2 and 3 use the shared ones too.
- When characters run about (T4) in Stages 3 and 4, the camera now shows the whole yard. On a phone they used to run out of the picture.
- GitHub runs the browser tests on several machines at once (eight since Session 6), because one machine was near its 15-minute limit.

**Word check, to pass on to Antigravity**
- To correct: hsk1_0157 便宜 and hsk1_0065 贵, "Bộ quần áo này" should be "Chiếc áo này". hsk1_0167 去, "Ngày mai tôi đi học" should be "Ngày mai tôi đến trường".
- Could be better: hsk1_0091 鸡蛋 uses 早餐 (HSK 4 in our list): 早饭. hsk1_0155 uses 礼貌, above its level.
- HSK levels were not compared with the published list.

**Not checked**
- On a real phone, only at phone size on a computer.
- The voice by a native speaker, and the 18 new Hán Việt readings and the Vietnamese by the user.
- How long the stage takes a person, and the results of the Morning Gate for Stages 1 to 3.

### Session 3 (2026-12-29): built, waiting for the user to play
**What there is now**
- Door 三 in the village is open. It leads to Pigsy's yard: first the ruined house comes together piece by piece, then a borrowed family moves in. The game saves at every step, with a rest between the two.
- 17 words (家 女 男 好 字 他 她 你好, then 妈妈 爸爸 哥哥 弟弟 姐姐 妹妹 爱 谢谢 是). 17 tests: T3 ×3, T5 ×3, T12 ×3, T8 ×2, T11 ×2, T14 ×2, T4, T9. Never the same kind twice in a row. A clean run passes every word in 3 kinds, one from memory; an automatic check plays it and counts.
- T3, Word Forge: pick up two parts and join them. A wrong pair can make another real character (宀 + 女 = 安), and the game says what it means.
- T11, First Guess: guess a word nobody taught from its parts (你好, 妈妈, 妹妹). A wrong guess costs nothing.
- T14, Correct Pigsy: he reads a character wrongly, and the player walks to the part that proves it.
- The Morning Gate and the escaped words use T3 too.
- New voice clips for all 17 words, their examples and 8 lines of the stage. The check of all 134 clips found none to listen to again.

**Choices made while building**
- T4, T9 and T12 were added to the kinds the spec names, so that every word gets three kinds and one from memory.
- As before, each word (or its meaning part) is written once over a faint guide before its other tests. It counts for nothing.
- The neighbours play the family, so 女 and 男 in the first half are the same people as 妈妈 and 爸爸 in the second.
- 女 counts as tested in the forge when it is a part of 好 and 她.
- A paper card no longer covers the panel and its Continue button, in every stage.

**Word check, to pass on to Antigravity**
- To correct: hsk1_0114 吗 and hsk1_0149 你们, xuéshēng should be xuésheng, as in hsk1_0249. hsk1_0105 块, "Bộ quần áo này" should be "Chiếc áo này". hsk1_0132 哪, example 你是哪国人？ "Bạn là người nước nào?"
- Could be better: hsk1_0125 面包 uses 早餐 (HSK 4 in our list): 早饭我吃面包。; hsk1_0130 你叫什么名字？
- HSK levels were not compared with the published list.

**For the next sessions**
- `src/play/forge.ts` (T3) and `src/play/mend.ts` (T8, T12 on boards) work in any place. T5, T9, T11 and T13 moved to `src/play/craft.ts` in Session 4; T14 is still in `src/stages/house.ts`.
- `kin()` in `src/world/models.ts` makes the six people of the family.

**Not checked:** a real phone, how long it takes a person, the new clips by a native ear, the Vietnamese wording and the 15 new Hán Việt readings by the user.

**Morning Gate result and the user's words:** to come.

### Session 2 (2026-12-29): built, waiting for the user to play
**What there is now**
- Door 二 in the village is open. It leads to two islands in the sky: the cliff village and the springs. The game saves at every step, with a rest between the two.
- 14 words, 3 of them from the well (水, 喝, 我). 15 tests: T2 ×5, T12 ×4, T7 ×2, T9 ×2, T10 ×2. Never the same kind twice in a row.
- T2, Tone Flight: hear a word, then fly the cloud along the tone's shape. The right shape always comes from the pinyin in the word list. A wrong shape brings what that sound means: 睡 puts the village to sleep, 鱼 rains fish.
- T7, the rush: customers order and get more impatient. A late one calls again, and nothing is lost.
- The Morning Gate and the escaped words use T2 too.
- Listening tests need sound. With the sound off, the game says so and offers a button; it does not show the pinyin.
- 37 new voice clips. In the check every single word measures as its written tone.

**Choices made while building**
- As in Stage 1, each word (or its meaning part) is written once over a faint guide before its first test. It counts for nothing.
- Tone 3 is drawn as a low dip, because this voice goes low and hardly rises again.
- 鱼 (HSK 2) and 个 are heard or shown, never tested.
- The game does not compare the tones with Vietnamese ones.

**Word check, to pass on to Antigravity**
- Could sound more natural, Vietnamese: hsk1_0065 贵 "Chiếc áo này đắt quá."; hsk1_0085 家 "Nhà tôi rất gần trường."; hsk1_0090 家人 "Người nhà tôi đều rất khỏe mạnh."; hsk1_0100 看病 "đi khám bệnh"; hsk1_0077 和 "Tôi học cùng bạn cùng lớp."
- Could sound more natural, Chinese: hsk1_0099 看 我晚上常常看电视。
- HSK levels were not compared with the published list.

**For the next sessions**
- `src/game/tones.ts` turns pinyin into shapes, `src/world/ribbons.ts` draws them. Stage 7 can use both.
- `bake()` can now join what was joined before without losing its colours.
- The single-file game grew by about 1 MB (1.9 MB zipped), mostly voice.

**Not checked:** a real phone, how long it takes a person, the new clips by a native ear, the Vietnamese wording and the 12 new Hán Việt readings by the user.

**Morning Gate result and the user's words:** to come.

### Session 1 (2026-12-29): built, waiting for the user to play
**What there is now**
- Door 一 in the village is open. It leads to four small places in a row: the falling gate, the mouse hole and the river, the living lifts, the top of the mountain. The game saves at every step, and each place offers to go home for a rest.
- 12 new words, 19 tests: T1 ×6, T4 ×3, T5 ×3, T8 ×2, T13 ×5. Never the same kind twice in a row. A clean run passes every word in 3 kinds, one from memory; an automatic check plays it and counts.
- Before its first test each word is written once over a faint guide, and the world answers. The plan the user approved did not name this step. It is there because most of these words are written from memory a little later. It counts for nothing.
- A card then shows the picture turning into the character, marked as a real origin or a memory trick. All 12 are real origins.
- New kinds T1 (`src/stages/mountain.ts`) and T4 (`src/play/crowd.ts`). The Morning Gate and the escaped words use T4 too.
- A slip now counts only against the words that were mixed up, not against every word of a longer test.
- 13 new voice clips: the example sentence of each word, and 人很小，天很大。

**Decided by the user (2026-12-29):** keep all 19 tests, with a rest after Scene 2.

**Word check, to pass on to Antigravity**
- To correct: hsk1_0022 穿, drop "đeo" (that is 戴). hsk1_0028 大学, example 她在中国上大学。 hsk1_0047 读书, English "He is reading at the library."
- Could sound more natural: hsk1_0011 桌子旁边; hsk1_0022 "một chiếc áo mới"; hsk1_0034 a new example, as 手机 is more usual there; hsk1_0042 他每天读两个小时书。; hsk1_0225 桌子下面.
- HSK levels were not compared with the published list.

**For the next sessions**
- A place of its own: `src/world/mountain.ts` builds it, `showPlace()` swaps it in, `src/play/here.ts` says who draws it.
- Each step says how it leaves the world (`end`), so any step can be opened directly.
- The voice tool needs Python 3.12; with 3.13 its packages do not install.

**Not checked:** a real phone, how long it takes a person (more than the planned 8 to 10 minutes is likely), the new clips by a native ear, the Vietnamese wording by the user.

**Morning Gate result and the user's words:** to come.

### Session 0 (2026-12-29): built, waiting for the user to play
**What there is now**
- The game lives in `src/`, `data/`, `assets/` and `tests/`. The prototypes are untouched.
- The Dry Well is the village square: seven stage doors, all still closed. The fire quiz is gone. 门 and 山 went too, as they are not in HSK 1.
- Words come from `assets/data/chinese/`. A new `words_hsk1_07.json` was tried on a copy and got in without any list to change. Each land is its own download.
- Test kinds T5, T8, T9, T12, T13, escaped words and the Morning Gate all work and are played by automatic checks.

**The voice service (item 6)**
- The free service (Fish Audio through OpenRouter) made 45 of 45 clips in one go, but allows only 50 requests a day, and without a named voice the speaker changes each time. The one steady named voice was low and creaky, with tones hard to hear.
- So the clips now come from Kokoro, a free open voice, run by `tools/voice/make_voice.py`: 45 of 45 clips, one speaker. A pitch check found the written tone in all 28 single words. No native speaker has listened yet.
- Decided by the user (2026-12-29): keep this voice for Land 1.

**For the next sessions**
- Help fades word by word, with each word's own run of right answers, not once for the whole game.
- Stages 1 and 2 may meet words the square has already taught: 我, 想, 喝, 水, 包子, 茶.
- `data/han_viet.json` holds the Hán Việt readings shown on the cards. They were written by Claude and the user has not gone through them all. Decided by the user (2026-12-29): 包子 keeps "bao tử", though it also means "stomach" in Vietnamese.

**Not checked:** a real phone, the voice by a native ear, the Vietnamese wording by the user.

**Morning Gate result and the user's words:** to come.

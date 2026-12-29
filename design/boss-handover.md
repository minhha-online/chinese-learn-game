# Session 8: the boss and the movie, hand-over

For whoever finishes it, from any account. The work is on the branch `stage-8`, which also holds Stages 1 to 7. It is not on `main`: it has not been reviewed.

## What is there
- **The fight:** `src/game/boss.ts` (which words, which kinds; pure and seeded), `src/play/summon.ts` (puts any word into a test), `src/stages/boss.ts` (six rounds, lamps, losing, saving), `src/world/boss.ts` (the hall).
- **The ending:** `src/stages/ending.ts` (再见, the film, the goodbye), `src/world/shadow.ts` (the puppets), and the changed village in `src/stages/square.ts`.
- **Data:** `data/stages/boss_lines.json`, `data/stages/boss_words.json`, the `boss_` and `bite_` numbers in `data/config.json`. All voice clips exist (`make_voice.py --list` says nothing is missing).
- **Tests:** `tests/unit/boss.test.ts`, `tests/integration/boss.spec.ts`.

Checked when this was written: `tsc` is clean, 109 unit tests pass, `npm run build:single` works (17.6 MB).

## What is left
1. **Run `boss.spec.ts` as a whole.** That has not been confirmed on this commit. The last test, the cinema in the village, is new. Then run every other browser test: `audio.ts`, `panel.ts`, `play.ts`, `square.ts` and `main.ts` changed.
2. **Look at every kind of test, every round and every film scene**, on desktop and at 390x780, in Vietnamese and English. The builder was in the middle of this, and had just made the train and the plane on the puppet sticks smaller.
3. **Go through the corrections below** one by one: written in the code does not mean checked.
4. **Keep the pictures** in `production/qa/evidence/session-8` (8 MB at most). There are none yet.
5. **A review by someone who did not build it**, as Stages 5 to 7 had: Chinese, tones, Vietnamese, English, code. In all three it found real faults.
6. **Notes of Session 8** in `design/land-1-plan.md`, then merge into `main` when every test passes. Delete this file then, or keep only what the notes do not say.

The single file is above 16 MiB now, so it can only be handed over in ways that allow a bigger file.

## Lessons from the reviews of Stages 5 to 7
- True and false must not take turns, and no fixed pattern may win.
- Possible Chinese is never called wrong (什么…吗, 看好, other word orders).
- Only words that a stage taught may be needed, also single characters in writing from memory.
- The answer must not be readable elsewhere in the picture, in the hint, or by elimination.
- Every word a slip can name must be in the step's `words`.
- Step names are shared by all stages. The boss uses `bo_`.

## Corrections to the plan
1. The line for 你好 is 你好！你是谁？, because a child does not greet Mum with 你好.
2. 飞机下来了 is "Máy bay xuống rồi!".
3. The story of 再 on the card is marked as a memory trick. The one of 见 is a real origin.
4. 不好吃！ is only the creature's joke: no red mark and no sad sound after a right answer.
5. One tap never costs two lamps: double press, a touch during an animation, time running out.
6. True or false is shuffled, and a test shows that no fixed pattern gets through.
7. Words with nearly the same meaning never stand side by side. This is data plus an automatic check over all words. A "wrong" sentence must be false in the scene, not only different.
8. No giveaway by class, such as one food among two numbers when a food is asked for.
9. Slips and right answers go through `miss()` and `right()` like everywhere. At most one miss for a word in a round.
10. Help in Vietnamese or English the first time a kind appears, after a slip, and on "Gợi ý" / "Hint".
11. Round 3 takes the sound away: it must be clear that the phone is not broken, the sound always comes back, and the player's own mute setting is never touched.
12. Round 5 takes the help away, but after a slip it is back. Nobody gets stuck.
13. The film works without sound, waits for the player at every scene, and never flashes fast.
14. The end card says how many scenes were watched without opening the meaning, and claims nothing more. Beside it, one line asks whether the story was clear.
15. Fighting again takes nothing away.
16. The mouth opens when all seven doors are finished. A stage counts as finished when all its words were tested, or when its saved place says `done`. Once open, it stays open.

## The plan, as accepted
(The corrections below it win where they differ.)

### Story
1. The Word-Eater bites the last lights out of the village and pulls you into its belly, a dark theatre with a paper screen.
2. It bites away whatever you need at that moment, and each word you win back flies onto the screen as a paper puppet.
3. Empty, it shrinks to the size of a cat, with one word still under its tongue: 再见. It ate that word first.
4. People always ran from it, so it thinks 再见 means "gone for ever". You show it 再 (again) + 见 (see): see you *again*.
5. It gives up the word, plays your adventure as a movie, and you say 再见 at the door. In the village its mouth is now a tiny cinema.

### When it opens
- **All seven doors finished.** The movie retells all seven, and doors 5 to 7 still blame a villain who would already be forgiven.
- **Finished means every word of the stage was tested at least once.** `save.at.x === 'done'` will not do, because re-entering a stage overwrites it.
- **What the player sees before:** the mouth has seven big teeth, and each finished door knocks one out. Looking inside says "It still has 3 teeth: doors 五, 六, 七."
- All doors can be entered in any order today, so partial saves are real. Opened directly from a save with fewer than 24 tested words, the boss sends the player home kindly.

### Arena and biting
- One hall: ribs like roof beams, an ink floor, a broken bridge to the paper screen, and the big head behind it.
- **A bite:** the head lunges and crunches (`sfx.bite`), and the thing loses its colour and is gone with a tooth-shaped edge. The creature says 好吃！没有了！ On a win it spits the thing out: 不好吃！
- Wukong carries **3 lamps** per round. Each miss costs one, and the head comes a step closer.

### Rounds: 6 × 3 tests, one word each
| Id | Bitten | Why it is needed now | Kinds |
|---|---|---|---|
| `bo_1` | The light | The way cannot be seen, only heard | T10, T2, T9 |
| `bo_2` | Three bridge planks | No way over the ink: become, forge or catch a plank | T1, T3, T4 |
| `bo_3` | The sound. The ♪ button has a bite in it, and all is silent until the word is won | Friends cannot hear you, so read | T5, T14, T6 |
| `bo_4` | Sandy, Tripitaka, Pigsy | Four must push the last gate | T12, T6, T9 |
| `bo_5` | The game's help: meanings, pinyin and choices fade from the panel | Only your memory is left | T8, T13, T12 |
| `bo_6` | Nothing: it is too full and hiccups words out | Catch them before it swallows them again | T7, T5, T3 |

- **T7** uses its own word plus two already won in this fight.
- **T10:** a lit paper shows a meaning, and three dark lanterns each say a word when touched.
- **T1:** the gap shows a meaning, and Wukong becomes the character he walks to. A wrong one splashes into the ink.
- **T14:** Pigsy reads a real sentence but gives the meaning of its twin (我买包子 / 我卖包子). Walk to the word he got wrong.
- **T6:** build a stage sentence from its own words. The swaps are words of the same class.

**Wrong answers.** One gag per word class (12 classes), filled with the chosen word: food is eaten and burped, a time makes the sun jump, a person is mimicked, a number is counted on its teeth. The long gag plays once per class per round, then a short one. The winning spit-out is always the bigger show, so nobody has to fail on purpose to laugh. The text says "that says X, we need Y", never "that is not Chinese".

**Losing.** At 0 lamps it swallows you (太好吃了！), you sit among the words with Pigsy, it hiccups (不好吃！), and you are back at the start of the round, inky.
- About 6 seconds, nothing lost.
- The same three words return in other kinds, easier after two misses.
- Second fall: 5 lamps and all help back. Third fall: Tripitaka also takes one wrong choice away.

**Help.** The instruction is a short spoken Chinese line. Vietnamese or English shows the first time a kind appears, after any miss, and on the button "Gợi ý" / "Hint". Opening it costs no lamp, but the word no longer counts as first try. When a test's prompt is a meaning, that meaning stays translated: a sentence hole like 我喝□ has several right answers.

### Flow and saves
`bo_intro` → `bo_1` to `bo_6` → `bo_small` → `bo_guess` (T11) → `bo_teach` → `bo_try` (T9) → `bo_film` → `bo_bye` (T13) → `bo_end` → village.

- It saves at every test: deal, position, lamps and falls. A reload gives no lamps back.
- Rest buttons after rounds 2 and 4 and before the movie.
- About 21 tests. My guess is 14 to 17 minutes for a strong player and 20 to 24 for a weak one. Only play will tell.
- With the sound off: a button "play without sound" re-deals with no listening kinds.

### Word choice: `src/game/boss.ts`, pure, seeded
**Who can be asked, or stand beside as a wrong choice:** only words already tested (`last >= 0`). Sentences may use only such words, plus 很, 想, 请 and 的, which their stage already showed.

**Weakness score**
- escaped +8
- +4 per miss, up to 3
- due +3
- +3 for each kind short of three
- +2 if never written from memory
- up to +7 for days unseen, up to −3 for a streak
- ties by the seeded rng

**Deal:** the weakest word that fits a kind still open in the round, never the kind just played, never the kind it was last missed in.
- No word twice.
- At most 18 ÷ (stages met) words per stage. Escaped or missed words ignore that cap.
- If nothing fits, widen to any kind, then reuse a word in a new kind.

**What each kind can ask, of the 132 taught words**

| T1 | T2 | T3 | T4 | T5 | T6 | T7 | T8 | T9 | T10 | T12 | T13 | T14 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 65 | 65 | 20 | 65 | 121 | 121 | 121 | 55 | 121 | 121 | 121 | 35 | 69 |

- Every word fits at least two kinds.
- 11 grammar and measure words (了 吗 个 块 太 点 在 不 是 里 两) are asked only inside sentences.
- Only 你好 has no kind from memory; one new line fixes that.
- T14, T9 and T6 find their sentence twins by themselves: 135 pairs exist already.
- T11 is only for 再见.

**Worked examples (script output)**

| Round | Perfect, 132 words | Weak, 30 escaped | Three stages, 43 words |
|---|---|---|---|
| 1 | 下 T2, 一 T10, 小 T9 | 睡 T10, 四 T9, 买 T2 | 人 T2, 月 T10, 三 T9 |
| 2 | 学 T1, 我 T4, 他 T3 | 卖 T1, 晚 T4, 你 T3 | 天 T1, 二 T4, 他 T3 |
| 3 | 雪 T14, 爸爸 T5, 是 T6 | 哪儿 T14, 没有 T5, 谢谢 T6 | 我 T14, 睡 T5, 她 T6 |
| 4 | 卖 T12, 贵 T6, 茶 T9 | 口 T9, 要 T12, 姐姐 T6 | 雨 T9, 水 T12, 爸爸 T6 |
| 5 | 书店 T12, 看 T8, 火车 T13 | 好吃 T12, 电话 T13, 八 T8 | 女 T8, 家 T13, 姐姐 T12 |
| 6 | 晚 T7, 今天 T5, 问 T3 | 打电话 T7, 妈妈 T5, 开车 T3 | 口 T7, 热 T5, 你 T3 |

- **Perfect:** all seven stages appear, and the longest unseen come first.
- **Weak:** all 18 are escaped words, including all 7 that were missed twice, each in another kind than the one missed.
- **Three stages:** six words from each, nothing unmet. In play the mouth would still be closed; this case guards old or edited saves.

A clean streak also gives four choices instead of three, a shorter T7 clock and closer look-alikes.

### 再见: three kinds, one from memory
1. **T11 `bo_guess`:** the board 再见, told that 再 is "again"; 见 is known from 看见. Three little scenes: a friend waves, goes and comes back / Pigsy eats a second bun / someone with covered eyes. A wrong guess costs nothing.
2. **Teach:** 再 (6 strokes) and 见 (4) over a faint guide, not counted. Card with Hán Việt *tái kiến*.
3. **T9 `bo_try`:** the little creature practises. Someone arrives or leaves; does 你好 or 再见 fit? Shuffled. 谢谢 is left out, as a leaving guest may well say it.
4. **T13 `bo_bye`:** after the movie it stands at the door, one paw half raised, silent. Write 再见 from memory. The movie never shows or says the word.

### The movie: 《你好！》
Paper puppets lit from behind; the creature turns the crank. Voice and Chinese only, no pinyin, no translation. (*) = the variant or clip depends on this player, or exists already.

| Scene | zh | pinyin | vi | en | taught in |
|---|---|---|---|---|---|
| Title | 你好！ | Nǐ hǎo! | Xin chào! | Hello! | 3 |
| 1 | 这是我家。没有人来。 | Zhè shì wǒ jiā. Méiyǒu rén lái. | Đây là nhà tôi. Chẳng có ai đến. | This is my home. Nobody comes. | 7 3 2 1 6 |
|  | 我爱吃字！ | Wǒ ài chī zì! | Tôi thích ăn chữ! | I love eating words! | 2 3 4 |
| 2 | 你来了。 | Nǐ lái le. | Bạn đến. | You came. | 2 6 7 |
|  | 人很小，天很大。* | Rén hěn xiǎo, tiān hěn dà. | Người thì nhỏ, trời thì to. | People are small, the sky is big. | 1 |
| 3 | 妈妈要水，八戒说：“睡！” | Māma yào shuǐ, Bājiè shuō: “Shuì!” | Mẹ muốn nước, Bát Giới nói: “Ngủ!” | Mum wants water, Pigsy says: “Sleep!” | 3 2 7 |
|  | 妈妈睡觉了，猫睡觉了！ | Māma shuìjiào le, māo shuìjiào le! | Mẹ ngủ mất, mèo ngủ mất! | Mum is asleep, the cat is asleep! | 3 6 7 |
| 4 ▲ | 家里没有人。 | Jiā lǐ méiyǒu rén. | Trong nhà không có ai. | There is nobody in the house. | 3 7 1 |
|  | 你说：“你好！” | Nǐ shuō: “Nǐ hǎo!” | Bạn nói: “Xin chào!” | You say: “Hello!” | 2 7 3 |
|  | 爸爸来了，哥哥来了，妹妹来了。 | Bàba lái le, gēge lái le, mèimei lái le. | Bố đến, anh đến, em gái đến. | Dad comes, Big Brother comes, Little Sister comes. | 3 6 7 |
| 5 | 晚上，你卖包子。 | Wǎnshang, nǐ mài bāozi. | Buổi tối, bạn bán bánh bao. | In the evening you sell buns. | 6 2 4 |
| ▲ | 八戒不买，他吃！ | Bājiè bù mǎi, tā chī! | Bát Giới không mua, hắn ăn! | Pigsy does not buy. He eats! | 7 4 3 |
| 6 ▲ | 你开火车，八戒开飞机。 | Nǐ kāi huǒchē, Bājiè kāi fēijī. | Bạn lái tàu hỏa, Bát Giới lái máy bay. | You drive the train, Pigsy flies the plane. | 2 5 |
|  | 不好！飞机下来了！ | Bù hǎo! Fēijī xiàlai le! | Nguy rồi! Máy bay rơi xuống! | Uh-oh! The plane is coming down! | 7 3 5 1 6 |
| 7 | 今天，今天，今天……没有明天。 | Jīntiān, jīntiān, jīntiān... méiyǒu míngtiān. | Hôm nay, hôm nay, hôm nay... không có ngày mai. | Today, today, today... no tomorrow. | 6 7 |
|  | 我吃了明天！ | Wǒ chīle míngtiān! | Tôi đã ăn mất ngày mai! | I ate tomorrow! | 2 4 7 6 |
|  | 你说：“早！”明天来了！ | Nǐ shuō: “Zǎo!” Míngtiān lái le! | Bạn nói: “Sớm!” Ngày mai đến rồi! | You say: “Early!” Tomorrow is here! | 7 6 |
| 8 | 谁吃了鸡蛋？* | Shéi chīle jīdàn? | Ai đã ăn quả trứng? | Who ate the egg? | 7 4 |
|  | 八戒说：“不是我！” | Bājiè shuō: “Bú shì wǒ!” | Bát Giới nói: “Không phải ta!” | Pigsy says: “It was not me!” | 7 3 2 |
|  | 爸爸说：“对，我吃了。” | Bàba shuō: “Duì, wǒ chī le.” | Bố nói: “Đúng, bố ăn rồi.” | Dad says: “Yes, I ate it.” | 3 7 4 |
| 9 (fell)* | 今天，我吃了你。不好吃！ | Jīntiān, wǒ chīle nǐ. Bù hǎochī! | Hôm nay tôi ăn bạn. Chẳng ngon! | Today I ate you. Not tasty! | 6 4 7 |
| 9 (never fell)* | 今天，我要吃你。你说：“不要！” | Jīntiān, wǒ yào chī nǐ. Nǐ shuō: “Bú yào!” | Hôm nay tôi muốn ăn bạn. Bạn nói: “Đừng!” | Today I wanted to eat you. You said: “Don’t!” | 6 2 4 7 |
| 10 | 现在有人来了！ | Xiànzài yǒu rén lái le! | Bây giờ có người đến rồi! | Now someone has come! | 6 7 1 |
|  | 明天你来吗？ | Míngtiān nǐ lái ma? | Ngày mai bạn đến chứ? | Will you come tomorrow? | 6 2 7 |

I split every line into words by script. The only words outside the taught list are 很 (in lines of Stages 1, 4 and 6) and 八戒 (Stage 7).

**What this player did:** scene 9; their 18 won words hang as paper characters around the screen and roll as the credits; words that fought back glow red.

**How we notice they understood, without a quiz**
- At the three ▲ the player is the puppeteer: the line is said, and they carry one of three puppets to the light. For the train line the choices are the right pair, the pair swapped, and both in the train. The wrong puppet plays its silly scene, the audience laughs, and they choose again. No kind, no score on words.
- Each scene has "Hear again" and "Show the meaning".
- The end card says "You understood 9 of 10 scenes without opening the meaning", which answers your question to the user. The movie can be seen again in the village, with or without translation.

### Spoken fight lines
| Use | zh | pinyin | vi | en |
|---|---|---|---|---|
| Start | 我要吃字！ | Wǒ yào chī zì! | Ta muốn ăn chữ! | I want to eat words! |
| Bite | 好吃！没有了！ | Hǎochī! Méiyǒu le! | Ngon! Hết rồi! | Tasty! All gone! |
| Spit | 不好吃！ | Bù hǎochī! | Chẳng ngon! | Not tasty! |
| Swallow | 太好吃了！ (exists) | Tài hǎochī le! | Ngon quá! | So tasty! |
| Goodbye | 你去哪儿？ | Nǐ qù nǎr? | Bạn đi đâu? | Where are you going? |
| T10, T2, T7 | 听！哪个对？ | Tīng! Nǎge duì? | Nghe! Cái nào đúng? | Listen! Which is right? |
| T9 | 对吗？ | Duì ma? | Đúng không? | Is it right? |
| T5, T14 | 哪个不对？ | Nǎge bú duì? | Cái nào sai? | Which is wrong? |
| T4 | 字在哪儿？ | Zì zài nǎr? | Chữ ở đâu? | Where is the word? |
| T1 | 你是什么？ | Nǐ shì shénme? | Bạn là gì? | What are you? |
| T3, T12, T8 | 这是什么字？ | Zhè shì shénme zì? | Đây là chữ gì? | What word is this? |
| T13 | 这是什么？ | Zhè shì shénme? | Đây là gì? | What is this? |
| T6 | 你说，八戒听。 | Nǐ shuō, Bājiè tīng. | Bạn nói, Bát Giới nghe. | You speak, Pigsy listens. |
| For 你好 T12 | 你好，妈妈！ | Nǐ hǎo, māma! | Con chào mẹ! | Hello, Mum! |

### After the victory
The mouth has a paper screen in it, lanterns for eyes and a ticket stool. The small Word-Eater sits there and says 你好！ when you come near. It offers the movie or another fight, which is dealt anew. A lantern string runs from the mouth to the well. Escaped words still hide in the village, "because it still sneezes".

### Files
- **New:** `src/stages/boss.ts`, `src/world/boss.ts`, `src/game/boss.ts` (score, deal, sentence twins, finished stages), `src/play/summon.ts` (T1, T6, T7, T10, T14 for any word), `data/stages/boss_lines.json`, `data/stages/boss_words.json` (words per stage, classes), tests.
- **Shared, by adding:**
  - `main.ts`: the way in.
  - `square.ts`: the mouth and the changed village.
  - `scene.ts` and `models.ts`: teeth, small creature, more things for T13.
  - `play.ts`: an optional `onMiss` on a step.
  - `panel.ts`: ♪ and help "bitten".
  - `cards.ts`: 再 and 见.
  - `config.json`, `voice_list.json`, `han_viet.json`.
- **The Morning Gate stays as it is.** `ask.ts` only exports what I reuse.

### Tests
- **Unit:** 500 seeds × (perfect, weak, three stages, 24 words): 18 tests, no kind twice in a row, no unmet word anywhere, every twin and swap has a different meaning. Finished-stage rule. Movie and fight lines against the taught list.
- **Browser:**
  - a clean run for a perfect and a weak save, with 再见 coverage
  - every kind right and wrong
  - fall 1, 2 and 3; reload mid-round
  - closed mouth with 0, 3 and 6 doors
  - the answer readable nowhere while writing
  - true/false not alternating
  - no sound; English without Vietnamese; taps only
  - cards at 390×780 in both languages with the wide font
  - both film variants, the wrong puppets, the village after
- Pictures of every kind and scene, phone first.

### Voice and size
About 36 new texts, some 72 clips with the slow versions: 0.75 MB, about 1 MB in the single file.

### Risks
- **Words with near-equal meanings** (早上/上午, 二/两, 睡/睡觉): never side by side. In holes one character stays, or the caption carries the difference.
- **Any-word tests can look bare.** The hall must do the work: lamps, planks and friends come back visibly.
- **T13** knows 35 words only if things from other stages' places can be shown here. If not, about 20; the deal copes.
- **Stages 6 and 7** are still changing; I re-run the checks on their lines after your merge.

### Ideas I rejected
- Opening after three doors with holes in the movie: weakens the one big moment.
- 再见 in the movie: gives away the memory test.
- Bites chosen by theme (food round, time round): then weak words could not be picked.
- Comprehension questions after the film: a quiz page.
- A health bar for the boss: the lit screen shows it better.
- A creature that was never given words: that is the Thunder Spirit of Stage 5.
- Making the Morning Gate use the new kinds now: risk without need.
- T11 for already known words: that is not a guess.

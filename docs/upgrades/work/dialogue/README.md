# U06 · Characters who remember: handoff to X03

Built on its own. The running game does not load it.

![On a phone: a greeting after a month away, and the card list](phone.png)

## What there is

`src/upgrades/dialogue/`: `cards.ts` (twelve cards and the plain hello), `select.ts` (`select`, `safeName`, `daysAway`), `facts.ts` (`factsFrom`), `view.ts` (`showGreeting`). Preview: `tools/upgrades/dialogue/`.

## The cards

All speakers are off until X03 puts them in a scene. None has an approved recording, so each is shown as text. All the Chinese, Vietnamese and English is a draft: **nobody has reviewed it** (U04).

| Key | Scene | When | Chinese | Vietnamese | English | HSK | Audio | Review |
|---|---|---|---|---|---|---|---|---|
| `villager.first` | square | never met | 你好！欢迎你来！ | Chào bạn! Mừng bạn đến! | Hello! Welcome! | 3 | text only | pending |
| `villager.well` | square | well_restored | 现在有水喝了。谢谢你！ | Giờ có nước uống rồi. Cảm ơn bạn! | Now there is water to drink. Thank you! | 1 | text only | pending |
| `villager.away` | square | 14+ days away | {name}，好久不见！ (short: 你来了！) | {name}, lâu rồi không gặp! | {name}, long time no see! | 3 | text only | pending |
| `villager.talk` | square | any time | 今天很忙吗？请坐，喝茶吧。 | Hôm nay bận lắm không? Mời ngồi, uống trà nhé. | Busy today? Sit down and have some tea. | 2 | text only | pending |
| `merchant.first` | market | never met | 你好！你想买什么？ | Chào bạn! Bạn muốn mua gì? | Hello! What would you like to buy? | 1 | text only | pending |
| `merchant.sale` | market | market_sale | 你很会卖东西！ | Bạn bán hàng giỏi thật! | You are good at selling! | 1 | text only | pending |
| `merchant.away` | market | 14+ days away | 好久不见！来看看吧。 (short: 来看看吧！) | Lâu quá không gặp! Vào xem đi. | Long time no see! Come and have a look. | 3 | text only | pending |
| `merchant.talk` | market | any time | 今天的苹果很好看，您想看一下吗？ | Táo hôm nay đẹp lắm, bạn có muốn xem thử không? | The apples look lovely today. Would you like a look? | 1 | text only | pending |
| `guide.first` | square | never met | 你好！我们一起走吧。 | Chào bạn! Mình cùng đi nhé. | Hello! Let’s walk together. | 2 | text only | pending |
| `guide.words` | square | word_eater_small | 字回来了，大家都很高兴。 | Chữ đã về, mọi người đều vui lắm. | The words are back, and everyone is glad. | 1 | text only | pending |
| `guide.away` | square | 14+ days away | 你回来了！我们看看路吧。 (short: 你回来了！) | Bạn về rồi! Mình xem đường nhé. | You are back! Let’s look at the road. | 2 | text only | pending |
| `guide.talk` | square | any time | 不认识的字，可以问我，我们一起学。 | Chữ nào chưa biết, cứ hỏi mình, mình cùng học. | Ask me about any word you don’t know, and we’ll learn it together. | 1 | text only | pending |

A longer example for review, said by nobody yet: 好久不见！现在有水喝了，请坐，喝茶吧。 "Lâu rồi không gặp! Giờ có nước uống rồi, mời ngồi, uống trà nhé." / "Long time no see! There is water to drink now; sit down and have some tea."

## How the choice is made

- Quiet (`null`) when a puzzle, timed question or other panel is up (`busy`), or the speaker is not visible.
- First meeting only when the speaker is known not to have been met. "Away" only when met before and 14 or more days have passed. An unknown day, or a clock set back, says nothing.
- A memory only when its fact is true. Then: not seen lately, first meeting, long absence, memory, small talk, then the key, so the same facts give the same line. The line just said is not said twice running; a plain 你好！ is said instead.
- A line with a word not met yet gives way to its short form, then to 你好！. A first meeting keeps its line, marked `teach`.

## Facts X03 passes in

| Input | From | Note |
|---|---|---|
| `facts` | `factsFrom(save.at)`: `well_restored` (`at.square` is `free`, or later), `market_sale` (`at.market` is `done`), `word_eater_small` (`at.boss_done`), `picnic_held` (`at.picnic_done`) | Nothing new is saved. |
| `daysAway` | `daysAway(lastDay, today)` with the latest `save.words[…].last` taken **before** this visit records anything | `-1` and a clock set back give `null`. |
| `words` | IDs in `save.words` | |
| `met` | not in the save today | Keep it per learner with `recent`, or pass `null`: then no first meeting or absence is claimed. |
| `recent` | not in the save today | Newest first, at most 12 keys, per learner. Clear both with the account. |
| `name` | only if the game already has one | Never ask for one. Not logged, not spoken, not put in a key. |
| `scene`, `visible`, `busy`, `speaker` | the scene on screen | Merchant in the market; villager and guide in the square. Who plays the merchant and the guide is X03's choice. |

Show with `showGreeting(parent, greeting, lang, closed)`; it returns a function that closes it. Close it when a panel opens. The Chinese should go through the game's drawn characters when attached.

## Checked

- `tests/unit/upgrades/dialogue/`: every word of every line is in the word lists; new, returning, unknown, deleted account, changed goal, recently seen, bad names, future flags, clock backward, off-screen speaker.
- `tests/integration/upgrade_dialogue.spec.ts`: on a 390 px phone in both languages, closed by button and Escape, markup in a name stays out.

Not checked: the wording by a person, the speakers and bubble in the real scenes.

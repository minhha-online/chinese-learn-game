# Research 7 · How far can a character clue take you?

**晴 and 睛 differ by one horizontal stroke.** The left side of 晴 is 日, the sun. The left side of 睛 is 目, an eye. If a weather forecast had to use one of these characters for a clear day, which would you choose?

The answer is **晴** (*qíng*, trời quang). The other appears in 眼睛 (*yǎnjing*, mắt). Both contain 青, pronounced *qīng* on its own. It helps explain why their readings sound related, but it cannot tell you the exact sound of both.

[Try six short questions in Vietnamese or English](character-practice.html). The activity runs offline. It records first choices with and without hints separately until you close the page. Some examples come from later stages or use familiar characters in new contexts.

## What a beginner can infer

| Term | Vietnamese | Example | What the clue can tell you |
|---|---|---|---|
| Component | Bộ phận cấu tạo chữ | 口 in 吃 and 喝 | A recurring visible part. Its role depends on the character. |
| Dictionary radical | Bộ thủ | 口 indexes both 吃 and 喝 | A conventional category for looking up the character. It can overlap with a meaning clue. |
| Meaning component | Bộ phận gợi nghĩa | 饣 in 饱 | Food is a reasonable guess. “Full after eating” still needs confirmation. |
| Sound component | Bộ phận gợi âm | 包 in 饱 and 跑 | *Bāo* suggests a possible sound family. 饱 is *bǎo* and 跑 is *pǎo*. The initial sound and tone can change. |
| Memory aid | Mẹo nhớ | Imagine 大 holding up a line of sky to remember 天 | A personal picture that helps recall the written form. Its usefulness does not establish how the character originated. |

A learner can notice a useful clue without knowing the technical name. One simple habit is to ask **“What can I guess, and what do I still need to check?”**

## How reliable are sound clues in this game?

I counted the distinct characters in the [995 entries from Research 2](coverage.tsv). I then looked for an explicit sound component in the [Make Me a Hanzi dictionary](https://github.com/skishore/makemeahanzi#format). For each qualifying pair, I compared the two standalone Mandarin readings in [Unicode Unihan 16.0](https://www.unicode.org/Public/16.0.0/ucd/Unihan.zip).

| Cumulative game lists | Distinct characters | Pairs compared | Same pinyin including tone | Same syllable ignoring tone, including exact matches |
|---|---:|---:|---:|---:|
| HSK 1 | 248 | 85 | 8 | 32 |
| HSK 1–2 | 371 | 143 | 21 | 56 |
| HSK 1–3 | 655 | 282 | 54 | 113 |

Of 282 comparisons, **54 matched exactly**, **59 more matched when tone was ignored**, and **169 differed in the spelling of the syllable**. Some of those 169 still rhyme or share an initial. Treating every mismatch as a useless clue would miss the point of 包 and 跑.

These counts measure a narrow shortcut. If you simply read the whole character as its sound component, how often would the two selected modern dictionary readings match? They do not measure student success, historic pronunciation, or all possible readings.

### Four families in the game's vocabulary

| Shared part | Examples from the lists | Useful inference | Where the inference stops |
|---|---|---|---|
| 马 *mǎ* | 妈妈 *māma* · mẹ, 吗 *ma* · question particle, 号码 *hàomǎ* · số | The syllable *ma* recurs. | A horse is not part of the meaning of “mom.” Listen for tone and light syllables. |
| 青 *qīng* | 请 *qǐng* · mời, 晴 *qíng* · trời quang, 热情 *rèqíng* · nhiệt tình, 清楚 *qīngchu* · rõ ràng, 眼睛 *yǎnjing* · mắt | Compare 讠 speech, 日 sun, 忄 heart, 氵 water and 目 eye. | 睛 has the standalone reading *jīng*. In 眼睛 the last syllable is commonly light. The water clue in 清 is easier to see in clear water than in a clear explanation. |
| 包 *bāo* | 包子 *bāozi* · bánh bao, 跑 *pǎo* · chạy, 饱 *bǎo* · no bụng | Foot and food clues distinguish running from being full. | The sound shifts between *b* and *p*. |
| 口 *kǒu* | 吃 *chī* · ăn, 喝 *hē* · uống, 叫 *jiào* · gọi | These actions can involve the mouth. | 口 cannot select a verb by itself. A player needs to recognize 喝水 as “drink water.” |

The **word** is important. A learner can recognize 学 in 学校 and 学生 and still need to learn which word means school and which refers to a student. Understanding character parts complements the goal of practicing every assigned word.

## Where stories help and where they mislead

The [game's picture cards](https://github.com/minhha-online/chinese-learn-game/blob/6ea8a0c5992e644fb9521b58955dd5f3d2ba52b3/src/play/cards.ts) at the same snapshot already distinguish “Real origin” from “Memory trick.” I counted 62 picture entries, seven explicitly marked as memory tricks. The other 55 use the default origin label. That is a count of labels, with no claim that all 55 historical descriptions have been verified.

| Example | What is safe to take away |
|---|---|
| 日 and 水 | The comparison dictionary describes both as pictographic. A sun and flowing water are useful starting images. The drawings on a modern card are illustrations. |
| 妈, 爸 and 姐 | The dictionary identifies 马, 巴 and 且 as respective sound components. Compare *mǎ → mā*, *bā → bà*, *qiě → jiě*. Describing the right part of 姐 as a **sound clue** leaves room for the changed initial. |
| 卖 | The existing card explicitly marks the joke about selling when you have ten things as a mnemonic. It helps distinguish 卖 from 买 visually. |
| 太 and 四 | For 太, the card's “one dot more” story helps distinguish the shape from 大. For 四, the card gives a reason for abandoning four lines. The comparison dictionary offers other visual accounts. I could not verify those causal stories from historical sources. Treat them as memory aids or open historical questions. |

A vivid story about a written shape, a dictionary's component analysis, and evidence about early inscriptions answer different questions. A learner should be able to enjoy the first without being asked to believe it is documented history.

## What the studies support

- [Lai and colleagues, 2020](https://eric.ed.gov/?id=EJ1261714) compared two teaching approaches over three weeks with 46 intermediate learners. Learners who were guided to discover patterns made greater gains in several tasks, including inferring meanings. The benefits varied with component complexity. This supports trying a comparison such as 晴 and 睛. It does not establish an ideal method for every beginner.
- [Williams, 2013](https://eric.ed.gov/?id=EJ998209) found that transparent meaning components helped higher-intermediate learners categorize characters. Components without an obvious meaning connection could interfere. An unfamiliar character is a reason to make a tentative guess.
- [Kuo and Hooper, 2004](https://eric.ed.gov/?id=EJ732655) randomly assigned 92 high-school students to five approaches. Learners who made their own memory aids outperformed several comparison groups on the posttest and spent the most time on the task. Extra time is one possible contributor.
- [Wang and Thomas, 1992](https://eric.ed.gov/?id=EJ451687) reported no advantage for imagery-based mnemonics beyond immediate recall in two studies. Remembering a picture today leaves open whether the learner will recognize the word next week.

**What would convince me that a clue helped?** A learner sees an unfamiliar character, uses a component to make a plausible guess, checks it against the sentence, and later remembers the word without the picture. A confident guess on its own provides little evidence of lasting knowledge.

## Method and limits

The cumulative sets count each distinct written character once across all word entries up to the indicated level. I used the explicit phonetic field in the [dictionary data](https://github.com/skishore/makemeahanzi/blob/master/dictionary.txt). Of 655 characters, 283 had that field populated. For 觉 the listed component ⺍ lacked a comparable standalone reading, leaving 282 pairs. Missing annotations do not imply that the other characters have no phonetic history.

I used the first listed [kMandarin](https://www.unicode.org/reports/tr38/#kMandarin) reading for both sides, retained ü and removed only the four tone marks for the second comparison. Different readings, regional variants, neutral tones in words and simplification can all affect how helpful a clue is. This method cannot determine what a learner will hear in dialogue. The table is a descriptive check of two datasets. The findings draw on four study abstracts and selected dictionary comparisons. No game code or learner records were changed.

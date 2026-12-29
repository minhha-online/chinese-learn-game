# Research 6 · Learning Mandarin through Vietnamese

**A Vietnamese speaker sees 包子, reads the Hán Việt clue “bao tử,” and pictures a stomach. What did the customer order?** A steamed bun, *bánh bao*. The game gives the correct translation. The potential confusion comes from a familiar Vietnamese expression appearing beside it.

A useful distinction for a beginner is **how it sounds in Mandarin, what it means here, and what might help me remember it**. Pinyin, the Vietnamese meaning and a Hán Việt reading answer those three questions in different ways.

[Download the Vietnamese study notes for 67 entries](han-viet.tsv) · UTF-8, tab-separated. Each row includes the repository ID, Chinese, pinyin, Vietnamese meaning and available Hán Việt reading. The last column contains my additional learning notes. Some examples introduce words beyond the stage.

## 1 · Where Hán Việt helps, and where it can mislead

At [commit 6ea8a0c](https://github.com/minhha-online/chinese-learn-game/tree/6ea8a0c5992e644fb9521b58955dd5f3d2ba52b3), I matched the [65 Hán Việt entries](https://github.com/minhha-online/chinese-learn-game/blob/6ea8a0c5992e644fb9521b58955dd5f3d2ba52b3/data/han_viet.json) to the [word files](https://github.com/minhha-online/chinese-learn-game/tree/6ea8a0c5992e644fb9521b58955dd5f3d2ba52b3/assets/data/chinese) and [stage targets](coverage.tsv). The [cards](https://github.com/minhha-online/chinese-learn-game/blob/6ea8a0c5992e644fb9521b58955dd5f3d2ba52b3/src/play/cards.ts) already label Hán Việt separately for Vietnamese users.

- **62 of 64** targets in Stages 1–4 have a reading in that file. The two without one are 爸爸 and 鸡蛋. Both have Mandarin pronunciation and Vietnamese definitions.
- The remaining three readings are 请, 想 and 不, outside those four target lists.
- The combined reference has **67 unique IDs**. Blank Hán Việt cells describe the source file. They make no claim about whether a reading exists elsewhere.

| Chinese | Mandarin | Hán Việt shown | Useful connection or possible trap |
|---|---|---|---|
| 学 | xué | học | *Học* is a direct meaning clue. 学生, *xuésheng*, can mean *học sinh* or *sinh viên* depending on context. |
| 水 | shuǐ | thủy | *Thủy điện* makes the connection visible. In 喝水, the natural phrase is *uống nước*. |
| 包子 | bāozi | bao tử | On a menu, choose *bánh bao*. Everyday Vietnamese *bao tử* can mean stomach. |
| 便宜 | piányi | tiện nghi | In a market, *rẻ*. Vietnamese *tiện nghi* suggests amenities or comfort. |
| 喝 | hē | hát | *Uống*. A learner who thinks of singing may be following an unrelated Vietnamese meaning of *hát*. |
| 要 | yào | yếu | In 我要水, *muốn*. The Vietnamese adjective *yếu* meaning weak does not fit. |

[Andreeva's linguistic study](https://doi.org/10.54631/VS.2025.94-683984) describes how meanings, parts of speech and word-building patterns can change as Chinese-derived elements enter Vietnamese. The table illustrates possible associations, including coincidental similarities. It does not establish the history of every word or how frequently learners confuse these examples.

## 2 · What the ears can and cannot tell you

| Contrast | What to listen for | What a correct answer establishes |
|---|---|---|
| 水 shuǐ · 睡 shuì | Same syllable, low third tone versus falling fourth tone. | Choosing water or sleep from the sound tests a meaningful tone contrast. |
| 学 xué · 雪 xuě | Rising second tone versus low third tone. | A useful second contrast without changing the initial consonant. |
| 四 sì · 十 shí | Both the initial consonant and tone change. | Identifying four versus ten shows word recognition. The learner may have relied on either cue. |
| 他 tā · 她 tā | Identical pronunciation in standard Mandarin. | A sound clip alone cannot uniquely specify which written pronoun is intended. Context or print is necessary. |

A Vietnamese learner already has experience listening to pitch. There is no reliable one-to-one conversion from Vietnamese tone labels to Mandarin tones. Regional pronunciation and previous experience vary. These pairs are examples for listening, with no claim that one is hardest for every Vietnamese speaker.

**Connected speech matters.** The source lists 你好 as *nǐ hǎo*. When two third tones occur together here, the first usually sounds close to *ní*. In 不要 the source writes *bú yào*, reflecting the tone of 不 before a fourth tone. The game's [tone helper](https://github.com/minhha-online/chinese-learn-game/blob/6ea8a0c5992e644fb9521b58955dd5f3d2ba52b3/src/game/tones.ts) reads the marks supplied in pinyin. It cannot infer every spoken change from the spelling. This observation does not establish an audio bug.

[Cui and colleagues](https://pmc.ncbi.nlm.nih.gov/articles/PMC13144161/) randomly assigned 44 Vietnamese-speaking learners to training with or without pitch gestures. The gesture group showed higher accuracy at distinguishing the two-syllable tone patterns studied. Participants had HSK 4 certification and were studying in China. The authors noted the absence of a baseline tone-perception test. This gives a reason to explore pitch movement as a learning aid. A cloud path on a screen differs from physically making a gesture, and the study did not test this game or complete beginners.

**A pinyin detail** · The vowel in 女 *nǚ* can be approached by keeping the tongue near the position for Vietnamese *i* while rounding the lips. After j, q and x the dots are omitted in pinyin. For example, 去 *qù* has that rounded vowel. This is an optional pronunciation cue for personal practice. No speaking test is required.

## 3 · Grammar hidden by a familiar Vietnamese translation

[Nguyễn Đình Hiền's VNU study](https://jfs.ulis.vnu.edu.vn/index.php/fs/article/view/5104) examined 208 oral exams from Vietnamese students who had studied Chinese for one to three years. The article reports 46 errors involving numerals and measure words within its discussion of modifiers. These included using 二 where 两 was expected, omitting classifiers and choosing the wrong one. This is a count of errors, not a count of students or a beginner error rate.

| Vietnamese | Mandarin | What changes |
|---|---|---|
| một, hai, ba | 一、二、三 · yī, èr, sān | *Hai* is 二 when counting here. |
| hai cái bánh bao | 两个包子 · liǎng ge bāozi | *Hai* becomes 两 before the classifier in this order. 个 is often light in speech. |
| hai quyển sách | 两本书 · liǎng běn shū | The number stays the same. The classifier changes with the object. |
| sách của tôi | 我的书 · wǒ de shū | The owner comes first in Mandarin. Vietnamese puts the book first here. |
| quyển sách này | 这本书 · zhè běn shū | The demonstrative comes first in Mandarin and last in this Vietnamese phrase. |

The most useful contrast is already spread across the first four stages. Stage 1 teaches 二. Stage 4 includes 两, 个 and 包子. A learner who can count to three and then order two buns has used *hai* in two different ways.

## 4 · Similar-looking characters and a quick self-check

These are visual memory cues, not historical explanations of how the characters developed.

- **口 / 日** — Look inside the box. 日 has an extra horizontal line.
- **大 / 天** — Look above 大 for the extra horizontal stroke in 天.
- **买 / 卖** — 卖 has 十 on top. A buyer pays and a seller receives money. Say the tones separately in your head if useful.
- **妈 / 马** — 马 suggests the syllable *ma* in 妈. The tones differ, *mā* and *mǎ*.

Try these on paper without the table. The items include vocabulary from several stages.

1. A customer says 我要两个包子。 What should they receive?
2. A shopper says 这个很便宜。 What did they notice about the price?
3. Write the missing word in 一、＿、三 and then in ＿本书 for “two books.”
4. You hear only *tā*. Can you choose between 他 and 她 with certainty?
5. Someone points at a book and says 我的书。 Who owns the book?

**Answers** · 1. Two steamed buns, *hai cái bánh bao*. 2. It is cheap, *rẻ*. 3. 二 and 两. 4. No, both sound the same. 5. The speaker, *sách của tôi*.

**Limits** · This is a comparison of written data, published research and illustrative examples. No recordings were evaluated and no learner's dialect or personal weaknesses were inferred. The study notes are original learning suggestions. They have not undergone independent native-speaker review. The source snapshot and game repository are unchanged.

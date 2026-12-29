# From knowing words to understanding a message

**Research 2 • HSK 1–3 in chinese-learn-game**

A player who recognizes both 买 (buy) and 卖 (sell) still needs to understand which side of the counter to stand on. The two questions worth tracking separately are **“Did the learner practice every assigned word?”** and **“Can they use familiar words together to understand a new message?”**

## What the repository actually covers

I compared the [word data](https://github.com/minhha-online/chinese-learn-game/tree/6ea8a0c5992e644fb9521b58955dd5f3d2ba52b3/assets/data/chinese), [Land 1 draft](https://github.com/minhha-online/chinese-learn-game/blob/6ea8a0c5992e644fb9521b58955dd5f3d2ba52b3/design/land-1-spec.md) and [stage declarations](https://github.com/minhha-online/chinese-learn-game/tree/6ea8a0c5992e644fb9521b58955dd5f3d2ba52b3/src/stages) at commit 6ea8a0c. These counts describe the repository's curriculum. They do not certify any official exam edition.

| Repository level | Entries at this level | Running total | Entries written with two or more characters |
|---|---:|---:|---:|
| HSK 1 | 300 | 300 | 163 |
| HSK 2 | 198 | 498 | 116 |
| HSK 3 | 497 | 995 | 365 |

**HSK 1 has a measurable gap between the stated goal and the draft.**

| Where the entry is named | Distinct IDs | Share of 300 |
|---|---:|---:|
| Stages 1–4, confirmed against their target arrays | 64 | 21.3% |
| Additional targets in the draft for stages 5–7 and boss | 69 | 23.0% |
| Outside all eight draft target lists | 167 | 55.7% |

The four existing stage lists contain 12, 14, 17 and 21 targets. The remaining draft lists contain 20, 23, 25 and 1. Together these account for **133 distinct entries**. The draft explicitly leaves other words in the world as optional encounters. If the goal is to teach every HSK 1 entry, completing all listed lessons alone cannot demonstrate it. This finding concerns the scope of the draft, not Claude's progress.

Some words outside those lists already matter. In the metadata for the square and first four stages, 想 (want/would like), 请 (please) and 汉语 (Chinese language) appear in tagged lines despite having no slot in the draft lists. In 我想喝水, a player could choose water after recognizing only 水. That would tell us little about whether they understood 想. Other lines may contain untagged words. The table measures explicit tags, not all visible text.

## What published research adds

- **Exposure helps, but incidental learning is partial.** [Webb, Uchihara & Yanagisawa](https://eric.ed.gov/?id=EJ1373102) pooled 24 studies with 2,771 participants. Mean proportions learned across conditions ranged from 9–18% on immediate tests and 6–17% on delayed tests. These figures describe research conditions, not a prediction of how many of the 167 words a player will learn.
- **Counting appearances can overstate progress.** [Uchihara, Webb & Yanagisawa](https://eric.ed.gov/?id=EJ1224114) found a moderate relationship between encounter frequency and incidental vocabulary learning across 26 studies (r = .34). Engagement, spacing and prior knowledge mattered. Ten glimpses of one sign cannot establish ten successful retrievals.
- **Grammar matters alongside vocabulary.** In [Jeon & Yamashita’s meta-analysis](https://eric.ed.gov/?id=EJ1030046), grammar and vocabulary knowledge both correlated strongly with second-language reading comprehension. This supports examining whether learners understand relationships between words. The correlations do not prescribe a teaching order.
- **The parts of Chinese words carry useful clues.** [Zhou’s study of 209 Chinese learners](https://eric.ed.gov/?id=EJ1329938) linked awareness of meaningful word parts to vocabulary knowledge, which predicted reading comprehension. This is relevant because 644 of the 995 entries contain multiple characters. Some combinations are transparent, while others need to be learned as a whole. For example, 书店 is a bookstore, but 饭店 can mean a restaurant or hotel depending on usage.

## What better comprehension looks like

These are illustrations using vocabulary in the repository, not formal HSK grammar requirements or proposed chapters. In each pair, both sentences are plausible. The learner must notice what changes. A correct selection on one trial could still be a guess.

| Level | Paired examples | What the answer reveals |
|---|---|---|
| 1 | 妈妈看见爸爸。 / 爸爸看见妈妈。 | Who saw whom? Every word is identical across the pair. Only the order changes. |
| 1 | 我要茶，不要水。 / 我要水，不要茶。 | Which cup does the speaker want? Both drinks occur in both requests. Listen for the refusal. |
| 2 | 这个比那个贵。 / 那个比这个贵。 | Which item costs more? A player who knows 贵 still needs to understand 比 and word order. |
| 2 | 我去过中国。 / 我明天去中国。 | Has the speaker been to China before, or are they telling you about tomorrow? A future trip alone says nothing about past trips. |
| 3 | 先喝水，再吃饭。 / 先吃饭，再喝水。 | Which action comes first? The answer depends on the relationship between two familiar actions. |
| 3 | 如果下雨，我就不去。 / 如果下雨，我就去。 | If it rains, will the speaker go? Neither sentence tells us whether it actually rains. |

A useful distinction for the next discussion is between **reading a familiar line**, **understanding a new combination**, and **understanding a new speaker**. Keeping two of those conditions stable makes it easier to interpret difficulty in the third. No speaking exam is needed.

## One written form can hide several learning goals

The 995 entries have 988 distinct written forms. Six forms have multiple readings across these files. [Book.find](https://github.com/minhha-online/chinese-learn-game/blob/6ea8a0c5992e644fb9521b58955dd5f3d2ba52b3/src/game/words.ts) deliberately keeps the first loaded entry under the written form. The separate ID map preserves all readings. Looking up a written word alone can therefore select a different sense than the sentence requires. This is a potential issue for later levels. No runtime failure was observed.

| Form | Distinct uses in the repository |
|---|---|
| 过 | guo, prior experience · guò, pass or cross |
| 得 | de, complement marker · dé, obtain · děi, must |
| 还 | hái, still or also · huán, return something |
| 长 | cháng, long · zhǎng, grow |
| 地 | de, adverbial marker · dì, ground |
| 只 | zhī, classifier · zhǐ, only |

For example, a player can understand 他跑得很快 (he runs fast) and still need to learn 我得走了 (I have to go). Counting 得 once would hide that difference.

## Reading the attached data

[coverage.tsv](coverage.tsv) contains one row per vocabulary ID from the numbered HSK 1, 2 and 3 files reviewed (06, 04 and 10 files respectively). The IDs are contiguous within each level. Stage membership matches exact written forms against the draft within HSK 1, where each form is unique. The first four target arrays match their corresponding draft sets. The column for dialogue lists explicit words tags from square, mountain, cloud, house and market line files for HSK 1. It does not establish that a line is reachable, that the word is tested or that a player remembered it. Blank cells for later levels make no claims about their stage coverage.

This research combines a fixed snapshot of source files and published abstracts. It contains no player data. The key question to revisit after Claude finishes is whether the player can understand a new sentence using the words they just learned, even when the scenery gives no clue.

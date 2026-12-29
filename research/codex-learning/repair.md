# Research 12 · How to recover when you understand only part of a conversation

[Try Across the Counter](repair.html) · [Collection](README.md) · [Research 11](living-world.md)

**The first question worth teaching may be “How many?”** A player who heard “buns” has already done useful work. Let them hold on to that success, ask for the missing quantity, and hear a short reply. If every misunderstanding triggers a translation of the entire order, we never learn which part they understood.

This is an independent design proposal. The study results below describe other settings. The game has not been tested with learners here, and this report makes no assumption about Stage 1 approval.

## A scene to try at the night market

A ferry is loading. A customer says 我要五个包子。Wǒ yào wǔ ge bāozi. “I’d like five steamed buns.” In Vietnamese, “Cho tôi năm cái bánh bao.” A bell overlaps one syllable in the story. For accessibility, keep the real dialogue audible and allow any player to ask again. A real masking effect would confound comprehension with hearing conditions.

The player has caught 包子. They can put an empty bun basket on the counter while deciding how many to pack. The visitor waits. A question changes what the visitor says next.

| What the learner knows | A possible turn | Customer response | What becomes observable |
|---|---|---|---|
| Almost nothing | 请再说一遍。Qǐng zài shuō yí biàn. Please say it again. / Xin nói lại một lần nữa. | 我要五个包子。 | Can another hearing of the same wording help? |
| The food, missing the number | 您要几个？Nín yào jǐ ge? How many would you like? / Bác lấy mấy cái ạ? | 五个。Wǔ ge. Five. / Năm cái. | Can the learner combine the new number with the earlier noun? |
| Suspects two | 两个吗？Liǎng ge ma? Two? / Hai cái ạ? | 不是两个，是五个。Not two, five. / Không phải hai, mà là năm. | Can they replace a mistaken detail even when they hear it again? |
| Knows the number, misses the item | 您要什么？Nín yào shénme? What would you like? / Bác muốn mua gì ạ? | 包子，五个。Buns, five. / Bánh bao, năm cái. | Can they identify the item when the order of information changes? |
| Still lost | Open the translation or point to a picture dictionary | The player sees the meaning and can finish. | Supported completion. Check independent comprehension in another encounter. |

A player who heard everything can serve immediately. Someone who understood nothing should never have to identify which Chinese word they missed before getting help. Give each question an optional English or Vietnamese intention label. The Vietnamese “bác” assumes an older customer. Choose the address term to fit the relationship. A bare 几个？ is plausible at a busy stall but can sound abrupt elsewhere.

**The story payoff.** Later, the ferry worker mishears the player's written delivery note. He asks 两个吗？ The player corrects him with 五个 or 不是两个，是五个. His mistake gives the learner a chance to be the helpful person. The ferry waits either way. This reversal also tests whether the player understands a question they previously selected from a menu.

## What the evidence supports

| Evidence | Finding | Limit for this design |
|---|---|---|
| [Dingemanse et al. (2015), PLOS ONE](https://doi.org/10.1371/journal.pone.0136100) | In conversation across 12 languages, people used broad requests, requests targeting a particular part, and proposed interpretations for confirmation. They tended toward more specific requests when possible. | A description of ordinary interaction. It does not establish an optimal menu, teaching sequence or frequency for Mandarin learners. |
| [Ellis, Tanaka & Yamazaki (1994), Language Learning](https://doi.org/10.1111/j.1467-1770.1994.tb01114.x) | In classroom studies, input modified through interaction yielded better comprehension and acquisition of word meanings than input simplified beforehand. Active negotiators did not outperform those exposed to the modified interaction on those outcomes. | The useful ingredient might be the clearer reply. Test whether selecting the question adds value over hearing the same exchange. |
| [Mackey (1999), Studies in Second Language Acquisition](https://doi.org/10.1017/S0272263199004027) | In task-based work with 34 adult learners of English, results linked interaction with grammatical development and highlighted active participation. | The outcome and learners differ from the vocabulary studies. A tap on a prewritten question is a different task from producing a question in conversation. |
| [Karpicke & Roediger (2008), Science](https://doi.org/10.1126/science.1152408) | Continued retrieval after initial success supported delayed foreign vocabulary recall in an experiment. | A rationale for a later unaided check. The research does not tell us how many clarifications to allow. |

**Design inference.** Keep the short, informative reply available even if a learner cannot formulate the question. Evaluate the benefit of choosing a strategy separately from the benefit of hearing clearer Chinese. There is no evidence here for charging coins for help, making a player wait, or insisting on the most specific question every time.

## What the project already offers

Read-only reference [cc49c94, market.ts lines 185–197](https://github.com/minhha-online/chinese-learn-game/blob/cc49c94f760442bef178aca35c4a219030a56a21/src/stages/market.ts#L185-L197). The market includes order_5buns and order_2buns with the same noun and classifier. This is a particularly useful contrast because recognizing 包子 alone cannot distinguish those orders. [Line 220](https://github.com/minhha-online/chinese-learn-game/blob/cc49c94f760442bef178aca35c4a219030a56a21/src/stages/market.ts#L220) gives specific feedback when the count is wrong. The player gets a visible consequence with a reason to reconsider.

The opportunity in these excerpts comes **before commitment**. Can the player say “I know what, but how many?” before the character counts anything? The cited lines establish the examples and feedback. They do not establish the absence of clarification elsewhere. No game files were changed.

[Research 8](listening.md) already explores catching familiar sounds, [9](adaptive.md) separates support by skill, and [11](living-world.md) changes a familiar person's role. This study asks what the learner can do *between* an uncertain first hearing and the action. Replaying a recording, asking a person to rephrase and reading a transcript solve different problems.

## Lessons from games and everyday service

- In [Keep Talking and Nobody Explodes](https://www.bombmanual.com/), a person with the manual needs information from someone with the device. Borrow the information gap. The customer knows the quantity and the player sees the stock. Leave out the bomb timer. A slow reader should have time to ask twice.
- In [Heaven’s Vault](https://www.inklestudios.com/heavensvault/), provisional interpretations of an unfamiliar script can be reconsidered as evidence accumulates. Borrow the permission to revise. A learner can set aside two buns while checking, then add three without losing the sale. Mandarin already has conventional meanings, so a correction should ultimately be explicit.
- A familiar service exchange is a read-back of the order. Repeating “two?” lets the customer catch an error before anyone pays. In a two-choice puzzle, however, a generic “no” can reveal the solution by elimination. Ask for a corrected quantity among several plausible values before giving credit for comprehension.

These are analogies and design judgments. Commercial examples do not demonstrate language gains.

## Across the Counter · what the exercise can and cannot show

The [offline demonstration](repair.html) reuses four unmodified Mandarin recordings embedded in [listening.html](listening.html). The visitor can buy or sell either eggs or buns. Random draws are independent, so a previous answer cannot reliably predict the next. No microphone, sign-in or network connection is needed.

1. Play the recording. Before opening help, say to yourself or jot down the part you caught. Staying silent is fine.
2. If you caught 鸡蛋 but missed the verb, choose 您是买还是卖？ If you caught 买 but missed the goods, choose 什么东西？ A correct response still requires keeping the other part in mind.
3. Try the fixed guess 您要买包子吗？ on another draw. When wrong, the visitor supplies the full correction. Notice how useful that is even if you understood nothing earlier.
4. Close the exercise. Imagine a seller whose goods you understood. On paper, write a question to check whether they are selling. One possible answer is 您是卖东西吗？ A shorter 卖吗？ can work when both people know the item. Judge whether the intended uncertainty is clear. Exact string matching would reject reasonable answers.

**Important limits.** The opening is recorded speech. Replies are written Mandarin. Reading 买 successfully after missing mǎi is evidence of reading-assisted recovery. The four choices also require reversing perspective. Someone who correctly translates 我买鸡蛋 as “I buy eggs” can still click “Buy eggs” while thinking as the visitor. Ask “Who pays?” in the learner's preferred language before diagnosing a tone problem. The demo records only which help buttons were used locally for the current decision. Native audio controls and the beginner guide are untracked. “None” cannot certify an unaided attempt. No learner scores are stored.

## From first contact to independent communication

| Situation | Available support | Later check |
|---|---|---|
| Absolute beginner | Show a worked exchange. Let the player tap “How many?” and hear the answer while seeing the basket. | Change only the number. Hide the filled basket until the player acts. |
| Recognizes key words | Offer broad repetition and targeted questions together. Explain the icons on demand. | Change the missing information from number to item. See if the player changes the question. |
| Can construct short messages | Accept handwriting on paper, typing or arranging words, with separate records for each method. | Ask for a question without displaying answer tiles. Accept equivalent phrasing. |
| Handles indirect meaning | A worker says 老地方见。Meet at the usual place. / Gặp ở chỗ cũ nhé. Two earlier meeting places are plausible. | Accept 你是说码头吗？Do you mean the pier? Reward identifying genuine ambiguity. The NPC must supply the missing fact. |

Speech remains optional. For a deaf or hard-of-hearing player, offer the same information gap in a written message. Keep this outcome separate from auditory comprehension. A learner may want a Vietnamese explanation immediately. Let them finish and encounter a fresh Mandarin request later. Labels, characters visible only in translations and skipped branches do not establish HSK mastery. Match each target to its assigned vocabulary ID before counting coverage. The phrases here are illustrative and have not been level-certified.

## Evaluation after a suitable build exists

**First, check usability.** Ask a Vietnamese beginner to help the customer without explaining which button is optimal. Observe whether they can find help, whether they interpret the trade from the right perspective, and whether they feel safe asking twice. If they choose an odd answer, ask what they expected to happen. This can reveal a joke, a confusing control or a real language difficulty.

**Then compare three experiences.** Use matched orders, counterbalance order and vocabulary sets, and avoid showing a participant the same test sentence across conditions.

- A hears the original sentence again.
- B hears a clarification exchange selected earlier by another learner with the same order.
- C selects the question and hears its reply.

For B and C, match the recorded question, reply, timing opportunity and visual support. Give all groups the same optional rescue translation and record its use. Compare B with A to investigate the changed input and C with B to investigate choosing. B may receive a question that misses their own difficulty. Record which detail each learner found uncertain before assistance, then inspect matched cases separately. A small usability run can reveal failures but cannot establish a reliable treatment effect.

**Keep four outcomes separate.**

| Outcome | How to count | What could mislead us |
|---|---|---|
| Initial understanding | Correct first decisions before any assistance divided by all trials offered. Report help-first trials separately as unknown initial knowledge. | This fraction measures demonstrated unaided success, and can fall when cautious learners request help. |
| Recovery | Among trials with an incorrect private first guess, count correct revised decisions after help. Record the route and denominator. | Exclude unknown first guesses from this rate. Report them separately. A private guess belongs in evaluation only. |
| Independent transfer | At a later visit, try a new speaker and a new order. Score the first unaided action and a separate written clarification prompt. | Check writing before exposing a model. Track missing follow-ups separately from errors. |
| Willingness to engage | Voluntary second conversation, requests for help and a short explanation of why the player returned. | More requests could mean curiosity, unclear recordings or confusion. |

A week is a feasible pilot delay, not an established optimum. If C improves immediate trades but delayed performance matches B, preserve choice where players enjoy it and avoid claiming a memory advantage. If everyone uses the same confirmation to reveal the whole answer, treat it as legitimate assistance and change the assessment. If players avoid asking because the NPC sounds irritated, fix the social cost before interpreting vocabulary performance.

**Research 13 recommendation** — How can players tell whether they really understood? Test confidence, lucky guesses and overconfidence using delayed predictions and new situations, without interrupting every conversation with a rating scale.

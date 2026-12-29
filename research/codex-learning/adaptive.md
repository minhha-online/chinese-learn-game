# Research 9 · What should get easier after a mistake?

**A learner reads 买 and 卖 correctly, then hears 我卖包子 and chooses “buy.”** Has the learner forgotten the characters? Perhaps they missed the falling tone in 卖, focused on 包子, or tapped the wrong button. An easier reading question can restore confidence. It leaves an important question open. Can the learner now hear the difference?

My conclusion is to treat **helping someone continue** and **checking whether the original difficulty has been resolved** as two separate decisions. This matters just as much for advanced learners. Someone who already understands an order might enjoy a more complicated request but still need a guide when writing the characters.

## What the research supports

- [Lindsey and colleagues](https://doi.org/10.1177/0956797613504302) compared review strategies with equal study time in a semester-long middle-school foreign-language course. On a cumulative exam after the semester, the authors reported a 10% improvement for personalized review over a common spaced schedule and 16.5% over massed study. This is evidence for personalizing which material returns. It does not validate any particular difficulty setting in this game.
- [Koedinger and Aleven](https://eric.ed.gov/?id=EJ785065) reviewed experiments with interactive tutors. They describe a recurring trade-off between giving useful information and leaving learners enough to figure out themselves. In a listening task, replaying the audio preserves the need to listen. Revealing the translation changes what success can tell us.
- [Rey and Fischer](https://eric.ed.gov/?id=EJ999802) found that prior preparation changed the benefit of explanations on a transfer test, with no corresponding result on retention. The 93 students studied statistics. A cautious application here is to ask whether an explanation is still useful for this particular skill, even when the learner knows the story well.
- [Plass and colleagues](https://eric.ed.gov/?id=ED599091) compared adaptive and fixed versions of a game about switching between tasks. Learners improved in both. The authors reported a trend favoring adaptation for adolescents. Customizing difficulty is possible, but clear learning benefits across age groups remain uncertain.

These findings come from published abstracts. The studies address different subjects and populations. None establishes a universal ideal accuracy rate, number of mistakes or time limit for Mandarin beginners.

## What the game already does

I used the [fixed snapshot from earlier reports](https://github.com/minhha-online/chinese-learn-game/tree/6ea8a0c5992e644fb9521b58955dd5f3d2ba52b3). The following observations concern that version.

| Signal | Response in the snapshot | Important detail |
|---|---|---|
| First-try successes | The word's streak rises across activity types. The default thresholds for hiding meaning and pinyin are three and six successes in the shared text helper. | A sentence can retain help because another word in it has a shorter streak. Some tasks handle help differently. |
| Wrong answer | A recorded miss resets the word streak. A scheduled word becomes due the next day. | The same word normally counts only once per step, even after several retries. |
| Two recorded misses | The review selector prefers an easier activity than the latest failed one when eligible. | The easier activity can use a different skill. Fixed story scenes do not all run this selector. |
| Three distinct successful activity types, including memory | The word qualifies as learned. | This can happen without a listening success. Later mistakes preserve the history of passed types. |
| Request for help | The explicit help handler excludes affected words from first-try credit for that step. | This distinction is valuable. Other assistance controls need to be checked separately. |

Sources include [settings](https://github.com/minhha-online/chinese-learn-game/blob/6ea8a0c5992e644fb9521b58955dd5f3d2ba52b3/data/config.json), [progress](https://github.com/minhha-online/chinese-learn-game/blob/6ea8a0c5992e644fb9521b58955dd5f3d2ba52b3/src/game/progress.ts), [step scoring](https://github.com/minhha-online/chinese-learn-game/blob/6ea8a0c5992e644fb9521b58955dd5f3d2ba52b3/src/play/play.ts), [activity selection](https://github.com/minhha-online/chinese-learn-game/blob/6ea8a0c5992e644fb9521b58955dd5f3d2ba52b3/src/game/kinds.ts) and [Morning Gate selection](https://github.com/minhha-online/chinese-learn-game/blob/6ea8a0c5992e644fb9521b58955dd5f3d2ba52b3/src/game/gate.ts).

## A small experiment with the scoring rules

I ran copies of the snapshot's progress and selection functions in isolation with the default settings and one fictional word. The sequence below deliberately stresses the rules. It is not a recorded player's path through the game.

| Simulated event | Correct listening / reading / writing | Miss count | Learned flag | Next review |
|---|---|---:|---|---|
| Day 0 · Six correct sign checks (T5) | 0 / 6 / 0 | 0 | No | Unscheduled |
| Day 0 · Add a character chase (T4) and writing from memory (T8) | 0 / 7 / 1 | 0 | Yes | Day 1 |
| Days 1 and 2 · Miss two tone flights (T2) in separate steps | 0 / 7 / 1 | 2 | Yes | Day 3 |
| Day 3 · Pass an easier sign check (T5) | 0 / 8 / 1 | 0 | Yes | Day 6 |

I separately supplied the selector with T5, T9, T2 and T8 after the two misses. Both an easier reading activity (T5) and an easier listening activity (T9) could be chosen. When T9 was the previous activity, the rule against immediate repeats left T5 as the only easier option in that set.

**What surprised me** was that the next scheduled review moved to day 6 even though successful listening remained at zero. A learner could still hear the word earlier through the story or another review. The result shows why a word's overall status alone cannot answer a question about hearing it.

## How to interpret different players

| Observation | What might help now | What would show progress later |
|---|---|---|
| Recognizes 买 and 卖 on paper, mixes them up by ear | Replay one short sentence with the same food and a different verb. | Distinguishes the verbs in an unfamiliar order without text. |
| Understands the order but arrives late | Allow time to navigate or point to the answer. | Selects the right item before movement begins. |
| Knows 天 when shown but cannot draw it | Offer a cue about the top stroke, then let the learner finish. | Writes 天 from a blank prompt after another activity. |
| Solves every bridge instantly | Present the same numbers in an unfamiliar setting. | Reads the quantity correctly after familiar route cues disappear. |
| Returns after a long break and hesitates | Offer a brief reminder of the scene or controls. | Recognizes previously learned words without needing their translations. |

These are interpretations for later playtesting, not conclusions about any particular learner. A fast correct response can reflect mastery or a memorized route. A slow response can reflect careful listening, uncertainty, or difficulty moving. The most informative observation is often what happens when only one of those conditions changes.

## A check available now

The [offline listening activity](listening.html) includes four sentences combining buying or selling with buns or eggs. Note separately whether the player identified the **verb** and the **food** before viewing the answer. If they got every food right and reversed both verbs, a total score would hide the most useful part of the result. The activity currently scores the complete choice, so this distinction requires observation.

Keep the full [vocabulary list](coverage.tsv) in view. Personalization can change which word needs extra attention while preserving every learner's opportunity to practice each assigned word. The remaining question for a future playtest is simple. After the game makes a task easier, can the learner later succeed at the skill that first gave them trouble?

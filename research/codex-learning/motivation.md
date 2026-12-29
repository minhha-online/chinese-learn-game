# Research 5 · Why learners come back after a break

**A useful test of the game's appeal is what happens after someone misses a week.** Imagine a learner who returns, skips the Morning Gate and understands a tea order they used to need help with. They have come back and used Chinese successfully. A count of completed gates would miss both events.

My judgment is to keep the freedom to resume. A short visit can be worthwhile when the player discovers something they can now do in Chinese. Over time, the harder question is whether those visits give every word enough practice.

## What helps people return?

### Tomorrow · Give the session a purpose the learner values

A [meta-analysis by Howard and colleagues](https://doi.org/10.1177/1745691620966789) covered 344 samples with 223,209 students. Finding personal value in learning was particularly closely associated with persistence. Enjoyment was associated with success and well-being. These are associations across educational settings, and they do not predict what any individual player will do.

In [interviews with ten independent Duolingo learners](https://eric.ed.gov/?id=EJ1469292), people described interests such as culture, travel and mental exercise. The small sample illustrates how reasons differ. One player may enjoy helping a familiar villager, while another wants to recognize a real menu. The same exchange can serve both purposes.

A concrete sign of progress could be hearing 我要茶，不要水。 (“I want tea, not water.”) and handing over the right cup without opening a translation. The learner knows what has become easier. Reversing the request on another day helps distinguish understanding from habit.

### After a missed day · What the record says can change what people do

In [seven studies of logged streaks](https://doi.org/10.1093/jcr/ucac029), highlighting an intact streak encouraged more subsequent engagement than highlighting a broken one, even when past behavior was held constant. Offering a way to repair a streak narrowed the difference. This comparison cannot tell us whether adding a streak would outperform the game's existing lanterns.

A [12-week study by Lally and colleagues](https://doi.org/10.1002/ejsp.674) followed volunteers who repeated everyday activities in a consistent context. One missed opportunity had little effect on habit formation. The activities involved eating, drinking or exercise. The result gives no guarantee about taking weeks away from Mandarin.

Together these studies suggest a distinction worth remembering. A missed day may do little harm to a developing routine, while emphasizing the break can influence whether a person tries again.

### After two weeks · Easier attendance has a trade-off

[Duolingo's own A/B test](https://blog.duolingo.com/improving-the-streak/) allowed learners to extend their streak with a single lesson, separately from their daily goal. The company reported a **3.3% relative increase in day-14 retention**. Fewer learners reached their daily goal, although aggregate learning time increased. The post reports usage and goal completion. It provides no corresponding estimate of vocabulary gains.

The difference matters. If 30% of learners returned before a change, a 3.3% relative improvement would bring that to about 31%, an increase of roughly one percentage point. This is an illustration using a hypothetical baseline.

### Months and years later · The language has to survive the routine

In an [eight-week comparison of Babbel and Duolingo](https://eric.ed.gov/?id=EJ1473885), 59 adults studied Turkish. Both groups progressed. The researchers found no statistically significant difference in learning gains between the apps. Study time and posttest results were more strongly correlated in one app than the other. Minutes alone are hard to interpret.

[Kim and Webb's synthesis of 48 second-language experiments](https://doi.org/10.1111/lang.12479) found that longer practice gaps had an advantage over shorter ones on delayed tests, even when immediate results looked similar. A [nine-year vocabulary study](https://doi.org/10.1111/j.1467-9280.1993.tb00571.x) found that longer gaps could slow initial progress but improve later recall. That unusually long study involved only four people. Neither source establishes an ideal interval for this game.

## What happens in the village after a week away?

I checked the same [source snapshot](https://github.com/minhha-online/chinese-learn-game/tree/6ea8a0c5992e644fb9521b58955dd5f3d2ba52b3) as Research 2. This is a reading of the code, not a playtest of Claude's current build.

| What the returning player encounters | What it means |
|---|---|
| [One gate on a later day](https://github.com/minhha-online/chinese-learn-game/blob/6ea8a0c5992e644fb9521b58955dd5f3d2ba52b3/src/game/gate.ts) when eligible words exist | Seven days away do not create seven mandatory quizzes. Due words take priority. |
| [An option to go straight into the village](https://github.com/minhha-online/chinese-learn-game/blob/6ea8a0c5992e644fb9521b58955dd5f3d2ba52b3/src/stages/morning.ts) | Skipping marks the day as visited. Only a completed gate adds a gate result. A low score still earns a lantern. |
| [A streak stored separately for each word](https://github.com/minhha-online/chinese-learn-game/blob/6ea8a0c5992e644fb9521b58955dd5f3d2ba52b3/src/game/progress.ts) | Correct responses build the streak and mistakes reset it. Elapsed time alone leaves it intact. The streak helps determine when hints fade. |

One open question is how it feels to return to a word that had very little help before the break. Earlier success is still recorded. A returning learner may need a reminder. If someone hesitates, it is worth finding out whether they forgot the word, the controls or where they were in the story.

## Can a short daily visit cover every word?

The [default settings](https://github.com/minhha-online/chinese-learn-game/blob/6ea8a0c5992e644fb9521b58955dd5f3d2ba52b3/data/config.json) allow up to ten gate questions per visit day. The longest scheduled interval is 14 days. This gives a useful capacity check for the goal of covering every assigned word.

Suppose every word in a set has reached that longest interval, each needs one review in a 14-day window, and every question covers a different word. These optimistic assumptions give an upper bound for the gate alone.

| Gate visits in 14 days | Maximum distinct words | Of 300 HSK 1 entries, minimum needing another opportunity |
|---|---:|---:|
| 14 · daily | 140 | 160 |
| 10 · five days a week | 100 | 200 |
| 6 · three days a week | 60 | 240 |

Even the [133 explicit draft targets](progression.md) would use 133 of 140 possible slots for a daily player. Earlier intervals, mistakes and repeated items can consume additional slots. Actual stages can provide practice outside the gate, and learners encounter the vocabulary gradually. This calculation describes a future capacity limit. It does not mean a current player has 160 overdue words.

**The implication for the full curriculum** is that short, forgiving returns and full coverage can coexist only if practice also happens elsewhere or the review assumptions change. The numbers give us a reason to examine what learners naturally reuse during ordinary play before considering a longer gate.

## What would count as encouraging evidence?

| Question | Useful observation | What remains unknown |
|---|---|---|
| Did they come back? | They voluntarily reopened the game after a gap, including visits when they skipped the gate. | What brought them back. |
| Did they choose to practice? | They tried a Chinese interaction when free to leave. | Whether they understood it. |
| Did the language stay with them? | They understood a changed request on the first try after a delay, without a translation. | Whether they can do the same for the rest of the vocabulary. |
| Did they want to return again? | They came back for another session after the first return. | Whether the pattern lasts for months. |

A useful question for a returning player is **“What did you want to do when you opened the game today?”** Give them room to mention the story, the Chinese, a habit, a reward or something unexpected.

This brief draws on seven academic abstracts, one company experiment report and a fixed code snapshot. No player activity was collected. None of the evidence establishes a one-year return rate for the game.

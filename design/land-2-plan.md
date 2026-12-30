# Land 2 · The Bus That Waited (HSK 2)

**Story and play plan for Stages 19–28** · Design proposal for *The Stolen Words* · 30 short chapters · 198 vocabulary entries

After the last lantern returns, it has a bus ticket stuck to its belly. On the back, in a child’s handwriting, is a message the player can already read.

> The child has drawn a little hand against a window and written **我在这儿。** *I'm here.*

A red bus comes round the well without a driver. There are fingerprints on the glass at every seat. Nobody is aboard.

## The secret behind the route

The bus draws its own road on a long paper ticket. Each time it passes an empty stop, it folds that piece of paper under. On the next trip, the road jumps right over it. Today is the bus's ten-thousandth trip. It's trying to get home early for a birthday. It has started checking for passengers **before** they come into view.

The schoolchildren know the folds are still there. They've been sending tickets through the festival lanterns. One of those children is the first driver's granddaughter, An (安安). The first driver has ordered a bowl of birthday noodles long enough to reach every stop. Neither she nor the children will say whose birthday it is.

**The player's job** is to find out who is waiting at each fold. When the player uses Chinese to help a waiting passenger, their piece of road unfolds. Every restored stop leaves a passenger, an object or a pencil mark on the bus. At the end, the bus itself needs an invitation.

**The Word-Eater's job** is to hold the paper flat. In Stage 10 it took a child's name. In Stage 13 it learned to read without eating the page. Now it notices the places where nobody has been allowed to write. Use its saved name throughout.

## How to play this plan

Stage 18 is still in progress. Treat the ticket as the first beat of 19 so the preceding ending remains intact. Each chapter has one small walkable scene and one change that persists. Introduce the first group of words through action, play with them, then reveal the next group where present. Each chapter is a natural break. Offer rest sooner if the next group would cross 12 new words in one sitting. The lines below are sample dialogue, with Vietnamese and English help in that order. Names and scenery are unscored.

## Route

| Stage | Place | What the player learns | New entries by chapter |
|---|---|---|---|
| [19 · The stop that ran away](stage-19-plan.md) | The well | Follow a route and ask someone to wait. | 7 + 7 + 6 = 20 |
| [20 · A door with two outsides](stage-20-plan.md) | A doorway drawn on the bus | Follow movement relative to the speaker. | 6 + 7 + 7 = 20 |
| [21 · The hotel in the luggage rack](stage-21-plan.md) | A three-storey hotel inside a bag | Guide someone between floors and ask for help. | 7 + 6 + 7 = 20 |
| [22 · The pupil too big for the photograph](stage-22-plan.md) | An's school courtyard | Read a register, explain a word and introduce someone. | 8 + 6 + 6 = 20 |
| [23 · First place, empty seats](stage-23-plan.md) | The school sports field | Compare people and describe how an action happens. | 7 + 9 + 4 = 20 |
| [24 · Noodles as long as the road](stage-24-plan.md) | A shopping street that unrolls at lunchtime | Understand an order with alternatives and describe an object. | 8 + 7 + 5 = 20 |
| [25 · The minute that went missing](stage-25-plan.md) | A pharmacy with two clocks | Describe discomfort and distinguish now, soon and already. | 7 + 7 + 6 = 20 |
| [26 · The first driver's kitchen](stage-26-plan.md) | A kitchen at the end of a paper street | Tell a remembered experience from a recurring event. | 8 + 6 + 6 = 20 |
| [27 · Ten thousand journeys](stage-27-plan.md) | An airport beside a swimming pool | Follow travel information and find a shared interest. | 8 + 6 + 6 = 20 |
| [28 · One more minute](stage-28-plan.md) | The folded route, then the village well | Explain a cause, concede a point and make a request. | 6 + 7 + 5 = 18 |

## Every word gets a turn

Use the [word register](land-2-words.csv) as the checklist. The four current HSK 2 files contain 50 + 50 + 50 + 48 entries. Nine stages introduce 20 each and Stage 28 introduces 18. The goal is **198 independently learned entries**, including both readings of 过. These are design targets. No stage is playable on the strength of this plan alone.

Each chapter table is a script for three encounters per row. The first column is the answer key. The middle column supplies the Mandarin script. The last column masks the whole target regardless of length. Show the learner only the relevant view. Keep the target ID attached to every turn. A correct response to 车站 never gives separate credit for 站.

1. **Show the effect.** Act out group 1, let the player try it and introduce group 2 only after the first exchange. Use strokes with a fading guide, optional pinyin, Hán Việt and help in the selected language. No progress credit for witnessing a word. Where a practice line combines groups, wait until both have been introduced.
2. **Read.** Put the printed practice line on the relevant prop. For an instruction, carry it out (T6). For a description, find the label on the wrong prop and correct it (T5). For particles, repair the written caption with the correct grammatical role. Never display the gloss beside a scored answer.
3. **Listen.** Hide the printed line. A different character says it. For a request, serve or move the requested object (T7). For a statement, judge a matching and a mismatched scene in varied order (T9). For a question, select the scene that answers it. For example, 你从哪儿来？ asks for the departure point. Use the voice plus a visible origin and destination. A translation choice or a homophone alone cannot test the target.
4. **Recall.** After intervening actions, show the gapped line in a changed scene (T12). Supply a picture or a meaning cue when many answers fit. For dictation, speak the full line and remove text and choices before writing. Use a grammatical frame when the sound is ambiguous. Write the entire target. Credit a component only as practice. Accept a valid alternative and re-prompt the intended ID in a clearer context. Never score a guess forced by an ambiguous gap.
5. **Return.** Mix earlier groups into the next stop and retain the existing Morning Gate. Plan 594 distinct skill opportunities across the route and follow-up practice. A chapter can end before these are all complete. No timer, microphone or perfect run is required to advance the story.

### Closing the gaps

- At each stop show three counts from the register, introduced, learned, and recalled on a later day. Make the unfinished count open the exact missing words. The proposed ticket practice at the well should revisit the oldest missing skill first, up to five IDs per visit. Offer another set or Rest. Include untouched IDs from any completed chapter and requeue slips after intervening items. Do not rely on random draws to finish the list.
- Use the current learned rule in `src/game/progress.ts`. For the full HSK 2 checklist also require a successful reading kind, listening kind and independent memory kind per ID. A null teaching turn can increase heard, so inspect passed kinds. Keep existing daily review intervals. Track a successful later-day unassisted recall separately from merely seeing the item again. A story ending never fills missing records.
- Show **198/198** only when the full checklist passes for the current set. Continue review after that. Calculate the denominator from the source IDs. If a new word file arrives, assign every new ID to a chapter before release. Leave earlier save keys unchanged.
- Read words by `book.byId` during scoring, audio lookup and review. The character lookup in `src/game/words.ts` keeps only the first spelling match. In 26B, **hsk2_0046** is the experience marker in 我坐过公交车 (guo). **hsk2_0047** is the verb in 我们在家过生日 (guò). Pass the first, reload, verify the second is still pending, then reverse the test on another save. Written 过 alone cannot identify the sense.
- Keep 得, 地 and 着 in complete contexts. Do not force 但 versus 但是, 帮 versus 帮忙, or 右 versus 右边 when both fit. Ask for the recorded wording when a particular valid form is needed. Separate recognising a meaning from reproducing an exact line. For 啊, use a natural recorded response and its written ending.
- Before building, check every target character against stroke assets and every line against the audio manifest. Missing assets stay visible on the checklist. Test a save with every ID learned except one, a missed last word, both 过 records, rest and resume, and a day change with a long queue. The final missing entry must be playable from the well.

### Repeat the coverage check

From the repository root, run this after any vocabulary or plan change. It checks the full set of IDs, their readings, group sizes and the printed and masked practice lines in the stage files. It cannot establish that players have learned them.

```python
import csv, json
from collections import Counter
from pathlib import Path

design = Path("design")
files = sorted(Path("assets/data/chinese").glob("words_hsk2_*.json"))
words = [w for f in files for w in json.loads(f.read_text(encoding="utf-8"))]
source = {w["id"]: w for w in words}
with (design / "land-2-words.csv").open(encoding="utf-8") as f:
    rows = list(csv.DictReader(f))
assert len(source) == len(words) == len(rows) == 198
assert Counter(r["ID"] for r in rows) == Counter(source.keys())
counts = Counter((r["Stage"], r["Chapter"], r["Group"]) for r in rows)
assert all(3 <= n <= 5 for n in counts.values())
for stage in range(19, 29):
    doc = (design / f"stage-{stage}-plan.md").read_text(encoding="utf-8")
    entries = [r for r in rows if int(r["Stage"]) == stage]
    assert len(entries) == (18 if stage == 28 else 20)
    assert {r["Chapter"] for r in entries} == set("ABC")
    for r in entries:
        w = source[r["ID"]]
        h, p = w["hanzi"], w["pinyin"]
        assert (r["Hanzi"], r["Pinyin"]) == (h, p)
        line, gap = r["Practice"], r["Recall"]
        assert line.count(h) == 1 and gap == line.replace(h, "＿")
        chapter = doc.split(f"## {stage}{r['Chapter']} · ")[1].split("\n## ")[0]
        group = chapter.split(f"### Group {r['Group']} · ")[1].split("\n### ")[0]
        assert f"| {h} · {p} | {line} | {gap} |" in group
print(f"OK · {len(source)} entries in 30 chapters")
```


## Building and testing the route

1. **Connect the well.** After Stage 18's ending, show the ticket on the existing save. Its exact appearance depends on the final lantern scene. Reuse the well, school and familiar characters. Build one bus interior with changing passengers, window views and a paper strip. Keep the ticket readable on a phone. Give it an unfolded view showing the current stop.
2. **Prototype 19–20 together.** Check that a beginner can make the sign stop and reverse a direction when the speaker moves. Ask which person was speaking before increasing difficulty. If players follow camera position, keep the caller visible, point a speech bubble at them and replay the line.
3. **Add 21–24.** Reuse the same viewpoint rule on stairs. Record the voices before tuning the listening puzzles. Check for multiple correct answers, especially 帮 and 帮忙 in valid sentences, and 还是 questions where the choice belongs to the player. Keep the race untimed for the learner.
4. **Add 25–27.** Animate the fold and clock together. Test both 过 records separately in progress and review. Show the trip counter advancing only once. Check that resting during the film preserves the bowl, photo, passengers and watch.
5. **Finish 28.** Teach the new words before the final ride. Replay the route using only introduced language. Show the bus missing the waving child, let the player repair the fold, then show the same camera shot with the child aboard. Keep the closing invitation free of scoring. Save the completed route once.

### Review and accessibility

- **Example for 等.** In 19A the villager calls and the player holds the door. In 19C the player reads a new stop instruction. At review the faded ticket asks for 等 with no choices. Bring it back in 28C even for players who mastered it. Track each word separately and use the game's learned rule. Finishing a chapter alone grants no mastery.
- **Support.** Keep recorded Mandarin replayable. Offer pinyin, Vietnamese and English help, then fade each by skill. No microphone or spoken answer. After a miss, show what the chosen words did and retry just that action. Keep the same story and ending at every support level. Let a player decline help or request it again.
- **Save and return.** Save after each scene. At each stage end offer Continue or Rest in the village. Returning restores the next scene, speaker position, route folds and passengers. Keep old saves valid. Exercise every link from the beginning in `tests/integration/story.spec.ts`, including rest and reload, and test touch layouts and both help languages.
- **Review before release.** Check the dialogue, translations, recordings, stroke support and word senses with speakers. Test next-day recall with beginners. The sample lines are drafts. No playable stages, audio or test results are implied by this plan.

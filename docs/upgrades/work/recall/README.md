# U02 handoff: recall beyond handwriting

U02, Claude, 2027-01-01. Baseline `a1117b0e`, delivered with the commit that adds this file. [Brief](../../learning.md#u02).

**An isolated, tested module. It is not in the game.** Nothing in the game imports it, it saves nothing, and `learned` and `retained` are unchanged.

## What is here

| File | What it does |
|---|---|
| [answer.ts](../../../../src/upgrades/recall/answer.ts) | Right, wrong or unsure: a typed answer against authored lists. An unknown answer is never wrong |
| [exercise.ts](../../../../src/upgrades/recall/exercise.ts) | One question of any form as steps: ask, hint, answer, explain, retry, leave. Sends one outcome |
| [evidence.ts](../../../../src/upgrades/recall/evidence.ts) | Chips for hearing, reading, writing and use, and the link to L1's sums |
| [items.ts](../../../../src/upgrades/recall/items.ts) | Two listening, two reading and two usage drafts. **Drafts until U04 has reviewed them** |
| [view.ts](../../../../src/upgrades/recall/view.ts), [recall.css](../../../../src/upgrades/recall/recall.css) | Its page, every style inside `.u02` |
| [tools/upgrades/recall/](../../../../tools/upgrades/recall/index.html) | The preview, with the made-up learner Lin |
| [recall.test.ts](../../../../tests/unit/upgrades/recall/recall.test.ts), [upgrade_recall.spec.ts](../../../../tests/integration/upgrade_recall.spec.ts) | The checks |

Try it: `npm ci`, `npx vite --host 127.0.0.1`, then open `/tools/upgrades/recall/index.html`.

![The exercises on a phone](phone.png)

## How it grades

- **One graded answer** for each question. Retries never count.
- **Unsure** (not in either list) is not graded: the learner may try other words or look at the answer.
- **A hint** leaves the answer assisted. **A shown answer** or a **self-check** is practice and counts for nothing.
- **Choices** are recognition. For usage they are a word bank.
- **Listening** takes no answer before the recording was played. With no sound, a missing recording or muting, the line is written out and listening gets no credit.
- Spacing, capitals, end marks, full-width forms and Unicode form do not matter. Vietnamese diacritics and Chinese characters do.
- The outcome holds the word ID, skill, right or wrong, help, recall or recognition, and the day. **Never the typed text.**

## Old players and words: before and after

| What a v1 save has | Shows today | With this module |
|---|---|---|
| A word with 3 kinds, one written from memory | Learned | Learned, the same. Chips say "not assessed" until L1 has tries |
| Recalled on 2 days | Retained | Retained, the same |
| Heard and read only | Not learned | Not learned. No credit is given for the past |
| L1 sums | Not shown | Chips show right-alone of tries, and the last day |
| Flashcard ratings, traced writing, word-bank choices | Order practice only | Nothing new |

## For X01

- **Listen and read** fit L1 as `first` events ([toAttempt](../../../../src/upgrades/recall/evidence.ts)), with `source: 'practice'`, `kind: null` and `memory` only for recall. L1 must accept a null kind with a skill; `apply` does today.
- **Use** has no skill in L1. It is kept apart here. Suggestion for the owner of [kinds.ts](../../../../src/game/kinds.ts) and L1: register three practice kinds (hear-and-say-meaning, read-and-say-meaning, complete-a-line) there, and add `use` as a fourth summary only with a database change of its own. T1–T14 stay as they are.
- A mute button must call `soundLost()`; this view only looks when something is tapped.
- The view shows Chinese in the device's font. In the game it should go through `rich()` so the characters are drawn from strokes.

## Content proposals for X02

Listening and reading use the example sentences of the word lists, with their recordings. Each answer list is short: a native reader should add the other ways people say it, in Vietnamese most of all.

## Checked

On 2027-01-01, in a cloud container with Node 22 and Chromium:

- `npm run build` passes, and **the built game is byte for byte the same** as the one built without this module.
- `npm run test:unit`: 439 pass, 20 of them new. Lin's fixture, two synonyms, an unknown synonym, hints, muting after the start, a v1 save.
- `npx playwright test tests/integration/upgrade_recall.spec.ts`: 7 pass: both languages, a missing recording, an input method, the fit at 360×640 and 1280×720.
- The story and old-save tests were not run to the end for this change: the game they play is unchanged. **Test game** on `main` runs them.

Not checked by a person: the Vietnamese, the accepted answers, a real phone, a real input method (the check imitates one), a screen reader.

## Switching it off

Nothing to switch off now. Later: stop offering it. It owns no data.

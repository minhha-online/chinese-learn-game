# U01 handoff: mistake patterns

U01, Claude, 2027-01-01. Baseline `ca549411`, delivered with the commit that adds this file. [Brief](../../learning.md#u01).

**An isolated, tested module. It is not in the game.** Nothing in the game imports it, it saves nothing, and no player meets it before X01 and X02.

## What is here

| File | What it does |
|---|---|
| [confusions.ts](../../../../src/upgrades/mistakes/confusions.ts) | `summarizeConfusions(evidence, content, today, limits?)`: which word is taken for which, and whether it is worth offering practice |
| [briefs.json](../../../../src/upgrades/mistakes/briefs.json), [briefs.ts](../../../../src/upgrades/mistakes/briefs.ts) | Five pairs: 买/卖, 喝/渴, 在/再, 人/入, 请/清. **All drafts until U04 has reviewed them** |
| [errand.ts](../../../../src/upgrades/mistakes/errand.ts) | The optional errand as steps, with no page: practice as buyer and seller, and one later prompt elsewhere |
| [view.ts](../../../../src/upgrades/mistakes/view.ts), [errand.css](../../../../src/upgrades/mistakes/errand.css) | Its page, every style inside `.u01` |
| [tools/upgrades/mistakes/](../../../../tools/upgrades/mistakes/index.html) | The preview |
| [tests/unit/upgrades/mistakes/](../../../../tests/unit/upgrades/mistakes/confusions.test.ts), [upgrade_mistakes.spec.ts](../../../../tests/integration/upgrade_mistakes.spec.ts) | The checks. The browser check builds the preview in memory, without `dist/` |

Try it: `npm ci`, `npx vite --host 127.0.0.1`, then open `/tools/upgrades/mistakes/index.html`. Under the errand stands what the summary says of a made-up learner, An, and of what you play on top.

![The errand on a phone](phone.png)

## How it decides

- **One question counts once** for each word and skill, by its earliest `first` answer. Retries and second deliveries change nothing, whatever order they arrive in.
- **Left out:** answers after help, guesses, time running out, muted listening, days still to come, and options the prompt cannot tell apart. 在 and 再 sound the same, so by ear they never count as a mix-up.
- **A choice that is missing or was not offered** gives ordinary practice of that word (`generic`), never a pair.
- **Two slots wrong in one sentence** name no pair, because they do not show which word was taken for which.
- **Candidate:** two misses in the same direction in the last 8 prompts that offered both words, over 30 calendar days. Right answers fill those 8 places too, so old misses can also drop out by themselves: the pair is then `watching`, not `retired`.
- **Retired:** right and unaided on two different days after the last miss, each in a situation (`context`) it was not missed in. Two new misses bring it back.
- All four numbers are arguments (`LIMITS`). They are first guesses. L3 decides what is offered and when.
- A tone or a word order is reported only when the prompt says it tests that (`tests`) and the options have IDs of their own.
- In the errand, the first answer explains both words. So the second prompt of the same errand is marked `assisted`: it is practice, not proof.

The result holds word IDs, readings, counts and days. No event or question IDs, situations, typed text or learner.

## For X01: three optional fields in L1's events

The input has the names of [`Attempt`](../../../../src/learning/events.ts), so today's events already fit, and give `generic` only (there is a test for it). Missing, all on `first`:

| Field | Example | Why | Without it |
|---|---|---|---|
| `selected` | `hsk1_0115` | The word that was chosen | Ordinary practice, no pair |
| `offered` | `["hsk1_0116","hsk1_0115"]` | Proves the choice was there, and that a right answer could have gone wrong | The same |
| `context` | `market.buyer` | Shows that a later success was in a new situation | A pair is never retired, only drops out |

They are content IDs, with no free text, so they need no more privacy than `word` does. Kept as long as the event; only 30 days are read. Guests keep sums and not events ([local.ts](../../../../src/learning/local.ts)), so a guest gets no pairs until L1 decides otherwise.

`src/book/drills.ts` knows the chosen index, but its options are texts. A lookalike option can be a string that is no word, and a tone option has no ID: leave `selected` out there. L1 marks a muted test as `assisted`, which is enough. `tests: 'tone'` fits T2 only with the sound on. `tests: 'order'` records go on to U03.

## For X02: content proposals

- **The market errand** (`buy-sell`), for somebody with that candidate. Practice at a safe moment in the market, `transfer` on a later day. `startErrand` returns `unavailable` when a word is missing or the pair was never met: then offer nothing and go on.
- Words above HSK 1 are taught first if they are new: 渴 (HSK 3), 河 (HSK 3), 入 and 入口 (HSK 4), 清 (HSK 6). **请/清 should wait** for players who have met 清, or use 清楚 (HSK 3) in the sentence.
- No sound: every prompt is read. Voice clips for the sentences would have to be recorded.

## Checked

On 2027-01-01, in a cloud container with Node 22 and Chromium:

- `npm run build`, `npm run build:single`: pass.
- `npm run test:unit`: 419 pass, 60 of them new. They cover An's fixture (two directed misses, no reverse, one candidate), shuffled and doubled delivery, one miss each way, help, retiring after two days and coming back, a tone and a word-order example, and 10,000 events.
- `npx playwright test tests/integration/upgrade_mistakes.spec.ts`: 7 pass. Both languages, wrong turn and retry, later days, keyboard, double tap, leaving, and the fit at 360×640 and 1280×720.
- The story, old saves and fonts tests: all 196 pass.
- **Test game** on `main`: see U01 in `STATUS.md`.

Not checked by a person: the Vietnamese, the English and whether the Chinese sounds natural, a real phone, a screen reader. The limits have met no real learner.

## Switching it off

Nothing to switch off now. Later: stop calling it. It owns no data, so events and progress stay as they are.

## Risks

- A pair of options can look like a pattern by chance: with two options, guessing misses half the time. The errand is optional and says nothing about the player, and it should stay that way.
- No conflicts: only U01's own paths and its `STATUS.md` row were changed.

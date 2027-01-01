# U03 handoff: grammar puzzles

U03, Claude, 2027-01-01. Baseline `a1117b0e`. [Brief](../../learning.md#u03).

**An isolated, tested module. It is not in the game.** Nothing in the game imports it, and it saves nothing.

## What is here

| File | What it does |
|---|---|
| [evaluate.ts](../../../../src/upgrades/grammar/evaluate.ts) | Reads a sentence by its slots into a meaning, and compares it with the one asked for. Also sums the results by pattern and action |
| [puzzles.ts](../../../../src/upgrades/grammar/puzzles.ts) | Three playable puzzles: 是, 有/没有, 在. Each has an introduction, a guided try, a try alone and a new case |
| [briefs.json](../../../../src/upgrades/grammar/briefs.json), [briefs.ts](../../../../src/upgrades/grammar/briefs.ts) | Ten pattern briefs, and the check that rejects a bad mapping |
| [session.ts](../../../../src/upgrades/grammar/session.ts), [view.ts](../../../../src/upgrades/grammar/view.ts) | One puzzle as steps, and its page |
| [review-script.md](review-script.md) | What a native reader should check ([made by](../../../../tools/upgrades/grammar/review.mjs)) |
| [grammar.test.ts](../../../../tests/unit/upgrades/grammar/grammar.test.ts), [upgrade_grammar.spec.ts](../../../../tests/integration/upgrade_grammar.spec.ts) | The checks. The browser check goes offline after loading |

Try it: `npm ci`, `npx vite --host 127.0.0.1`, then open `/tools/upgrades/grammar/index.html`.

![The three puzzles on a phone](phone.png)

## What a result says

- **accepted, guided, ambiguous, missing prerequisite, incorrect**, each with a key for its explanation.
- **Grammar is marked only when the sentence isolates it:** swapped roles, a missing or extra 不, a look-alike linking word (再 for 在, 有 for 是), or the right pieces in the wrong order. A wrong noun, a repeated tile or half a sentence says nothing.
- A natural paraphrase (书包里有苹果) is accepted and **proves nothing** about 在.
- Only a first try in the "alone" and "new case" prompts can count. An unmet word makes the puzzle unavailable.

## Mapping to published data (for X01 and X02)

Every pattern and topic is a test label (`fixture.…`). **No HSK level is given to any of them.** Before one is offered:

- [ ] `pattern` → an ID in the grammar data of [issue #2](https://github.com/minhha-online/chinese-learn-game/issues/2), with its level taken from that data
- [ ] `topic` → a topic ID there
- [ ] The source of issue #2 is **non-commercial only**: confirm that before shipping any of its text. Nothing from it is copied here
- [ ] Every word ID exists and has been met (`rejections` reports what does not)
- [ ] Vietnamese and English complete, and the review in [review-script.md](review-script.md) done
- [ ] Voice clips, if the puzzle is to be heard (today it is read only)

## Checked

On 2027-01-01, in a cloud container with Node 22 and Chromium:

- `npm run build` passes, and **the built game is byte for byte the same** as the one built without this module.
- `npm run test:unit`: 462 pass, 23 of them new: swapped roles, denial, a repeated tile, word order, location against repetition, an accepted paraphrase, an unmet word, and that judging changes nothing.
- `npx playwright test tests/integration/upgrade_grammar.spec.ts`: 6 pass: all four prompts of each puzzle, a retry, no network after loading, the fit at 360×640 and 1280×720.
- The story tests were not run for this change: the game they play is unchanged. **Test game** on `main` runs them.

Not checked by a person: whether the Chinese is natural, the Vietnamese, a real phone, a screen reader. The seven patterns without a playable puzzle are briefs only.

## Switching it off

Nothing to switch off now. It owns no data.

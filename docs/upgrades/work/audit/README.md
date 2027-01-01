# U04 handoff: language and media audit

U04, Claude, 2027-01-01. Baseline `a1117b0e`. [Brief](../../learning.md#u04).

**A read-only checker. It changes no data and the game does not use it.**

## Run it

From a clean checkout: `npm ci`, `npm run build`, then

```
node tools/upgrades/audit/cli.mjs --build dist                      # the well, the market and the picnic
node tools/upgrades/audit/cli.mjs --all --build dist                # every stage
node tools/upgrades/audit/cli.mjs --stage school                    # one stage
node tools/upgrades/audit/cli.mjs --fixture tests/unit/upgrades/audit/fixtures
```

Add `--out <dir>` for `summary.md`, `manifest.json` and `review.csv`. It ends with 0 (no failures), 1 (failures) or 2 (an input is missing, or there is nothing to inspect). It writes only into `--out`.

## What it looks at

Empty translations; words a line names that are not in it or not in the lists; a pinyin that is not a listed reading; lines and words with no recording, or one that is not in the built game; characters with no stroke data; traditional or regional forms; doubled look-alike groups. For made-up questions: identical choices, an answer not among them or shown in the prompt, a second natural answer. The well's first lesson is traced in [pilot.json](../../../../tools/upgrades/audit/pilot.json): prompt, recording, three things to walk to, the expected one and the feedback.

## Results on 2027-01-01

**The pilot (the well, the market, Stage 9's picnic):** 61 lines and 40 words, **no failures and no warnings**. All 61 line recordings are in the built game. [Summary](pilot/summary.md), [manifest](pilot/manifest.json), [review sheet](pilot/review.csv).

**Every stage:** 3,777 lines and 1,338 words, **no failures**, 11 warnings, 658 lines flagged because a character in them has a second reading.

The 11 warnings are tones that differ from the word list. Each needs a person's ear and eye, and none was changed:

| Line | Listed | The line writes |
|---|---|---|
| `rv_s65_fresh`, `rv_s65_fresh_not` | 早晨 zǎochen | Zǎochén |
| `rv_s60_ask_book`, `rv_s60_day_room`, `rv_s60_day_room_not`, `rv_s60_ticket`, `rv_s60_ticket_not` | 网上 wǎngshang | wǎngshàng |
| `ph_for_kid`, `ph_for_kid_not` | 小朋友 xiǎopéngyou | xiǎopéngyǒu |
| `rv_s61_go_boxin_not` | 个 gè | yí ge |
| `rv_s61_to_mantext_not` | 路上 lùshang | lùshàng |

Both ways of writing these occur. The owners of the stage lines decide whether the line or the list should change.

## For the human pass

[review.csv](pilot/review.csv) has a row for each pilot line, all `pending`. Listen for: the reading, tones that change in context, a clipped start or end, the speed, and whether it says what the Vietnamese and English say. **A file being there says nothing about how it sounds.** The recordings are a machine voice ([provenance](../../../../assets/provenance.yaml)).

## For X01 and X02

- A failure (missing recording with no fallback, wrong answer key, shown answer, doubtful rights, wrong teaching) should hold back the item. A warning or a pending line should not.
- X02 runs `--stage` or `--fixture` on new content.
- A device with no Chinese voice cannot say a line with no recording. The audit cannot know what a player's device has.

## Not covered

Regional wording is only a short list of forms. It does not judge Vietnamese or English, Hán Việt, example naturalness or HSK level. The other stages' lessons are not traced. The usage rights in `provenance.yaml` were not re-checked.

## Switching it off

Nothing needs switching off: only its own test calls it.

## Checked

On 2027-01-01: `npm run build` passes and the built game is byte for byte the same as without this tool. `npm run test:unit`: 474 pass, 12 of them new: each seeded fault is found, a valid second reading is not a fault, the order is fixed, two runs give the same files and leave tracked files alone, and a missing input ends with 2. **Test game** on `main` runs the same.

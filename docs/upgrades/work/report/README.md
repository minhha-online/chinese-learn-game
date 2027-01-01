# U09 · Weekly report: handoff to X04

Built on its own. The running game does not load it. The journal and My Words stay the source of current totals, and the report schedules nothing.

![The made-up week on a 320 px phone](phone.png)

## What there is

`src/upgrades/report/`: `summary.ts` (`summarise(digest, min = 4)`, `minutesOf`), `view.ts` (`mountReport` with `show` and `clear`), `text.ts` (the words), `fixtures.ts` (a made-up week, which is also the sample input). Preview: `tools/upgrades/report/`.

## Evidence the digest needs

| Field | From | If missing |
|---|---|---|
| `today`, `entries` | L1's `Attempt` records of this learner (`eventId`, `question`, `type`, `word`, `skill`, `ok`, `assisted`, `day`), at least 14 days for the comparison. `skill: 'use'` needs U02's records. | |
| `from` | the first day these records cover | `null`: “no data yet” |
| `intervals` | `{ day, start, end }` of active play, pauses left out. Nothing records this today. | no time is shown |
| `firstSeen` | each word's first day | no “discovered” line. Imported words: `null` |
| `becameRetained`, or `retainedNow` | a dated record, or the journal's count | labelled “retained now” |
| `patterns` | U03's `summarize` results with their pattern and day | no grammar section |
| `confusions` | U01's confusions with a reviewed explanation | no section |
| `actions` | completed missions, with `situation`, `independent` | no ability is claimed |
| `next` | L3's recommendation | “Continue” |

Rules: one graded first try for each question, word and skill; anything helped is left out; days are today − 6 to today; under four tries there is no share; the comparison with the week before needs records from before it and four tries in each, and is in percentage points. A general ability (“You can order a drink”) needs independent success in two situations on two days; this is a proposed pilot threshold.

Give the digest only after the account has authorised it. Call `clear()` on sign-out and on changing learner. The module stores and sends nothing.

## Checked

- Unit: the brief's fixture (9/14, 64%; 12 minutes), repeats, retries, help, days outside, partial, skipped and empty weeks, two learners.
- Browser: 320 px in both languages, the practice button, sign-out.

Not checked: the wording by a person, a real phone.

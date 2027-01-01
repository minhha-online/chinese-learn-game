# E01B handoff: skill histories and expected choices

E01B, Claude, 2027-01-01. Baseline `27dfe061`, delivered with the commit that adds this file. [Brief](../../learning-efficiency.md#e01).

**Example cases and a checker. Nothing here is in the game.** The histories are made up; the word ids are real.

## Files

| File | What it does |
|---|---|
| [cases.json](../../../tools/efficiency/e01b/cases.json) | 21 histories, each with the support level, the kinds a choice may be and whether the host's choice stays |
| [check.ts](../../../src/efficiency/e01b/check.ts) | Reads each history itself and compares it with the shipped rules. It calls no chooser |
| [check.mjs](../../../tools/efficiency/e01b/check.mjs) | Runs the check |
| [check.test.ts](../../../tests/unit/efficiency/e01b/check.test.ts) | The cases pass, and seven broken ones are caught |

## Run it

```sh
npm ci && node tools/efficiency/e01b/check.mjs
```

It prints `OK: 21 cases`, or one line for each problem.

## What a case says

`input` has the brief's fields plus `hostKind`, `day` and, for one case, `enabled`. `expected` is:

- `support`: `unknown`, `more`, `usual` or `less`, by the numbers in `data/config.json`.
- `eligible`: every kind a choice may be. Which one of them is the chooser's business.
- `useDefault`: the host's own choice stays.

Covered: strong reading with weak writing, 长 cháng and 长 zhǎng, an event or a question sent again, answers with help, expiry at 30 and 31 days, two misses in a row, sound off, a new save, each threshold edge, only the previous kind, the feature off.

## For I01

Give each `input` and the case's `seed` to the chooser. It agrees when `support` matches, `usedDefault` equals `useDefault`, and the kind is one of `eligible` (or the host's, or none). With the feature off, compare the kind only. On 2027-01-01 [E01A](../e01a/handoff.md) agreed with all 21 cases over 40 seeds.

**Safe fallback:** these are test data. Leaving them out changes nothing.

## Open points

- `MAX_AGE_DAYS` (30) is a **proposed pilot number**: the shipped rules have no age limit. Source: the days the learning sums keep (`mastery.ts`).
- The same author wrote E01A and E01B, so the two share a reading of the brief. The agreement is weaker evidence than two people's would be.
- `locale` only labels a case. There is no new Chinese or Vietnamese to review.

## Checks

On 2027-01-01: `node tools/efficiency/e01b/check.mjs` OK, its 10 unit tests pass.

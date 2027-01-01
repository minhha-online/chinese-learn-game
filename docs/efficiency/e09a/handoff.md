# E09A handoff: a short optional rematch

E09A, Claude, 2027-01-01. Delivered with the commit that adds this file. [Brief](../../learning-efficiency.md#e09).

**A module on its own. Nothing here is in the game.**

## Files

| File | What it does |
|---|---|
| [rematch.ts](../../../src/efficiency/e09a/rematch.ts) | `rematch(input)`: three questions on the weakest words, or only the replay. It imports the question kinds from `game/kinds` (no side effects) |
| [rematch.test.ts](../../../tests/unit/efficiency/e09a/rematch.test.ts) | |

Run: `npm ci && npx vitest run tests/unit/efficiency/e09a`.

## Input and output

In: `{bossComplete, candidates: [{wordId, weakness, kinds}], skillEvidence: [{wordId, skill, misses}], knownIds, capabilities, priorKinds, seed}`. `weakness` and `kinds` come from `weakness()` and `askable()` in `src/game/boss.ts`, so the host decides what is legal.

Out: `{rounds: [{wordId, kind}] | null, reasons}`.

## Rules

- Before the boss is done, or with nothing legal, only the ordinary replay.
- Two or more misses of a skill on a word put that word first, in its easiest legal kind; one miss is not believed.
- Two weakest words, then the first again in another way. Never the same word in the same kind twice, so fewer words can mean fewer questions.
- Listening needs sound; writing kinds need writing.
- Deterministic for a seed. Saves nothing, takes no word away, gives no story reward.

## Checks

On 2027-01-01: its unit tests pass. All six E09B rosters give the expected number of rounds, first word and skill over 40 seeds (run once by hand; I03 keeps that as its adapter test).

## Left

I03 offers it in the replay lobby and builds the questions with `pose()`.

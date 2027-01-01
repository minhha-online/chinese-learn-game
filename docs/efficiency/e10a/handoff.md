# E10A handoff: speed mode's rules

E10A, Claude, 2027-01-01. Delivered with the commit that adds this file. [Brief](../../learning-efficiency.md#e10).

**A module on its own. Nothing here is in the game.**

## Files

| File | What it does |
|---|---|
| [pace.ts](../../../src/efficiency/e10a/pace.ts), [settings.json](../../../src/efficiency/e10a/settings.json) | `pace(input)`: what happens to one wait |
| [pace.test.ts](../../../tests/unit/efficiency/e10a/pace.test.ts) | |

Run: `npm ci && npx vitest run tests/unit/efficiency/e10a`.

## Input and output

In: `{mode, actionType, alreadySeen, required, audioActive, pendingInput, safeDestination, baseMs}`. `baseMs` is today's wait, or null when the game waits for the player.

Out: `{action: 'keep' | 'dismiss' | 'shorten' | 'travel', delayMs, reason}`.

## Rules

- Only a repeated `direction`, `transition` or `return` can change. Teaching, questions, feedback, writing, timed steps, sound and saving never do.
- A first time, a required one, playing sound or a waiting tap keeps it. Where the player moves the game on, they still do.
- No wait gets longer, and no clock is multiplied.
- Normal mode returns today's wait.

## Checks

On 2027-01-01: its unit tests pass. The four E10B pairs agree with it (run once by hand; I04 keeps that as its adapter test).

## Left

I04 connects it. The host says which waits are directions, fades and walks; for reduced motion it keeps its own behaviour.

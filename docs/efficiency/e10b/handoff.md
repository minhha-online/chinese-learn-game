# E10B handoff: normal and fast traces

E10B, Claude, 2027-01-01. Delivered with the commit that adds this file. [Brief](../../learning-efficiency.md#e10).

**Traces and a checker. Nothing here is in the game.**

## Files

| File | What it does |
|---|---|
| [traces.json](../../../tools/efficiency/e10b/traces.json) | A first visit, a repeat visit, a review deck and a walk back, each normal and fast |
| [trace.ts](../../../src/efficiency/e10b/trace.ts), [check.mjs](../../../tools/efficiency/e10b/check.mjs) | Adds study time and avoidable waiting; compares questions, first answers, rewards, position and input windows |
| [trace.test.ts](../../../tests/unit/efficiency/e10b/trace.test.ts) | |

Run: `npm ci && node tools/efficiency/e10b/check.mjs`.

## Simulated figures

| Path | Study time | Waiting saved |
|---|---|---|
| First visit | 22.45 s | 0 s |
| Repeat visit | 11.35 s | 4.1 s |
| Review deck | 9.95 s | 2.2 s |
| Walk back | 2.05 s | 7.15 s |

These are made-up durations on a pretend clock. **No device was measured.**

## Checks

On 2027-01-01: `node tools/efficiency/e10b/check.mjs` OK; its unit tests pass.

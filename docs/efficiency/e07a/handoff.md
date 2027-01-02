# E07A handoff: an optional secret, clue by clue

E07A, Claude, 2027-01-01. Delivered with the commit that adds this file. [Brief](../../learning-efficiency.md#e07).

**Integration update.** [I03](../i03/handoff.md) now runs these rules and the place buttons in the village lantern. The standalone example below remains available. [P3](../../word-review-plan.md#p3-beginner-exploration-and-larger-maps) covers walking to the landmarks.

## Files

| File | What it does |
|---|---|
| [quest.ts](../../../src/efficiency/e07a/quest.ts) | The states: find a clue, hint, wrong place, found, cancel, go back. Saves nothing |
| [view.ts](../../../src/efficiency/e07a/view.ts), [quest.css](../../../src/efficiency/e07a/quest.css) | A screen with the places as buttons |
| [tools/efficiency/e07a](../../../tools/efficiency/e07a/) | Preview page with a made-up two-clue chain |
| [unit](../../../tests/unit/efficiency/e07a/quest.test.ts) and [browser](../../../tests/integration/efficiency_e07a.spec.ts) tests | |

Run: `npx vite --host 127.0.0.1`, then open `/tools/efficiency/e07a/index.html`.

## Input and output

In: a world `{completedStages, knownIds, landmarks, clues, returnPoint}` and one action at a time with `act`.

Out: `output(world, state)` gives `{clueId, availableActions, outcome, destination}`.

## Rules

- A chain is offered only when every clue in it can be done: stages, words and places. So a beginner sees nothing and nobody gets stuck half way.
- Only the clue in hand is drawn.
- Every state can be left; `destination` is then the return point. Each clue has a way without walking.
- The reward is a picture that can be hidden. No ribbon, no daily question, nothing saved.
- `resume(world, state)` brings back an interrupted quest, or ends it safely if the world no longer fits.

## Checks

On 2027-01-01: its unit tests and 2 browser tests pass. E07B's chains are tried with it at I03.

## Left

I03 connects it to real places in the village.

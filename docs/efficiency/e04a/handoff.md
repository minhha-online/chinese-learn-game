# E04A handoff: a conversation with text choices

E04A, Claude, 2027-01-01. Delivered with the commit that adds this file. [Brief](../../learning-efficiency.md#e04).

**A module on its own. Nothing here is in the game.**

## Files

| File | What it does |
|---|---|
| [talk.ts](../../../src/efficiency/e04a/talk.ts) | The graph, prices, feedback, retry and leaving. Saves nothing |
| [view.ts](../../../src/efficiency/e04a/view.ts), [talk.css](../../../src/efficiency/e04a/talk.css) | The screen, buttons only |
| [tools/efficiency/e04a](../../../tools/efficiency/e04a/) | Preview page with a toy shop |
| [unit](../../../tests/unit/efficiency/e04a/talk.test.ts) and [browser](../../../tests/integration/efficiency_e04a.spec.ts) tests | |

Run: `npx vite --host 127.0.0.1`, then open `/tools/efficiency/e04a/index.html`.

## Input and output

In: a graph `{id, coins, start, lines, nodes}` (E04B's talks have this shape). `showTalk(root, graph, {locale, play, done})`.

Out: `{node, coins, outcome: 'done' | 'left' | null, turn, feedback}`.

## Rules

- A thing too dear stays on show; choosing it says what it takes and what is left, and the talk goes on.
- A tap on an older screen carries an older turn and does nothing, so a double tap buys once.
- The purse is only in this talk. Leaving, at any point, changes nothing outside it.
- A graph with faults (a choice that leads nowhere, a missing line, more than 30 nodes or 4 choices) is not shown: `showTalk` returns null.

## Checks

On 2027-01-01: its unit tests and 2 browser tests pass (a 360×640 phone, and two clicks at once). E04B's two talks are tried with it at I03.

## Left

I03 connects it.

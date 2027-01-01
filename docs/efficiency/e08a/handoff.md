# E08A handoff: reading a finished chapter again

E08A, Claude, 2027-01-01. Delivered with the commit that adds this file. [Brief](../../learning-efficiency.md#e08).

**A module on its own. Nothing here is in the game.**

## Files

| File | What it does |
|---|---|
| [reader.ts](../../../src/efficiency/e08a/reader.ts) | Pages of finished stages, turning, word lookup, meaning, replay, closing. Saves nothing |
| [view.ts](../../../src/efficiency/e08a/view.ts), [reader.css](../../../src/efficiency/e08a/reader.css) | The screen; the host gives drawings and sound |
| [tools/efficiency/e08a](../../../tools/efficiency/e08a/) | Preview page with three made-up pages |
| [unit](../../../tests/unit/efficiency/e08a/reader.test.ts) and [browser](../../../tests/integration/efficiency_e08a.spec.ts) tests | |

Run: `npx vite --host 127.0.0.1`, then open `/tools/efficiency/e08a/index.html`.

## Input and output

In: `{completedStages, pages, startPage, capabilities: {sound}}` and actions. `showBook(root, input, host, keep)`.

Out: `{pageId, visibleWordIds, revealState, playbackState}`.

## Rules

- A page of an unfinished stage does not exist.
- Turning or closing stops the sound. Looking a word up keeps the page.
- With no sound or no recording there is no Listen button, and the page reads the same.
- `keep.page` holds the place for the session only. Reading changes no progress and no score.

## Checks

On 2027-01-01: its unit tests and 2 browser tests pass. The sound is a stub in the preview: real playback is checked at I02.

## Left

I02 opens it from completed Journey entries, gives it `audio.say` and the drawings, and puts focus back on the chapter on closing.

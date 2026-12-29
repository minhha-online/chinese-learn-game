# Growing stolen-words-3d

| Step | Result |
|---|---|
| 1. Reference run | `exact yes`, 0 errors (`reference.tsv`, `reference.png`) |
| 2. Copy into a web project | `match yes`, 0 errors, once the idle sway used fixed phases in place of three.js object numbers |
| 3. TypeScript | `match yes`, 0 errors (`typescript.tsv`, `typescript.png`) |
| 4. Rules under test | Vitest 28 passed, Playwright 13 passed. Two rules broken on purpose (a miss that keeps the streak; every right answer counted as remembered on a later day): the tests failed each time |
| 5. Record | engine Web, Vite 8.3.4 |

Seen in: `typescript.png` beside `reference.png`; the grown game in `../session-0/`.

After the grow, Session 0 of `design/land-1-plan.md` changed the play on purpose, so the replay of the old run (`story.tsv`) says `match no`: the story, the words and the state's keys are new.

NOT ASSESSED: speed on a real phone; the sound by ear.

Still `Loose`: the figures and merged shapes in `src/world/models.ts`, the cast and the flying bits in `src/world/scene.ts`, and the `?scene=figures` view in `src/main.ts`.

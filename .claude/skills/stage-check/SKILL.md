---
name: stage-check
description: "Checks a built game stage for the faults that stage reviews here have really found: a round that cannot be won, guessable answers, hidden actors, cramped phone screens. Use when a stage, boss fight or film scene is built or changed, before handing it over."
argument-hint: "[session number, such as 8]"
user-invocable: true
allowed-tools: Read, Glob, Grep, Bash(npm run *), Bash(npx playwright test *), Bash(npx vitest *), Bash(node .claude/skills/stage-check/contact-sheet.mjs *), Bash(git diff *), Bash(git log *)
---

# Stage Check

Run this yourself, in one session. Start no agents. Read only the stage's own
files and its part of `design/land-1-plan.md` (or the plan of its land).

## Phase 1: Play every way through

Name each way the stage can go, then check that a test plays each one:

- A clean run, and a run that fails as often as it can.
- "Play without sound", from the start and after a fall. Nothing may need hearing.
- A reload in the middle, and a second visit after the stage is done.
- The way in from the stage before it and the way on, on the normal save (`tests/integration/story.spec.ts`).
  A stage that only opens by a special address is a finding (`AGENTS.md`, One game, one story).

A missing way is a finding. Write the test in `tests/integration/` if asked to fix.

## Phase 2: Fair answers

- True and false must not take turns, and the right choice must not keep one place.
- Words that could pass for each other never stand side by side.
- What the screen shows is what counts, not a hidden number behind it.
- Every character written from memory has been taught.
- Good Chinese is never counted as a slip.
- Nothing draws from the shared random numbers while the page loads.

## Phase 3: Look once, cheaply

Run `npm run build:single`, then the stage's picture test with
`EVIDENCE=production/qa/evidence/session-N`, once for computer and once for phone
(`PHONE=1` where the test reads it). Do not open the pictures one by one. Join them:

```
node .claude/skills/stage-check/contact-sheet.mjs production/qa/evidence/session-N test-results/sheets phone
```

If the pictures or sheets cannot be made, the look is NOT ASSESSED.

Read the sheets. Open a single picture only where a sheet shows doubt. Look for:

- Cards, panels and buttons that cover each other or cut off words.
- Actors, puppets or signs hidden behind someone.
- A line of text that starts with a full stop or a comma.
- Words that differ from the word list (such as Mum and Mom).

## Phase 4: Feel, for fights and films

- The size of an effect fits the event: a right answer is small, a boss hit is big.
- A pause on a hit stays under 0.15 s, once per hit. Game speed returns afterwards.
- No more than three bright flashes a second. Shaking and flashing can be turned
  down (`prefers-reduced-motion`).
- A film can be watched again, and the player can move on at their own pace.

Suggest effects only; add one when the person asks.

## Phase 5: Report

Verdict, the first that fits: **FAIL** (the stage cannot be finished, progress is
lost, or an answer is marked wrongly), **CONCERNS**, **NOT ASSESSED** (a phase or
a way through could not run: say which and why), **PASS** (all of them ran and
found nothing). List each finding with its file, what
the player sees, and the fix. Then list what was **not checked**, always including:
a real phone, the voice by a native speaker, the Vietnamese by the person, and how
long and how hard the stage is for a person.

Change nothing without asking: "May I write these fixes to [files]?"

Next step: fix what was agreed, run `npm test`, then `/code-review` once.

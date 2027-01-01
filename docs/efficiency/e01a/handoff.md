# E01A handoff: choose an exercise for one word

E01A, Claude, 2027-01-01. Baseline `5f4f62c8`, delivered with the commit that adds this file. [Brief](../../learning-efficiency.md#e01).

**An isolated, tested module. It is not in the game.** Nothing imports it, it saves nothing, and due dates, mastery, the route and the Morning Gate are unchanged. Gameplay waits for [I01](../../learning-efficiency.md#i01).

## Files

| File | What it does |
|---|---|
| [choose.ts](../../../src/efficiency/e01a/choose.ts) | `chooseExercise`: one word and skill in, `kind`, `support`, `reason`, `usedDefault` out |
| [reasons.ts](../../../src/efficiency/e01a/reasons.ts) | A line for each reason, Vietnamese and English. **Drafts** |
| [settings.json](../../../src/efficiency/e01a/settings.json) | `max_age_days`, the one new number |
| [cases.json](../../../tools/efficiency/e01a/cases.json), [run.mjs](../../../tools/efficiency/e01a/run.mjs) | Eight examples and the command that runs them |
| [choose.test.ts](../../../tests/unit/efficiency/e01a/choose.test.ts) | The checks |

## Run the example

```sh
npm ci && node tools/efficiency/e01a/run.mjs
```

It prints one line for each case and exits with 1 if a result differs. One case from it:

```json
{"caseId":"writes-water-badly","seed":4,"locale":"vi","input":{"wordId":"hsk1_0193","skill":"write","evidence":["reading 水 right 9 of 9, writing 2 of 6"],"eligibleKinds":["T4","T5","T3","T8","T12"],"previousKind":null,"capabilities":{"sound":true,"writing":true},"hostKind":"T12","day":20000},"actions":[],"expected":{"kind":"T8","support":"more","reason":"more-help","usedDefault":false}}
```

(`evidence` is shortened here. In the file it is the learner's events.) The same history with `skill: "read"` gives `T3`, a harder reading test.

## Input

The brief's `wordId, skill, evidence, eligibleKinds, previousKind, capabilities`, and:

| Field | Meaning |
|---|---|
| `hostKind` | What the host would ask without the chooser. This is "the default" |
| `seed`, `day` | The draw, and the learner's local day |
| `used` (optional) | Kinds the host has used in this run, as in `pickKind` |
| `enabled` (optional) | `false` gives `hostKind` back untouched |
| `rules` (optional) | Thresholds. The default reads `data/config.json` and `settings.json` |

`evidence` is the events of [recorder.ts](../../../src/learning/recorder.ts). `eligibleKinds` is what the host can really ask (`kindsFor` in [ask.ts](../../../src/play/ask.ts)).

## How it chooses

1. Only kinds of the asked skill that this device can do. Sound off removes every listening kind. No drawing removes every writing kind.
2. Support comes from the shipped sums (`reduce` and `supportOf`): under 4 tries is `unknown`, 60% right or less is `more`, 80% or more over 8 tries is `less`.
3. No eligible kind, `unknown` support or only the kind just played: the host's choice stays.
4. Two or more misses in a row: easier than the kind last missed (`pickKind`). With none easier, the easiest left.
5. `more`: the easiest kind. `less`: from memory if the skill has such a kind, else the hardest, **only when the newest try was right and alone**. Otherwise a mix.
6. Never the kind just played. The seed decides between equals.

## Edge cases

| Case | Result |
|---|---|
| The same event or the same question twice | Counted once |
| A hint, or an answer with help | Never a success on its own. Holds the harder kind back. Does not clear misses |
| Exposure, flashcard rating, right after a miss | Ignored |
| Tries older than `max_age_days` (30) | Ignored |
| A day ahead of the clock | Taken as today |
| 长 cháng and 长 zhǎng | Two ids, two histories |
| Sound off, and the host's choice is a listening test | `kind: null`: the host uses its own muted fallback. It is never sent back |
| Feature off | The host's choice, even a listening one with the sound off, as today |

## For I01

- **Safe fallback:** pass `enabled: false`, or do not call it. With `kind: null`, keep the step as the host has it today or skip it.
- Book drills record only `T2`, `T4`, `T5` and `T13`. Give `eligibleKinds` only the kinds that drill can show.
- The word's `misses` in the save is not read. Misses come from the events, so a player with no events keeps the host's choice.
- `skill` is the caller's: this module never moves practice to another skill.

## Questions for E01B's cases

These are this job's readings of the brief. Settle any disagreement at I01 against what the player sees.

- Two misses with under 4 tries: the host's choice stays (sparse history comes first).
- Old tries drop out after 30 days. The shipped rules have no such limit; **proposed pilot number, not reviewed**.

## Checks

On 2027-01-01, cloud container, Node 22:

- `npm ci`, `npm run build`: pass. The module is not in the game build.
- `npm run test:unit`: 598 pass, 29 of them new.
- `node tools/efficiency/e01a/run.mjs`: 8 of 8.
- `story.spec.ts` and `old_saves.spec.ts`: 208 of 208 pass on the baseline. Phone tests timed out when four ran at once on this machine, and passed with one or two at once.
- No browser check of its own: there is nothing on screen.
- [Test game on `main`](https://github.com/minhha-online/chinese-learn-game/actions/runs/53112411784) (`e58dce6f`): passed.

Not checked: the Vietnamese of the reasons by a person, the numbers with real players, a real phone.

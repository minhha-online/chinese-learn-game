# U08 · Today's adventure: handoff to X04

Built on its own. The running game does not load it. L3's route and its controls stay as they are; this is another way to show the same route.

![Six states on a 320 px phone](states.png)

## Contract

- `state.ts`: `view(input, lang)` returns `{ kind, title, lines, primary, secondary }`. Pure; the route is only read.
- `view.ts`: `mountBriefing(parent, { lang, onIntent, focus })` returns `update(input)`, `reject()`, `dispose()`.
- `fixtures.ts`: a made-up 12-minute route and its states, also in `tools/upgrades/briefing/`.
- Snapshots of every state in both languages: `tests/unit/upgrades/briefing/__snapshots__/`.

Each intent is `{ intent, id, version }`. `intent` is `start`, `continue`, `skip`, `alternative`, `review` or `stop`. `continue` with `id: null` is the story's own Continue. The caller does what is asked, checks `version` against its current route, and calls `reject()` if it cannot.

## Input, from L3's `Route`

| Input | From | Note |
|---|---|---|
| `items[].id`, `title` | `item.mission`, the mission's title in `src/missions/catalogue.ts` | Never the reason's `word`: it can give an answer away. |
| `items[].reason` | `item.reason.code` (`due`, `weak`, `goal`, `probe`, `variety`) | The story codes `buyer`, `sign`, `delivery` may be given instead by a mission. An unknown code shows nothing. |
| `items[].minutes`, `status` | the same | `null` minutes shows no time. |
| `items[].independent` | the learning records | Only `true` says “on your own”. |
| `budget` | minutes left, as L3 counts them | `null` shows no total. |
| `rewards` | only what was recorded | |
| `version` | rises with each new route | Older inputs are ignored. |
| `blocked` | `account`, `conflict`, `gate`, `answer` | Nothing is shown. |

`moment` is `invite` at a safe pause, `next` after a mission, `recap` at the end of the day. If L3's own view already covers a case, use only the words or skip it.

## Checked

- Unit: every state in both languages, the input unchanged, only permitted intents, offline with a missing activity.
- Browser: 320 px and phone landscape, every button 44 px, keyboard only, double tap, refused intent, old route, reduced motion.

Not checked: the wording by a person, screen reader by ear, zoom, a real phone.

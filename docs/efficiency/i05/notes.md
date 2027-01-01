# I05: pilot and release notes

I05, Claude, 2027-01-01. One row for each connected upgrade. All are **on for every player** since 2027-01-01, by the person's word ("open all"). No pilot with players has been run, so nothing here says that any of them helps anyone learn. [Brief](../../learning-efficiency.md#i05).

## Upgrades

| Upgrade | Turn off for a visit (`?…`) | Switch in code | Evidence | Reviewer | Open risks | Rollback | Decision |
|---|---|---|---|---|---|---|---|
| Mixed practice (E01) | `fit=off` | `i01/settings.json` `on` | [handoff](../i01/handoff.md) | none | Vietnamese name not read by a person | set `false` | on |
| New sentences (E05) | `fresh=off` | `i01/settings.json` `fresh` | [handoff](../i01/handoff.md) | none | 12 draft sentences; only 4 words | set `false` | on |
| Build a character (E02) | `build=off` | `i02/settings.json` `build` | [handoff](../i02/handoff.md) | none | draft explanations; 6 characters | set `false` | on |
| Hán Việt (E03) | `hanviet=off` | `i02/settings.json` `hanviet` | [handoff](../i02/handoff.md) | none | draft readings and comparisons; 12 words | set `false` | on |
| Storybooks (E08) | `read=off` | `i02/settings.json` `read` | [handoff](../i02/handoff.md) | none | two books, draft art and lines | set `false` | on |
| Market talks (E04) | `talk=off` | `i03/settings.json` `talk` | [handoff](../i03/handoff.md) | none | draft dialogue; no recorded voice for new lines | set `false` | on |
| Secrets (E07) | `quest=off` | `i03/settings.json` `quest` | [handoff](../i03/handoff.md) | none | draft clues; a window, not a walk | set `false` | on |
| Rematch (E09) | `rematch=off` | `i03/settings.json` `rematch` | [handoff](../i03/handoff.md) | none | asks with book exercises, not the fight | set `false` | on |
| Chinese only (E06) | `help=off` | `i04/settings.json` `help` | [handoff](../i04/handoff.md) | none | a small button over the scene on lines of talk | set `false` | on |
| Quick travel (E10) | `speed=off` | `i04/settings.json` `speed` | [handoff](../i04/handoff.md) | none | saves time only at rest in the village | set `false` | on |

Switch files are under `src/efficiency/`. Rolling back keeps all progress: none of these adds a save field of its own.

## Combined

[efficiency_i05.spec.ts](../../../tests/integration/efficiency_i05.spec.ts): all ten on at once, on a 360×640 phone.

## A pilot, when there are playtesters

1. Two comparable five-minute sessions, one with the switch off and one on, on different words of the same difficulty. Half the players start with it off.
2. The next day, ask the same words fresh, without help. Measure unique words right at the first unaided try, per minute of the first session. Count what was offered, skipped and missing.
3. Also note total time, waiting, help used, exits and first-try accuracy. Anonymous notes, from people who agreed.
4. Switch it off for everyone on any fault in saving, grading, spoilers, reading ease or going on with the story. Too few players is "not known", not a pass.

## Not measured

- E10's saved time is simulated ([E10B](../e10b/handoff.md): 0, 4.1, 2.2 and 7.15 seconds on four scripted paths), and the game has fewer waits than those scripts. No timing was taken on a device.
- No real phone was used.

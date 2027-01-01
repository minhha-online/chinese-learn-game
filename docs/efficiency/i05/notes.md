# I05: pilot and release notes

I05, Claude, 2027-01-01. One row for each connected upgrade. Every one is **off for players**: the person decides after trying it. No pilot with players has been run, so nothing here says that any of them helps anyone learn. [Brief](../../learning-efficiency.md#i05).

## Upgrades

| Upgrade | Try it (`?…` on the game's address) | Switch in code | Evidence | Reviewer | Open risks | Rollback | Decision |
|---|---|---|---|---|---|---|---|
| Mixed practice (E01) | `fit=on` | `i01/settings.json` `on` | [handoff](../i01/handoff.md) | none | Vietnamese name not read by a person | set `false` | off, waiting for the person |
| New sentences (E05) | `fresh=on` | `i01/settings.json` `fresh` | [handoff](../i01/handoff.md) | none | 12 draft sentences; only 4 words | set `false` | off, waiting |
| Build a character (E02) | `build=on` | `i02/settings.json` `build` | [handoff](../i02/handoff.md) | none | draft explanations; 6 characters | set `false` | off, waiting |
| Hán Việt (E03) | `hanviet=on` | `i02/settings.json` `hanviet` | [handoff](../i02/handoff.md) | none | draft readings and comparisons; 12 words | set `false` | off, waiting |
| Storybooks (E08) | `read=on` | `i02/settings.json` `read` | [handoff](../i02/handoff.md) | none | two books, draft art and lines | set `false` | off, waiting |
| Market talks (E04) | `talk=on` | `i03/settings.json` `talk` | [handoff](../i03/handoff.md) | none | draft dialogue; no recorded voice for new lines | set `false` | off, waiting |
| Secrets (E07) | `quest=on` | `i03/settings.json` `quest` | [handoff](../i03/handoff.md) | none | draft clues; a window, not a walk | set `false` | off, waiting |
| Rematch (E09) | `rematch=on` | `i03/settings.json` `rematch` | [handoff](../i03/handoff.md) | none | asks with book exercises, not the fight | set `false` | off, waiting |
| Chinese only (E06) | `help=on` | `i04/settings.json` `help` | [handoff](../i04/handoff.md) | none | two more buttons crowd a phone panel | set `false` | off, waiting |
| Quick travel (E10) | `speed=on` | `i04/settings.json` `speed` | [handoff](../i04/handoff.md) | none | saves time only at rest in the village | set `false` | off, waiting |

Switch files are under `src/efficiency/`. Rolling back keeps all progress: none of these adds a save field of its own.

## Combined

[efficiency_i05.spec.ts](../../../tests/integration/efficiency_i05.spec.ts): all ten switches on at once, on a 360×640 phone.

## A pilot, when there are playtesters

1. Two comparable five-minute sessions, one with the switch off and one on, on different words of the same difficulty. Half the players start with it off.
2. The next day, ask the same words fresh, without help. Measure unique words right at the first unaided try, per minute of the first session. Count what was offered, skipped and missing.
3. Also note total time, waiting, help used, exits and first-try accuracy. Anonymous notes, from people who agreed.
4. Switch it off for everyone on any fault in saving, grading, spoilers, reading ease or going on with the story. Too few players is "not known", not a pass.

## Not measured

- E10's saved time is simulated ([E10B](../e10b/handoff.md): 0, 4.1, 2.2 and 7.15 seconds on four scripted paths), and the game has fewer waits than those scripts. No timing was taken on a device.
- No real phone was used.

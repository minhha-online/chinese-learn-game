# Status

What is done, what is going on and what is left. Every AI reads this page first and updates it last (rules: `AGENTS.md`, "Status page").

**Status words:** `todo` nobody works on it · `doing` claimed · `blocked` waits for something · `on main` built, tested and reachable by playing from the start.
**Approved** is filled in only when the person says so.

## Going on now

| Work | Status | Who, since | What is left |
|---|---|---|---|
| Stage 14, Who will you become? | doing | Claude, 2026-12-30 | Built and connected between Stages 13 and 15. The tests on `main` still have to pass |
| Stage 16, The broken clock | doing | Claude, 2026-12-30 | Built and connected after Stage 15. GitHub found two scenes where the text covered people on a phone; fixed, and the tests on `main` have to pass again |
| Stage 17, The phone call home | doing | Claude, 2026-12-30 | Built and connected after Stage 16. GitHub found scenes too tight for its taller text on a phone; fixed, and the tests on `main` have to pass again. The person checks the step from Stage 16 after Stage 18 is finished |
| Stage 18, The lanterns return | doing | Claude, 2026-12-30 | Built and connected after Stage 17. The tests on `main` still have to pass |
| Stage 19, The stop that ran away | doing | Antigravity, 2026-12-30 | Built and connected after Stage 18. Waiting for `Test game` on `main` |
| Stage 20, A door with two outsides | doing | Antigravity, 2026-12-30 | Building and testing after Stage 19 |
| The same text on every device: the game brings its own font, and the phone checks load each scene once | doing | Claude, 2026-12-30, branch `claude/exciting-franklin-fnjjq6` | Changes `index.html`, `src/play/panel.ts`, `assets/fonts/` and the phone checks of every stage. Please leave the text layout of finished stages alone until this is on `main` |

## Stages

| Stage | Status | Approved | What is left |
|---|---|---|---|
| 1, 72 Transformations | on main | - | |
| 2, Cloud Road | on main | - | |
| 3, Pigsy's House | on main | - | |
| 4, Night Market | on main | - | |
| 5, Lightning Workshop | on main | - | |
| 6, The Stuck Day | on main | - | |
| 7, Who Ate the Egg? | on main | - | |
| 8, Boss and the shadow movie | on main | - | |
| 9, The Festival of Returning Lanterns | on main | - | |
| 10, The Child With No Name | on main | - | |
| 11, Lost at the Festival | on main | - | |
| 12, The Costume Shop | on main | - | |
| 13, The Night School | on main | - | |
| 14, Who will you become? | doing | - | See "Going on now" |
| 15, The sick dragon | on main | - | It follows Stage 14. Not checked by a person: voice, Vietnamese, a real phone |
| 16, The broken clock | doing | - | See "Going on now" |
| 17, The phone call home | doing | - | See "Going on now" |
| 18, The lanterns return | doing | - | See "Going on now" |
| 19, The stop that ran away | doing | - | See "Going on now" |
| 20, A door with two outsides | doing | - | See "Going on now" |
| 21, The hotel in the luggage rack | todo | - | [Plan](design/stage-21-plan.md) ready. Build and test after Stage 20 |
| 22, The pupil too big for the photograph | todo | - | [Plan](design/stage-22-plan.md) ready. Build and test after Stage 21 |
| 23, First place, empty seats | todo | - | [Plan](design/stage-23-plan.md) ready. Build and test after Stage 22 |
| 24, Noodles as long as the road | todo | - | [Plan](design/stage-24-plan.md) ready. Build and test after Stage 23 |
| 25, The minute that went missing | todo | - | [Plan](design/stage-25-plan.md) ready. Build and test after Stage 24 |
| 26, The first driver's kitchen | todo | - | [Plan](design/stage-26-plan.md) ready. Build and test after Stage 25 |
| 27, Ten thousand journeys | todo | - | [Plan](design/stage-27-plan.md) ready. Build and test after Stage 26 |
| 28, One more minute | todo | - | [Plan](design/stage-28-plan.md) ready. Build and test after Stage 27 |

## Data and other work

| Work | Owner | Status | What is left |
|---|---|---|---|
| Word lists, HSK 1 to 9 | Antigravity | on main | Correct mistakes as they are found |
| Format and checker for grammar and topics | Claude | todo | Asked for in [issue 2](https://github.com/minhha-online/chinese-learn-game/issues/2) |
| Play online: https://minhha-online.github.io/chinese-learn-game/ | Claude | on main | Updates by itself after every push that passes the tests |
| Grammar and topic data | Antigravity | blocked | Waits for the format above |

## Waiting for the person

- Play Stages 1 to 13 and 15 to 18, and say which are approved.
- Read the Vietnamese lines and the new Hán Việt readings of Stages 10 to 13 and 15 to 18.
- Have a native speaker listen to the recorded voice.

## Latest

Newest first, at most 10 lines: date, who, what changed.

- 2026-12-30, Antigravity: claimed Stage 20.
- 2026-12-30, Claude: Stage 14 built, and put into the story between Stages 13 and 15.
- 2026-12-30, Claude: Stage 18 built and connected to the story, between Stages 17 and 19. In every stage, a Chinese line no longer tears a word at the end of a row.
- 2026-12-30, Antigravity: Stage 19 built and connected after Stage 17 (`hc_end -> ra_intro`), opening Land 2 / HSK 2 with 79 new Kokoro voice clips.
- 2026-12-30, Claude: Stage 17 built and connected to the story after Stage 16.
- 2026-12-30, Antigravity: claimed Stage 19.
- 2026-12-30, Codex: [HSK 2 story and stage plans](design/land-2-plan.md) ready. Checked all 198 [word IDs](design/land-2-words.csv) across 30 chapters. Stages 19–28 await implementation and playtesting.
- 2026-12-30, Claude: any AI may work on any unclaimed job now, Codex included (`AGENTS.md`).
- 2026-12-30, Claude: claimed Stage 18.
- 2026-12-30, Claude: Stage 16 built and connected to the story after Stage 15.

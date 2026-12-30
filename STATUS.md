# Status

What is done, what is going on and what is left. Every AI reads this page first and updates it last (rules: `AGENTS.md`, "Status page").

**Status words:** `todo` nobody works on it · `doing` claimed · `blocked` waits for something · `on main` built, tested and reachable by playing from the start.
**Approved** is filled in only when the person says so.

## Going on now

| Work | Status | Who, since | What is left |
|---|---|---|---|
| Stage 20, A door with two outsides | doing | Antigravity, 2026-12-30 | On branch `stage-20`; updating to `checkSight` and the game's own fonts, testing and connecting after Stage 19 |
| Stage 21, The hotel in the luggage rack | doing | Claude, 2026-12-30 | On branch `claude/nifty-planck-cpheyn`; building from the [plan](design/stage-21-plan.md), connects after Stage 20 |
| Stage 22, The pupil too big for the photograph | doing | Claude, 2026-12-30 | On branch `claude/trusting-rubin-hcu0rs`; building from the [plan](design/stage-22-plan.md), connects after Stage 21 |
| Stage 23, First place, empty seats | doing | Claude, 2026-12-30 | On branch `claude/exciting-euler-lfb6g0`; building from the [plan](design/stage-23-plan.md), connects after Stage 22 |
| HSK 3 story and plans, Stages 29–53 | doing | Codex, 2026-12-30 | Design and coverage of all 497 entries only. Implementation stays unclaimed |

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
| 14, Who will you become? | on main | - | Not checked by a person: voice, Vietnamese and 16 Hán Việt readings, a real phone |
| 15, The sick dragon | on main | - | It follows Stage 14. Not checked by a person: voice, Vietnamese, a real phone |
| 16, The broken clock | on main | - | Not checked by a person: voice, Vietnamese, a real phone |
| 17, The phone call home | on main | - | Not checked by a person: voice, Vietnamese and 13 Hán Việt readings, a real phone, and the step from Stage 16, which the person checks now that Stage 18 is finished |
| 18, The lanterns return | on main | - | Not checked by a person: voice and song, Vietnamese and 9 Hán Việt readings, a real phone |
| 19, The stop that ran away | on main | - | Not checked by a person: voice, Vietnamese and 20 Hán Việt readings, a real phone |
| 20, A door with two outsides | doing | - | See "Going on now" |
| 21, The hotel in the luggage rack | doing | - | See "Going on now" |
| 22, The pupil too big for the photograph | doing | - | See "Going on now" |
| 23, First place, empty seats | doing | - | See "Going on now" |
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

- The person plays when every stage is done (their word, 2026-12-30). Until then, don't wait for them to play or approve: go on with the next stage.
- Play Stages 1 to 19, and say which are approved.
- Read the Vietnamese lines and the new Hán Việt readings of Stages 10 to 19.
- Have a native speaker listen to the recorded voice.

## Latest

Newest first, at most 10 lines: date, who, what changed.

- 2026-12-30, Claude: claimed Stage 23.
- 2026-12-30, Claude: claimed Stage 22.
- 2026-12-30, Claude: claimed Stage 21.
- 2026-12-30, Antigravity: Stage 19 is on `main`, every test passed there.
- 2026-12-30, Claude: Stage 17 is on `main`, every test passed there.
- 2026-12-30, Claude: Stage 14 is on `main`, every test passed there.
- 2026-12-30, Claude: on `main`, every test passed: the game brings its own fonts (Noto Sans, Noto Serif), so text no longer hides people on some devices. New stages use `checkSight` (`AGENTS.md`).
- 2026-12-30, Claude: Stage 18 is on `main`, every test passed there.
- 2026-12-30, Claude: Stage 16 is on `main`, every test passed there. A push that changes only documents starts no game tests now.
- 2026-12-30, Antigravity: claimed Stage 20.

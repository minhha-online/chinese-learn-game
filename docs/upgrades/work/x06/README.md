# X06 handoff: what is ready

Claude, 2027-01-01. [Brief](../../release.md#x06). This covers only the upgrades that are in the game. The pilot and the rollout stay with the account release leads.

## Feature by feature

| Feature | In the game | Proven by | Switch | Still missing |
|---|---|---|---|---|
| Chosen word noted (X01) | Yes, book exercises and caught runaway words | [x01 tests](../../../../tests/integration/upgrade_x01.spec.ts) | `CAPTURE` | Gate rounds that are not a choice among words |
| Flowers and awning (X03) | Yes | [x03 tests](../../../../tests/integration/upgrade_x03.spec.ts) | `RESTORE` | — |
| Companion and villager greeting (X03) | Yes, greeting lines are drafts | the same file | `FRIENDS` | A reading of the lines; a real phone |
| Weekly report and mix-ups (X04b) | Yes, in the journal | [x04 tests](../../../../tests/integration/upgrade_x04.spec.ts) | `KEEP_RECENT` | A real phone; minutes played |
| Story line on the suggestion (X04a) | Yes | the same file | `STORY_NOTES` | A person's reading of the wording |
| Explanations (X04c, U12) | No | [U12 tests](../../../../tests/integration/upgrade_guide.spec.ts) | — | A reader of Chinese and Vietnamese |
| Lighter graphics (X05) | Yes, off until pressed | [x05 tests](../../../../tests/integration/upgrade_x05.spec.ts) | `LIGHT_GRAPHICS` | A real phone |
| Install and offline (X05, U11) | No | [U11 tests](../../../../tests/integration/upgrade_offline.spec.ts) | — | The account pilot |
| Extra activities: word pairs, listening and reading (X02) | Yes, drafts | [x02 tests](../../../../tests/integration/upgrade_x02.spec.ts) | `ACTIVITIES`, `MORE_ACTIVITIES` | A reader of Chinese and Vietnamese; a real phone |

## Scenarios of the brief

| Scenario | State |
|---|---|
| Returning guest with an old save | Checked: the report says there is no data, words unchanged ([x06](../../../../tests/integration/upgrade_x06.spec.ts)) |
| Shared phone | Checked for recent answers: another account sees none (x06). No companion or explanation to check |
| Directed mistake 买 / 卖 | Checked: the report (x04), then the errand (x02). The later question is checked by unit test only |
| Late sync | The recent list is part of the save, so the account checks for saves cover it; checked that it reaches a second device (x06) |
| Active stage work | The story checks run with the upgrades on. Off switches are build-time, and no build with them off was played |
| New learner | The story checks; nothing new shows before it is earned |
| Strong listening, stale build, long absence | Not checked: their features are not in the game |
| Performance | Only the lighter graphics were measured, on a cloud machine ([table](../x05/README.md)) |

No learner data was used; every account is made up.

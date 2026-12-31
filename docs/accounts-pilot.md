# Pilot and rollout of accounts and personal paths

Task L4 of [accounts and personal paths](accounts-and-personal-paths.md). **No pilot has been run yet.** The hosted projects exist; accounts are off until the mail sender works ([where it stands](accounts-runbook.md#where-it-stands)). This page says what to turn on, in which order, what to measure and when to stop. Setting up, backups and incidents are in the [runbook](accounts-runbook.md).

## What players see today

| Part | State with no settings |
|---|---|
| Warning when the game cannot save | On for everybody |
| Accounts and sync | Off: no account code is in the build |
| "Today's practice" in the village: goal, minutes, three activities, short check | On for everybody |
| "Suggested for you" card | **Shadow**: the route is chosen and kept in the save, and not shown |

Two repository variables (GitHub → Settings → Secrets and variables → Actions → Variables) change this at the next **Play online**:

- `VITE_ACCOUNTS=on`, with the Supabase settings of the [runbook](accounts-runbook.md). Once players have signed in, do not switch it off.
- `VITE_SUGGESTIONS=on` shows the card to everybody, `off` chooses nothing. It can be switched either way at any time: the story and the activities do not depend on it.

A tester can see the card before it is on by adding `?suggest=on` to the game's address.

## Ready to start?

| Needed | State, 2026-12-31 |
|---|---|
| Hosted projects and database | Ready |
| The suggestion card hidden | Yes: `VITE_SUGGESTIONS` stays unset. A test in `tests/integration/route.spec.ts` covers it |
| The numbers below | Every query of `pilot.sql` answers on staging |
| Mail sender, sign-in settings, repository variables | Waiting for the owner |
| Two real devices, one an iPhone | Waiting for the owner. GitHub Pages holds one site only, so there is no staging page to open on a phone: test on the public page with accounts on, before inviting anybody |
| 5 to 10 players for two weeks | Waiting for the owner |
| A weekly backup from the owner's computer | Waiting for the owner; the free plan makes none |
| A restore into an empty project | Not done: the free plan's two projects are in use |

What to send to a player:

> Cảm ơn bạn đã chơi thử! Mở https://minhha-online.github.io/chinese-learn-game/ và đăng nhập bằng email: game sẽ gửi cho bạn một mã 6 số. Hãy chơi như bình thường trong hai tuần, trên điện thoại hay máy tính đều được. Nhắn cho mình nếu tiến trình bị mất, nếu dòng “đang chờ đồng bộ” không chịu biến mất, hoặc nếu có chỗ nào khó hiểu.

## Order

1. **Staging.** A staging project and made-up players. On two real devices (one of them an iPhone): play, star a word, finish a graded try, go offline, play on, reconnect, sign in on the second device and compare. Only then clear the first browser and compare again. Restore a backup into an empty project.
2. **Accounts pilot.** 5 to 10 invited players for two weeks, suggestions still in shadow. Read the numbers below every few days.
3. **Suggestions.** Compare the kept routes with what the players could in fact play. Then give the pilot the `?suggest=on` address, ask each player why they think an activity was offered, and only after that set `VITE_SUGGESTIONS=on`.

## What to measure

```sh
psql "$DATABASE_URL" -f supabase/pilot.sql   # reads only, prints no address or name
```

| Question | Where |
|---|---|
| Size of a save and of the database, growth per player | `pilot.sql`, "Size"; the project's usage page |
| Conflicts and replaced saves | `pilot.sql`, "Trouble" |
| First-session completion, return within 7 days | `pilot.sql`, "Start" and "Return" |
| Unaided recall after 7 days, by skill | `pilot.sql`, "Recall" |
| Repeated failure, use of activities, skipped suggestions | `pilot.sql`, last three parts |
| Time to sync, errors, age of waiting work | Not collected. Project logs for errors and slow calls; ask pilot players whether the chip ever stayed on "waiting" |
| Restore | The runbook's restore, on staging, before the pilot and after any migration |

Read shares together with their counts. Change the weights in `src/learning/recommend.ts` only after looking at these.

## Measured so far

On a local, disposable database on the build machine. They are not a forecast for the hosted service.

`node tools/accounts/load.mjs 40 10`: 40 players saving at once, 10 saves each, every fourth with all 1992 words of levels 1 to 4.

| Measure | Result |
|---|---|
| Saves accepted | 400 of 400, no errors |
| Save call | median 0.32 s, 95th of 100 1.1 s, slowest 2.4 s; 53 saves a second |
| Loading a save | median 0.2 s, 95th of 100 0.74 s |
| Save sent over the network | 9 KB early, 64 KB at 300 words, 420 KB with every word |
| Save as stored (compressed) | 4 KB at 300 words, 22 KB with every word |
| Database growth | about 0.2 MB a player, with 10 kept copies |

**To watch:** the whole save is sent again a few seconds after play pauses. That is small for most players, but 420 KB at a time for one who has met every word is a lot on mobile data. If the pilot shows late-game players, compress the upload or split the save before a wider release.

## Stop the wider release if

- one player sees anything of another's;
- progress is missing and nobody can say why;
- "Saved to your account" was shown for something that was not;
- one answer is counted twice;
- a stage of the story cannot be reached;
- a restore fails.

Then: `VITE_SUGGESTIONS=off` for trouble with suggestions. For trouble with sync, pause the project: devices keep their progress and queue it. Never ship a build that writes an older save format over a newer one.

## Still open

The mail sender, two real devices, Safari on an iPhone, the Vietnamese of the new screens read by a native speaker, quota alerts, the pilot itself, and the minutes given for each activity (estimates, to be checked against real play).

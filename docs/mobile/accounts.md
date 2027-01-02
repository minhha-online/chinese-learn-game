# M02 · Accounts and recovery

Claude (mobile thread), 2027-01-02. [Roadmap](../mobile-app-and-offline.md#m02). Test accounts on a stand-in server and made-up saves only, in Chromium on a computer. **The [pilot](../accounts-pilot.md) has not run**, and nothing here counts as pilot evidence.

## What the automated checks cover

`tests/integration/accounts.spec.ts` (A3, A4) and `tests/integration/upgrade_recovery.spec.ts` (M02). Run `npm run build:accounts` first.

| Asked for by M02 | Checked |
|---|---|
| Guest progress | A guest is asked nothing and nothing is sent |
| Sign-in and import | The device's adventure is taken only on a yes; an account with its own journey keeps both |
| Switching users on a shared device | Signing out leaves nothing of the account. After an ended sign-in, a second learner sees none of the first's progress (M02) |
| Expired sessions | Progress is kept and a new sign-in asked for, during play and at the next start (M02) |
| Pending uploads | Play without a connection waits and is sent later; signing out asks first; unsent play survives another learner using the device (M02) |
| Recovery | Two devices that went different ways; a server that lost what it had confirmed; a new device that cannot reach the server |
| Second device | Goes on where the first was |
| Start without the server | A signed-in learner goes on at the same step (M02) |
| Account code that does not arrive | Fixed by M02, below |

## Fixed

When the account's code did not load, as on a poor connection, a signed-in learner was shown a guest game with no word about it, which looks like lost progress. Now the game stops and says so, with “Try again” and “Play as a guest” ([picture](../../production/qa/evidence/mobile-m02/account-not-opened-360x740.jpg)). A guest who never signed in sees no change.

## Browser and installed app

The two may keep separate storage, above all on an iPhone. A signed-in learner is covered by the second-device check. A guest's progress does not move by itself; the [Install](install.md) instructions say so.

## Still open

The real-device and pilot checks are on [one list](device-checks.md). Account data and sign-in replies are never in the offline file cache (`src/upgrades/offline/policy.ts`, checked by the U11 tests); a signed-in start from offline packs is M09's to check.

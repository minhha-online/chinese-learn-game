# Accounts runbook

How to run the accounts of [accounts and personal paths](accounts-and-personal-paths.md): set them up, change the database, back it up, restore it and delete an account. The code is ready; **no hosted project exists yet**, so none of the hosted steps below has been carried out.

## What is in the repository

| Part | Where |
|---|---|
| Database: tables, functions, grants | `supabase/migrations/`, one file per change ([how to run it locally](../supabase/README.md)) |
| Sign-in mail | `supabase/templates/code.html` |
| Sign-in, sync, import, screens | `src/auth/`, `src/sync/`, `src/account/`, `src/storage/` |
| Settings of a build | `.env.example`: `VITE_ACCOUNTS`, `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`, `VITE_SUPABASE_GOOGLE` |

Without the first three settings a build carries no account code and progress stays in the browser. Single-file and trial builds never sign in.

## Setting up the hosted project (the owner's steps)

1. **Two projects** at [supabase.com](https://supabase.com): one for staging, one for players. Use made-up people only on staging. Pick the region nearest the players.
2. **Database.** From a clean checkout of the commit being released:
   ```sh
   npx -y supabase@3.6.0 link --project-ref <ref>
   npx -y supabase@3.6.0 db push --dry-run   # read what would run
   npx -y supabase@3.6.0 db push
   ```
   Staging first, then players. **Never `db reset` a hosted project.** Migrations run in file-name order; a file that has run is never edited.
3. **Mail.** Set up your own SMTP sender (Authentication → SMTP). It is not optional: Supabase's built-in sender only reaches the project's own team, at 2 mails an hour ([their page](https://supabase.com/docs/guides/auth/auth-smtp)), and new free projects cannot change its templates, so it would not send the code ([change of 3 June 2026](https://supabase.com/changelog/46599-changes-to-email-template-customisation-on-free-tier)).
4. **Sign-in settings** (Authentication):
   - Site URL `https://minhha-online.github.io/chinese-learn-game/`; redirect allowlist: that address only (on staging, the staging page's address).
   - Email: one-time code, 6 digits, one hour. Paste `supabase/templates/code.html` into both the "Magic link" and "Confirm signup" templates.
   - Anonymous sign-ins off. Keep the default rate limits.
   - Google, if wanted: create an OAuth client in Google Cloud, give Supabase its ID and secret, and give Google the callback address Supabase shows. The secret goes into Supabase only, never into this repository or a `VITE_` variable.
5. **The website.** In GitHub: Settings → Secrets and variables → Actions → **Variables**. Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` (the publishable key, never the secret or service key), `VITE_SUPABASE_GOOGLE=on` if set up, and last of all `VITE_ACCOUNTS=on`. The next **Play online** puts it out.
6. **Before telling players**, on two real devices with a made-up account on staging: play, star a word, go offline, play, reconnect, sign in on the second device and compare; take a guest's adventure into an empty account; delete the account. Then clear the first browser only after the second shows the same progress.

## Watching it

- Weekly: the project's usage page (database size, monthly active users, mail sent), Authentication logs for failed sends, and the database logs for errors.
- A free project is **paused after a week of little use** ([their page](https://supabase.com/docs/guides/platform/free-project-pausing)); resume it in the dashboard. While paused, players keep playing and see "Waiting to sync".

## Backups

The free plan makes **no automatic backups**; Pro keeps 7 days of daily ones ([their page](https://supabase.com/docs/guides/platform/backups)). The save history inside the database does not protect against losing the database.

On the free plan, at least weekly, from a computer only the owner uses:

```sh
npx -y supabase@3.6.0 db dump --linked --data-only -f data-$(date +%F).sql
```

The file holds players' mail addresses and progress. Keep it encrypted, outside the repository, and delete copies older than 30 days: that is also when a deleted account is gone from the backups.

## Restore

`npm run test:db` rehearses this on the local database (`supabase/tests/restore.test.ts`): a saved player comes back byte for byte, and an account deleted after the backup stays deleted. It has **not** been rehearsed on a hosted project.

1. Stop writes: pause the project, or restore into a new one and leave the old one untouched.
2. Save the list of deletions from the database as it was: `psql "$BEFORE" -c "\copy game.deletions to 'deletions.csv' csv"`.
3. Restore (Dashboard → Database → Backups on Pro; else run the migrations on an empty project and load the data dump).
4. Delete those accounts again: from the folder holding the list, `psql "$RESTORED" -v ON_ERROR_STOP=1 -f <repository>/supabase/restore_deletions.sql`.
5. Compare a few known saves, then point `VITE_SUPABASE_URL` and the key at the restored project if it is a new one.

A restored server can be behind what a device had confirmed. The game then asks the player which to keep, and never drops the device's copy by itself.

## Accounts that players end

- **Export:** account window → Download my progress. It holds the save, its history, kept journeys and learning events.
- **Delete:** account window → Delete account. The player enters a fresh code; the database refuses the call unless the sign-in is under ten minutes old. Every row about them goes, and `game.deletions` keeps only the random ID and the time. Another device that still holds a token is refused and offered to remove its copy.
- **Sign out everywhere:** ends every session. A token already issued still works until it expires (one hour). For a stolen device or account, also revoke the user's sessions in the dashboard.
- **A request by mail:** check it comes from the account's address, then delete the user in the dashboard and add the ID to `game.deletions`.

## When something is wrong

- **Sync fails for many players:** pause the project. Devices keep their progress and queue it. Fix, resume.
- **Do not switch `VITE_ACCOUNTS` off once players have signed in.** A guest's save moves into the account when it is imported, so a build without accounts would show those players a new game. Nothing is lost, but they cannot reach it until accounts are on again.
- **Never** ship a client that writes an older save format over a newer one, or that shows an account's progress to a guest.
- Block a wider release on: one player seeing another's progress, progress missing without an explanation, "Saved to your account" when it was not, or a restore that fails.

## Not checked

A hosted project, real mail delivery, the Google provider, two physical devices, Safari on an iPhone, the Vietnamese wording by a native speaker, load, and quota alerts.

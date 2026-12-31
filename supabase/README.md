# Accounts database

The cloud half of [accounts and personal paths](../docs/accounts-and-personal-paths.md). The game plays without any of it: a build with no `VITE_SUPABASE_URL` keeps progress in the browser only.

## Run it on your own computer

Needs Docker. The CLI version is pinned; the same one runs in **Test database**.

```sh
npx -y supabase@3.6.0 start     # an empty database built from migrations/, with sign-in and a mail catcher
npm run test:db                 # two players' own sessions against it
npx -y supabase@3.6.0 stop
```

- Sign-in mail is caught at http://127.0.0.1:54324 and never sent.
- `npx -y supabase@3.6.0 db reset` rebuilds the **local** database from the migrations. **Never run a reset against a hosted project**: it deletes every player's progress.
- To play against it: copy `.env.example` to `.env.local`, put in the URL and publishable key that `start` prints, and run `npm run dev`.

## Layout

| Path | What |
|---|---|
| `migrations/` | The database, one file per change. A file that has run anywhere is never edited; add another. |
| `tests/` | What must hold: who can reach what, one change at a time, nothing changed by a bad request. |
| `templates/code.html` | The sign-in mail. It carries a six-digit code. |
| `config.jsonc` | The local stack's settings. No secret belongs in it. |
| `restore_deletions.sql` | Run after a restore from a backup ([runbook](../docs/accounts-runbook.md#restore)). |
| `pilot.sql` | Numbers to read during a pilot ([pilot](../docs/accounts-pilot.md)). |

The tables are in the schema `game`, which the API does not serve. The only way in is the functions in `public`, and each takes the player from the signed-in session.

## What a hosted project needs

Not done yet: it needs the owner's Supabase account. The steps are in [the runbook](../docs/accounts-runbook.md).

# Play a preview

| Address | What it is |
|---|---|
| [Main preview](https://stolen-words-preview-1515884796.pages.dev/) | The newest game code on `main`, usually 1 to 3 minutes after a push. It may be ahead of the official game. |
| [Official game](https://minhha-online.github.io/chinese-learn-game/) | Only what passed every test. |

Previews are for guests: nobody can sign in there, and the players' database is never reached. A preview keeps its own saves in your browser. It cannot see or change the saves of the official game. Anyone with the address can play.

Which commit is online: [preview-commit.txt](https://stolen-words-preview-1515884796.pages.dev/preview-commit.txt).

## How it works

Cloudflare Pages (project `stolen-words-preview-1515884796`) is connected to GitHub and builds by itself. GitHub holds no Cloudflare token.

| Push | Preview |
|---|---|
| Game code to `main` | Updates the main preview |
| Game code to a branch named `preview/...` | Its own address, linked from the commit's **Cloudflare Pages** check |
| Any other branch | None |
| Only documents (`*.md`, `docs/`, `design/`, `production/`, `tools/handover/`) | None |

To try a work branch online: `git push origin HEAD:preview/my-idea`. Its address is `https://preview-my-idea.stolen-words-preview-1515884796.pages.dev/` (Cloudflare shortens long names). Delete the branch when you are done.

To push code to `main` without a preview, begin the commit message with `[CF-Pages-Skip]`.

The free plan allows 500 builds a month, one at a time, and 20,000 files for each website. Each stage adds about 150 files (63 stages: about 10,600), so the limit is near Stage 125. **Preview game** warns from 18,000. Every check of the limits: [Cloudflare Pages limits](https://developers.cloudflare.com/pages/platform/limits).

## Settings in Cloudflare

Workers & Pages → `stolen-words-preview-1515884796` → Settings:

| Setting | Value |
|---|---|
| Production branch | `main` |
| Preview branches | Custom: include `preview/*` |
| Build command | `npm run build && npm run test:unit && printf '/*\n  X-Robots-Tag: noindex\n' > dist/_headers && printf '%s\n' "$CF_PAGES_COMMIT_SHA" > dist/preview-commit.txt` |
| Build output | `dist` |
| Build watch paths, excluded | `*.md`, `docs/*`, `design/*`, `production/*`, `tools/handover/*`, `.github/workflows/handover.yml` |
| Variables | `NODE_VERSION`, `VITE_ACCOUNTS=off` |

Never add the database settings (`VITE_SUPABASE_...`) here. `tools/build/guest.ts` removes them from a Cloudflare build in any case.

There is no Worker for this game. If one is connected to the repository again, its build fails, because `wrangler deploy` cannot read `vite.config.ts`: use the Pages project.

## Testing

| When | What runs | How long |
|---|---|---|
| While working | `npm run test:unit` | seconds |
| Before a push | `npm run test:changed`: the browser tests of what you changed (`--list` only names them) | minutes |
| Every push of code | **Preview game**: build, unit tests, opening, saving and old saves; on `main` it also plays the online preview | a few minutes |
| A push to `main`, 5 AM to 11 PM in Vietnam | **Test game**, quick: the tests of what changed, and those that failed before | about 5 to 15 minutes |
| 11:03 PM, and a push to `main` from 11 PM to 5 AM | **Test game**, full: every browser test | up to 100 minutes |

`npm run check:preview` plays the online preview from your computer: it starts the game, draws the 3D picture, plays a recorded voice, reloads a save and checks that nobody can sign in.

## Public releases

**Play online** publishes the official game only after a push's **Test game** passes on `main`; by day that is the quick run. A preview never releases anything. A manual run of **Play online** puts the latest passing build online again.

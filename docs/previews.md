# Play a preview

[Play the main preview](https://preview-main.chinese-learn-game-1515884796.pages.dev/). It shows the most recent upload to Cloudflare. Until automatic uploads are enabled, newer commits may be available only as downloadable builds. Saves on this address stay in this browser across updates.

For an automatically uploaded build, open [Preview game](https://github.com/minhha-online/chinese-learn-game/actions/workflows/preview.yml), choose the run for your branch and commit, then click **Play this preview** in the summary. The URL is public to anyone with the link. Each deployment has its own address and local guest saves. Live accounts and cloud sync are off.

A code push to a branch in this repository starts a build, unit tests and the village square browser tests. A newer push cancels the older preview on that branch. Documentation-only changes and fork pull requests do not publish previews. To retry, use **Run workflow** and select the branch.

## Enable automatic uploads from GitHub

1. Copy the account ID from your [Cloudflare dashboard](https://dash.cloudflare.com/). Create a [custom token](https://dash.cloudflare.com/profile/api-tokens) with **Account → Cloudflare Pages → Edit**, restricted to that account.
2. Add **CLOUDFLARE_ACCOUNT_ID** and **CLOUDFLARE_API_TOKEN** under [Actions repository secrets](https://github.com/minhha-online/chinese-learn-game/settings/secrets/actions). Keep the token out of code, logs and chat.
3. Run **Preview game** on main. It uses the existing Direct Upload project `chinese-learn-game-1515884796`. The production branch is reserved as `unused-production`. All uploads go to preview branches. Leave Git integration off for this project.

Without credentials the summary shows a warning. The **game-preview** artifact remains available for two days. Extract the downloaded ZIP and the tar.gz inside it, then serve the resulting folder with `python3 -m http.server 3000 --directory dist` and open http://localhost:3000.

## Public releases

**Test game** still runs the complete browser suite on main and pull requests. **Play online** deploys a successful main push to [the official game](https://minhha-online.github.io/chinese-learn-game/). A manual run of **Play online** redeploys the latest successful main push with current website settings. A preview never authorizes a release.

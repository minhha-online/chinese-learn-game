# M09 · Updates and rollback

Claude (mobile thread), 2027-01-02. [Roadmap](../mobile-app-and-offline.md#m09). Rehearsed on a local test site in Chromium, with the [offline demonstration](../upgrades/work/offline/README.md). **Nothing is on in the published game.**

```
npm run build
npx playwright test upgrade_update
```

## Rehearsed

1. Version A is downloaded. B is published and its download breaks off twice: the pack stays “Incomplete”.
2. With the server gone, A still starts, with the save as it was.
3. The download is finished. Offline, B starts, with the same save.
4. Rollback: `tools/upgrades/offline/site/rollback-sw.js` is published as `sw.js`. This game's caches and worker go, another cache and the save stay, and the game runs from the server again.

## Two faults found and fixed

- **An update could not be downloaded.** Once the worker was in charge, it answered the download of the new page with the old one, which then failed as “a file did not match”. Downloads now ask for an address the worker leaves alone.
- **The old version opened after an update.** With both versions whole, the worker took the older. It now takes the newest.

## Roll back

Publish `rollback-sw.js` as `sw.js` and stop linking the download page. Browsers look for a new `sw.js` on the next visit, at the latest after a day. Saves, accounts and uploads waiting in the browser's database are not touched.

## Not rehearsed

| M09 asks | State |
|---|---|
| Resume on another device, expired sign-in, switching to a guest | Checked for [accounts](accounts.md) without offline packs, not together with them |
| A signed-in player starting from offline packs | Not checked |
| A stale page kept open across an update | Its files stay until no other page is open (unit test). A stale page writing over a newer save is not tried |
| A notice in the game that a safe restart is ready | The download page has “Use the new version”. Nothing in the game |
| Rollback on a published test site, and on a real phone | Not done |

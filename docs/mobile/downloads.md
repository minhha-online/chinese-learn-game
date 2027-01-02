# M05 · Manage downloads

Claude (mobile thread), 2027-01-02. [Roadmap](../mobile-app-and-offline.md#m05). Extends the [U11 download page](../upgrades/work/offline/README.md) and uses the [M04 packs](packs.md). **Nothing is on in the published game.**

```
npm run build
node tools/upgrades/offline/make.mjs
node tools/upgrades/offline/serve.mjs      # open the printed offline.html
npx playwright test upgrade_downloads upgrade_offline
```

![The page with both packs installed](../../production/qa/evidence/mobile-m05/downloads-360.jpg)

## What the page does now

| Asked for by M05 | State |
|---|---|
| Pack names in both languages, stage ranges | A land pack is named “Land 2: stages 9–28” |
| Space needed, installed size, progress, free space | Shown in MB |
| Cancel, retry, resume, removal | From U11 |
| Repair | “Check files” reads every file again; damaged ones are fetched on Resume |
| Updates | Offered when a pack changed. The old version keeps working until the new one is complete |
| Saving data on updates | A file the old version already holds is copied, not downloaded |
| Download everything | One button, with the size first. Nothing downloads by itself |
| Interrupted, corrupt, evicted or over quota | Stays “Incomplete” (unit tests for quota and eviction) |

Removing a pack leaves the others, the save and anything not yet sent: each pack has its own cache and no file is in two.

## Left

- **Inside the game's own screens.** This page is separate, and the published game has no offline worker. Putting it in the game goes with turning offline on, after M02's pilot and M09.
- Telling a player that the next land needs a download, also in the game.
- Land packs are listed in the inventory but not offered until each is played offline.
- Only Chromium. Quota and eviction on a real phone are not tried.

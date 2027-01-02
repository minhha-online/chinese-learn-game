# M01 · Mobile and offline baseline

Claude (mobile thread), 2027-01-02. Measured at `e79f5292` (Stages 1–103 connected; **Test game** passed on `7f2e53c3`, which has the same game). [Roadmap](../mobile-app-and-offline.md).

**Measured on a cloud machine. No phone was used**, so every device row below is unverified.

## Findings, worst first

1. **The offline demo would not work with the published game.** The published build signs in (`VITE_ACCOUNTS=on`) and splits differently from the plain build the demo was made from. `regions.json` names code files one by one, so it misses `life-*.js` (11.6 MB, without which the game does not start), `boot-*`, `config-*`, `ingame-*` and `prefs-*`. The pack list has to be made from the build itself (M04), and tested on the accounts build.
2. **A signed-in player could be shown a guest game offline.** `src/boot.ts` carries on as a guest if the account code fails to load. Caching the account chunks is necessary but not enough: offline start with a signed-in player is untested (M02, M09).
3. **42 recordings are missing:** 20 weather words of Land 4 have no recording of the word (normal and slow), and `hsk4_0773` has none of its example either. The other 19 examples are said by a line's recording. (Corrected by M04; this first said 80.) The game then asks the device's own voice, and is silent if the device has no Chinese voice. This is so online too. Ids: `hsk4_0092 0149 0160 0162 0222 0238 0239 0288 0326 0335 0461 0471 0537 0576 0588 0648 0773 0786 0846 0906`.
4. **The first download is large.** The plain build asks for 24.6 MB before the title (about 9 MB compressed); `main` alone is 18.0 MB. On 2027-01-01 the pack was 19.33 MB, so it grew 5 MB (27%) as Land 4 was connected. Each new land adds to it, because lands 1–4 all load before the world is built (`src/content/land1.ts`) and all stage code is in `main`.
5. **The build is close to this machine's open-file limit.** 19,680 recordings against a limit of 20,000: one of two builds failed with `EMFILE`. GitHub's build passed. Land 5 adds recordings.

## Commands

Node 22.24, Chromium 159.0.8154.112, Linux, 4 cores.

```
npm ci
npm run build
node tools/upgrades/offline/make.mjs                 # sizes and pack list, test-results/offline/
npx playwright test upgrade_offline                  # 5 of 5 passed
node tools/upgrades/mobile/baseline.mjs --cpu 4      # 6 minutes
```

## Sizes (plain build)

| What | Files | MB |
|---|---|---|
| Recordings | 19,680 | 344.9 |
| Land data (lands 1–7) | 7 | 25.8 |
| Code and page | 5 | 18.1 |
| Fonts | 9 | 0.08 |
| Demo pack `shell` | 19 | 24.6 |
| Demo pack `village` (tutorial voices) | 12 | 0.09 |

## By land

Recordings are what the land's words and its stages' lines ask for, each counted in the first land that uses it. Lines shared by the village add 16 files, 0.11 MB. Land data is the file the game loads for that land's words and strokes.

| Land | Connected stages | Words | Land data MB | Recordings | Recordings MB | Missing | Offline |
|---|---|---|---|---|---|---|---|
| 1 | 1–8 | 300 | 1.15 | 1,746 | 17.3 | 0 | Tutorial only, plain build |
| 2 | 9–28 | 198 | 0.76 | 2,784 | 34.4 | 0 | Unverified |
| 3 | 29–53 | 497 | 1.68 | 4,714 | 69.5 | 0 | Unverified |
| 4 | 54–103 | 997 | 2.82 | 11,718 | 227.6 | 42 | Unverified |

Every region also needs the code, fonts and the data of lands 1–4 (all in the first download). Stage 104 and later are not connected. Land 5 to 7 data is built but not loaded.

## Speed (phone-sized screen, CPU slowed 4×, software drawing, median of 3 cold runs)

These compare builds and settings on one machine. They are not what a phone shows.

| Scene | Usable ms | First interaction ms | Walking frame ms | Stalls over 100 ms |
|---|---|---|---|---|
| Title | 2356 | 3342 | 183 | 24 |
| Well | 2507 | 4146 | 200 | 25 |
| Writing | 2483 | 3861 | 100 | 18 |
| Market | 2736 | 4452 | 183 | 28 |
| Stage 31 | 4730 | 6371 | 117 | 27 |

Frames are slower than the 83 ms of 2027-01-01 (U10); a different cloud machine and a larger game, so the cause is not known. Twenty openings of the book leaked no nodes or listeners, and a lost graphics context came back. Audio start, input delay, heat and battery were not measured.

## How the game starts, plays and saves

| Step | Where | Offline note |
|---|---|---|
| Start | `src/boot.ts` loads the account, then `src/main.ts` | Finding 2 |
| Land data | `src/content/land1.ts` awaits lands 1–4; a failure shows "could not be loaded" | All four are needed to start |
| Sound | `src/audio.ts`: one `fetch` per recording when it is said, kept in memory | Not in a pack means device voice or silence |
| Sign-in | `src/account/boot.ts`; the return address carries `code` | The demo never caches it |
| Save, guest | `store()` in `src/play/play.ts` writes `localStorage` at once | Survives offline and restarts |
| Save, signed in | IndexedDB and a queue (`src/storage/`), flushed when the page is hidden, sent when online | Needs M02 and M07 checks |

## Reuse

`src/upgrades/offline/packs.ts`, `policy.ts` and `worker.ts` can be used as they are: size and hash checks, resume, removal, and nothing cached that belongs to an account. To change: how `tools/upgrades/offline/make.mjs` and `regions.json` choose files.

## Ownership and next task

| Task | State | Who decides |
|---|---|---|
| M02 accounts | Waits: needs the account pilot (L4, not run) | Account threads |
| M03 install | Free to stage; shares the build with X05 | X05, claimed by the upgrade thread |
| M04 packs | **Next** | Extends U11 |
| M05 settings | After M04 | |
| M06 speed, M08 layout | Free; phone results need a phone | |
| M07 interruptions | After M02's save rules | |
| M09, M10 | After the above | |

The exploration thread is changing village files (P3–P11). M04 does not touch them.

## Not checked

Any real iPhone or Android phone, installed app mode, Safari and Firefox, the published site offline, a signed-in player offline, audio interruption, heat and battery.

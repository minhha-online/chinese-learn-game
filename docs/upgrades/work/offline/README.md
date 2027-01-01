# U11 · Install and offline regions: handoff to X05

A demonstration beside the game. The build is not changed, and nothing is registered on the real site.

![The pack manager of the demonstration](packs.png)

## Try it

```
npm run build
node tools/upgrades/offline/make.mjs      # packs.json, sw.js, the manager page and a size report in test-results/offline/
node tools/upgrades/offline/serve.mjs     # prints http://127.0.0.1:<port>/chinese-learn-game/offline.html
npx playwright test upgrade_offline       # the transitions below
```

Use a throw-away browser profile for it.

## Size report (2027-01-01)

```
other: 1 files, 0.02 MB
land data: 7 files, 25.72 MB
recordings: 12913 files, 208.75 MB
code and page: 5 files, 12.91 MB
fonts: 9 files, 0.08 MB
pack shell 9ed7cbe9e4c0: 19 files, 19.33 MB
pack village a4653973d5fa: 12 files, 0.09 MB
written into the code, no file of their own: none
```

The game pack is what the game asks for before the first tap: the page, four code files with `main` (12.9 MB), lands 1 to 4 and the fonts. The village pack is the tutorial's six recordings and their slow forms. Nothing else is downloaded without being chosen.

## What there is

- `src/upgrades/offline/packs.ts`: install, status, remove, prune. A pack is available only when every file is in its cache with the right size and SHA-256.
- `policy.ts`: what may be answered from a cache: plain GETs of listed public files, and the game's own page with no options or only `manual`, `seed`, `scene`, `render`. Sign-in returns, `api`, other origins, credentials and unknown options go to the network. `worker.ts`: the service worker, with parts of recordings (206).
- `tools/upgrades/offline/`: `regions.json`, `make.mjs`, `serve.mjs`, `icons.mjs` and the icons (drawn for this), `site/` (manager page and `app.webmanifest`).

Cache names: `clg-u11-<pack>-<version>`, and in local storage `clg-u11-packs` (the pack list, no player data). X05 should pick its own final prefix.

## Transitions

| Case | Result | Checked by |
|---|---|---|
| First visit offline, nothing stored | The browser's own error page. There is no fallback to show. | browser test |
| Both packs, server gone, tabs closed, reopened | The tutorial plays to the end with its voices | browser test |
| A file fails, or Cancel | “Incomplete”, never available; Resume fetches only what is missing | browser and unit tests |
| No space, wrong file, a file taken away by the browser | Not available | unit tests |
| Two versions | The old complete pack stays until the new one is complete and one page is open | unit test only |
| Sign-in return | Goes to the network and is not cached | browser and unit tests |
| Remove, or remove everything | Only this game's caches and worker; the save and other caches stay | browser test |
| Normal build | No manifest link and no worker registration | browser test |

## What X05 has to change

1. Run the pack list step after `vite build` for the folder build only (`make.mjs` exports `packsOf`). Never for `build:single` or `build:trial`. `publicDir` is off, so copy `sw.js`, `app.webmanifest` and the icons into `dist/` in that step.
2. Link the manifest in `index.html` (folder build only) and register the worker only from a player's action.
3. Put the manager inside the settings, in the game's style, with the pack names in both languages.
4. Add a pack for a region only after a cold offline run plays all of it. Lands 5 and later, and every recording outside the village, are in no pack.
5. Decide what a missing recording does offline: today the game's own fallback (the device voice, or silence) applies, and a listening test without its recording is not yet handled here.

## Rollback drill

1. Publish a build whose `sw.js` is: on `install` call `skipWaiting()`; on `activate` delete only caches starting with the game's prefix, then `registration.unregister()`.
2. Browsers fetch `sw.js` again on the next visit (at latest after 24 hours), and then load from the network as before.
3. Saves are in local storage and are not touched.

The drill was not rehearsed against a published site.

## Not covered

- Only Chromium was tried. No phone, no installed app, and the install button appears only where the browser offers it.
- The manager page itself does not open offline.
- The game shows its “favicon.ico” error offline, because the page declares no icon.
- No reminders, push or background sync.
- The 19.3 MB game pack could be much smaller if the build split `main`.

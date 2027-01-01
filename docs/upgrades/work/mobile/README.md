# U10 · Mobile performance and graphics options: handoff to X05

Built on its own. The running game is unchanged and does not load any of it.

## The measuring tool

```
npm run build
node tools/upgrades/mobile/baseline.mjs                      # phone, every scene, 3 cold and 3 warm runs, about 4 min
node tools/upgrades/mobile/baseline.mjs --cpu 4 --query render=cheap --scenarios well,market
node tools/upgrades/mobile/baseline.mjs --device desktop --runs 1
```

It serves `dist/` on a free local port, opens the title, the well, the writing sheet, the Night Market and Stage 31 with made-up saves, walks, then opens and closes the book and loses the graphics context once. It writes JSON and a table to `test-results/mobile/`. It sends nothing.

## What was measured (2027-01-01, before any change)

**A cloud machine with software rendering (SwiftShader), 4 cores, no phone.** The figures compare set-ups on that machine. They are not frame rates a player would see. Full tables: [phone](report-phone.md), [CPU slowed 4×](phone-cpu4.md), [the same with `render=cheap`](phone-cpu4-cheap.md), [dense phone](report-dense.md), [landscape](report-landscape.md), [desktop](report-desktop.md), [raw JSON](report-phone.json).

| Phone, CPU slowed 4×, median of 3 cold runs | Today | `render=cheap` |
|---|---|---|
| Frame while walking, well | 83 ms | 17 ms |
| Frame while walking, market | 83 ms | 17 ms |
| Stalls over 100 ms, market | 3 | 0 |
| First interaction, market | 2.9 s | 2.3 s |

## Bottlenecks, worst first

1. **Drawing the scene.** `render=cheap` (pixel ratio 0.5, no antialiasing, no shadows) makes a frame about five times shorter here. The three were changed together, so their separate shares are not known. Larger canvases are slower still: 133 ms on desktop.
2. **First download.** 19.3 MB as served here, about 7.3 MB compressed. `main` alone is 12.9 MB (4.7 compressed).
3. **A reload asks for 12.9 MB again** in the test's private window. Whether a normal phone browser keeps it was not checked.

No leak showed in 20 openings of the book (172 nodes and 62 listeners before and after), and input still worked after a lost and restored graphics context.

## Presets

`src/upgrades/mobile/presets.ts`: `graphics(quality, device)`, `readQuality`, `change(from, to, drawing)`, `effectsRandom(seed)`. Preview: `tools/upgrades/mobile/preview/`.

![Lite, standard and high](presets.png)

| | Pixel ratio | Antialiasing | Shadows | Decoration |
|---|---|---|---|---|
| Lite | up to 1 | off | off | 35% |
| Standard (today) | up to 1.5 small, 2 large | on | on | all |
| High | up to 2 small, 2.5 large | on | on | all |

Lite is not as low as `render=cheap`: text in the scene must stay readable. It has not been measured in the game.

## What X05 has to change

1. `src/world/scene.ts`: where `renderer` is made, use `graphics(readQuality(stored), { devicePixelRatio, small })` for `antialias`, `setPixelRatio` and `shadowMap.enabled`. Keep `?render=cheap` above it, unchanged, for the tests.
2. Keep the choice on the device under its own key, through the approved settings boundary. No key exists today.
3. Add the three choices to the settings. Apply with `change`: never during a stroke; antialiasing needs a reload at a saved checkpoint.
4. `effects` may only thin particles and far decoration, using `effectsRandom`, never the game's `rng`.
5. Check that all three give the same grades, camera targets, sound and next checkpoint for the same actions, then run this tool again before and after.

## Not measured

- No real Android or iOS device.
- Audio start, input latency and decoded asset memory.
- Moving between scenes in the 20-turn stress loop: only the book was opened.
- Keyboard opening, safe insets, diacritics on a device, touch drag against tap, stroke tracing speed, turning the phone, background and return, muted play, low-memory reload.
- Proposed budgets (33 ms median for Lite on a named phone) cannot be judged without that phone.

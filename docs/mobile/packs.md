# M04 · Offline packs

Claude (mobile thread), 2027-01-02. [Roadmap](../mobile-app-and-offline.md#m04) · [Baseline](baseline.md). Extends [U11](../upgrades/work/offline/README.md). **Nothing is on in the published game.**

## Make the packs

```
npm run build                        # or npm run build:accounts
node tools/upgrades/offline/make.mjs # --dist dist-accounts for the sign-in build
npx playwright test upgrade_offline  # needs both builds
```

The list is made from the build and the repository, so a connected stage or a renamed file needs no edit. `packs.json` holds what a player is offered; `inventory.json` holds every region with its stages, what it needs first and what is not recorded.

## What the packs hold (plain build)

| Pack | Stages | Files | MB | Needs | Not recorded | Offered |
|---|---|---|---|---|---|---|
| `shell`: all code, fonts, land data 1–4 | — | 19 | 24.61 | — | — | Yes |
| `village`: tutorial voices | — | 12 | 0.09 | `shell` | 0 | Yes |
| `land1` | 1–8 | 2,217 | 25.12 | `village` | 0 | No |
| `land2` | 9–28 | 1,835 | 25.14 | `land1` | 0 | No |
| `land3` | 29–53 | 4,494 | 70.22 | `land2` | 0 | No |
| `land4` | 54–103 | 9,040 | 179.25 | `land3` | 42 | No |

A recording is in the first pack that asks for it: the lines of the land's stages, its words, and any stage's sentence made up only of words the player then knows (the fight asks those). The first line of the next land comes with the land before it (`onward` in `regions.json`), so finishing a land needs no new download. 1,216 very short ones are written into the code, so they come with `shell`. A land added to `data/stages/stages.json` needs its stages in `regions.json`; Land 5 is there for Stage 104.

## Checked

- Both builds start with the server gone and play the tutorial with its voices, as a guest.
- Every code file of both builds is in `shell`, and no file is in two packs.
- Each land's recordings are all there: the Land 1 tests and every story chapter of Lands 2 to 4 were played with only that land's packs and the ones before it answering. This is how three gaps were found and fixed. It is not a cold offline run, so no land is offered yet.

```
PACKS=shell,village,land1 npx playwright test tests/integration/boss.spec.ts   # after make.mjs
```

## Left

1. **Play each land offline** before offering it (listening, writing, the last step). Add its id to `verified` in `regions.json` only then.
2. **A missing recording** must offer repair or a safe way out without grading. That is a change in the game.
3. **Say when the next region needs a download** (M05).
4. A signed-in player offline (M02, M09), and any real phone.

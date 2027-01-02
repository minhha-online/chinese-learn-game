# M06 · Speed and battery

Claude (mobile thread), 2027-01-02. [Roadmap](../mobile-app-and-offline.md#m06). **Simulated only**: a phone-sized window on a cloud computer, drawing in software, the processor slowed four times, median of three cold runs. The figures compare set-ups on that machine. They are not what a phone shows, and the 33 ms target is not passed by them.

```
npm run build
node tools/upgrades/mobile/baseline.mjs --cpu 4                       # standard
node tools/upgrades/mobile/baseline.mjs --cpu 4 --query quality=lite  # “Lighter graphics”
```

| Scene | Walking frame ms, standard | Lite | Stalls over 100 ms, standard | Lite | First interaction ms, standard | Lite |
|---|---|---|---|---|---|---|
| Title | 200 | 50 | 24 | 0 | 3,466 | 1,374 |
| Well | 200 | 33 | 26 | 0 | 3,959 | 3,331 |
| Writing | 83 | 33 | 4 | 0 | 3,589 | 3,340 |
| Market | 100 | 33 | 18 | 0 | 4,020 | 3,479 |
| Stage 31 | 117 | 33 | 22 | 0 | 5,864 | 5,255 |

Measured at `322b05bf`.

## Against the first measurement

Startup and first download have not grown by 10% since [M01](baseline.md), earlier the same day: the title was usable at 2,356 ms then and 2,432 ms now, and the first download is 24.6 MB both times (9.1 MB compressed). Twenty openings of the book leaked no nodes or listeners.

## Already in the game

- “Lighter graphics” on the title screen (X05), the player's own choice.
- Nothing is drawn while the game is hidden, and sound is held ([M07](resume.md)).

## Left

- A real phone: both settings, audio start, input delay, heat and battery ([list](device-checks.md)).
- Whether to suggest “Lighter graphics” to a slow phone. These figures point that way; a software renderer cannot settle it.
- The first download is large, and all land data loads before the title. Splitting it is the main thing for larger maps and later lands, and changes how lands load (`src/content/land1.ts`).

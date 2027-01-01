# Baseline: phone, 2ccdcc7c

software (SwiftShader): figures show trends, not a phone. Chromium 159.0.8154.112, 4 cores, CPU slowed 4×, query: none. Median (least–most) of 3 runs.

| Scene | Cache | Usable ms | First interaction ms | Frame ms | Slowest 5% ms | Stalls > 100 ms | Requests | Transfer MB | Decoded MB |
|---|---|---|---|---|---|---|---|---|---|
| well | cold | 1553 (1486–1555) | 2730 (2633–2774) | 83 (83–83) | 100 (100–100) | 1 (0–2) | 20 (20–20) | 19.3 | 19.3 |
| well | warm | 1193 (1187–1221) | 2383 (2303–2460) | 83 (83–83) | 83 (83–100) | 0 (0–1) | 20 (20–20) | 12.9 | 19.3 |
| market | cold | 1699 (1692–1763) | 2932 (2881–2982) | 83 (83–83) | 100 (100–117) | 3 (1–5) | 20 (20–20) | 19.3 | 19.3 |
| market | warm | 1434 (1404–1475) | 2578 (2510–2664) | 83 (83–100) | 100 (100–117) | 2 (2–8) | 20 (20–20) | 12.9 | 19.3 |

Build: 12935 files, 247 MB (audio 209, code 38.6, fonts 0.1). Audio start and input latency: unavailable. Compressed, a first visit of the title is about 7.3 MB.

Largest files asked for at the title: assets/main-DZ0zU2rJ.js 12.9 MB (4.7 compressed), assets/4-Bpw07N4A.js 2.8 MB (1.1 compressed), assets/3-Dhw5u4sW.js 1.7 MB (0.7 compressed), assets/1-CJiV4LQV.js 1.1 MB (0.4 compressed), assets/2-drU9i-Si.js 0.8 MB (0.3 compressed).

Stress: 20 openings of the book, 1200 ms each; DOM nodes 172 → 172, listeners 62 → 62; graphics context: restored; input afterwards: taken.

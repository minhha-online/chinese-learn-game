# Baseline: phone, 2ccdcc7c

software (SwiftShader): figures show trends, not a phone. Chromium 159.0.8154.112, 4 cores, CPU slowed 4×, query: render=cheap. Median (least–most) of 3 runs.

| Scene | Cache | Usable ms | First interaction ms | Frame ms | Slowest 5% ms | Stalls > 100 ms | Requests | Transfer MB | Decoded MB |
|---|---|---|---|---|---|---|---|---|---|
| well | cold | 1543 (1513–1599) | 2174 (2150–2257) | 17 (17–17) | 33 (33–33) | 0 (0–0) | 20 (20–20) | 19.3 | 19.3 |
| well | warm | 1212 (1182–1213) | 1808 (1805–1817) | 17 (17–17) | 17 (17–33) | 0 (0–0) | 20 (20–20) | 12.9 | 19.3 |
| market | cold | 1740 (1736–1773) | 2340 (2316–2344) | 17 (17–17) | 17 (17–17) | 0 (0–0) | 20 (20–20) | 19.3 | 19.3 |
| market | warm | 1390 (1386–1457) | 1967 (1953–2068) | 17 (17–17) | 17 (17–17) | 0 (0–0) | 20 (20–20) | 12.9 | 19.3 |

Build: 12935 files, 247 MB (audio 209, code 38.6, fonts 0.1). Audio start and input latency: unavailable. Compressed, a first visit of the title is about 7.3 MB.

Largest files asked for at the title: assets/main-DZ0zU2rJ.js 12.9 MB (4.7 compressed), assets/4-Bpw07N4A.js 2.8 MB (1.1 compressed), assets/3-Dhw5u4sW.js 1.7 MB (0.7 compressed), assets/1-CJiV4LQV.js 1.1 MB (0.4 compressed), assets/2-drU9i-Si.js 0.8 MB (0.3 compressed).

Stress: 3 openings of the book, 349 ms each; DOM nodes 172 → 172, listeners 62 → 62; graphics context: restored; input afterwards: taken.

# Baseline: phone, df88121f

software (SwiftShader): figures show trends, not a phone. Chromium 159.0.8154.112, 4 cores, CPU slowed 4×, query: quality=lite. Median (least–most) of 3 runs.

| Scene | Cache | Usable ms | First interaction ms | Frame ms | Slowest 5% ms | Stalls > 100 ms | Requests | Transfer MB | Decoded MB |
|---|---|---|---|---|---|---|---|---|---|
| well | cold | 1610 (1607–1680) | 2317 (2283–2399) | 33 (33–33) | 33 (33–33) | 0 (0–0) | 20 (20–20) | 19.3 | 19.3 |
| well | warm | 1223 (1215–1243) | 1878 (1864–1916) | 33 (33–33) | 33 (33–33) | 0 (0–0) | 20 (20–20) | 12.9 | 19.3 |
| market | cold | 1688 (1681–1791) | 2346 (2299–2480) | 17 (17–33) | 33 (33–33) | 0 (0–0) | 20 (20–20) | 19.3 | 19.3 |
| market | warm | 1355 (1318–1363) | 1951 (1899–1983) | 17 (17–17) | 33 (33–33) | 0 (0–0) | 20 (20–20) | 12.9 | 19.3 |

Build: 12935 files, 247 MB (audio 209, code 38.6, fonts 0.1). Audio start and input latency: unavailable. Compressed, a first visit of the title is about 7.3 MB.

Largest files asked for at the title: assets/main-ClZDTLBk.js 12.9 MB (4.7 compressed), assets/4-Bpw07N4A.js 2.8 MB (1.1 compressed), assets/3-Dhw5u4sW.js 1.7 MB (0.7 compressed), assets/1-CJiV4LQV.js 1.1 MB (0.4 compressed), assets/2-drU9i-Si.js 0.8 MB (0.3 compressed).

Stress: 20 openings of the book, 486 ms each; DOM nodes 174 → 174, listeners 63 → 63; graphics context: restored; input afterwards: taken.

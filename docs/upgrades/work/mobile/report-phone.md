# Baseline: phone, 2ccdcc7c

software (SwiftShader): figures show trends, not a phone. Chromium 159.0.8154.112, 4 cores, CPU slowed 1×, query: none. Median (least–most) of 3 runs.

| Scene | Cache | Usable ms | First interaction ms | Frame ms | Slowest 5% ms | Stalls > 100 ms | Requests | Transfer MB | Decoded MB |
|---|---|---|---|---|---|---|---|---|---|
| title | cold | 676 (661–678) | 1628 (1598–1634) | 67 (67–67) | 83 (83–83) | 0 (0–0) | 20 (20–20) | 19.3 | 19.3 |
| title | warm | 533 (523–534) | 1609 (1548–1638) | 67 (67–67) | 83 (83–83) | 0 (0–0) | 20 (20–20) | 12.9 | 19.3 |
| well | cold | 672 (664–676) | 1501 (1499–1612) | 67 (67–67) | 83 (83–83) | 0 (0–0) | 20 (20–20) | 19.3 | 19.3 |
| well | warm | 523 (523–543) | 1348 (1342–1396) | 67 (67–67) | 83 (83–83) | 0 (0–0) | 20 (20–20) | 12.9 | 19.3 |
| writing | cold | 679 (659–684) | 1355 (1342–1421) | 50 (50–50) | 67 (67–67) | 0 (0–0) | 20 (20–20) | 19.3 | 19.3 |
| writing | warm | 522 (515–536) | 1352 (1351–1455) | 67 (67–67) | 83 (83–83) | 0 (0–0) | 20 (20–20) | 12.9 | 19.3 |
| market | cold | 718 (714–720) | 1531 (1518–1580) | 67 (67–67) | 83 (83–83) | 0 (0–0) | 20 (20–20) | 19.3 | 19.3 |
| market | warm | 574 (557–588) | 1358 (1353–1401) | 67 (67–67) | 83 (83–83) | 0 (0–0) | 20 (20–20) | 12.9 | 19.3 |
| later | cold | 1019 (1018–1048) | 1689 (1681–1733) | 67 (67–67) | 83 (83–83) | 0 (0–0) | 21 (21–21) | 19.3 | 19.3 |
| later | warm | 916 (869–921) | 1513 (1457–1562) | 67 (67–67) | 83 (83–83) | 0 (0–0) | 21 (21–21) | 12.9 | 19.3 |

Build: 12935 files, 247 MB (audio 209, code 38.6, fonts 0.1). Audio start and input latency: unavailable. Compressed, a first visit of the title is about 7.3 MB.

Largest files asked for at the title: assets/main-DZ0zU2rJ.js 12.9 MB (4.7 compressed), assets/4-Bpw07N4A.js 2.8 MB (1.1 compressed), assets/3-Dhw5u4sW.js 1.7 MB (0.7 compressed), assets/1-CJiV4LQV.js 1.1 MB (0.4 compressed), assets/2-drU9i-Si.js 0.8 MB (0.3 compressed).

Stress: 20 openings of the book, 994 ms each; DOM nodes 172 → 172, listeners 62 → 62; graphics context: restored; input afterwards: taken.

# Baseline: phone, df88121f

software (SwiftShader): figures show trends, not a phone. Chromium 159.0.8154.112, 4 cores, CPU slowed 4×, query: quality=standard. Median (least–most) of 3 runs.

| Scene | Cache | Usable ms | First interaction ms | Frame ms | Slowest 5% ms | Stalls > 100 ms | Requests | Transfer MB | Decoded MB |
|---|---|---|---|---|---|---|---|---|---|
| well | cold | 1570 (1515–1571) | 2738 (2651–2738) | 83 (83–83) | 100 (100–100) | 0 (0–3) | 20 (20–20) | 19.3 | 19.3 |
| well | warm | 1232 (1186–1255) | 2423 (2318–2438) | 83 (83–83) | 100 (100–100) | 0 (0–2) | 20 (20–20) | 12.9 | 19.3 |
| market | cold | 1776 (1720–1802) | 3027 (2897–3050) | 100 (83–100) | 100 (100–183) | 4 (4–11) | 20 (20–20) | 19.3 | 19.3 |
| market | warm | 1497 (1403–1518) | 2677 (2495–2730) | 83 (83–83) | 100 (100–117) | 5 (3–8) | 20 (20–20) | 12.9 | 19.3 |

Build: 12935 files, 247 MB (audio 209, code 38.6, fonts 0.1). Audio start and input latency: unavailable. Compressed, a first visit of the title is about 7.3 MB.

Largest files asked for at the title: assets/main-ClZDTLBk.js 12.9 MB (4.7 compressed), assets/4-Bpw07N4A.js 2.8 MB (1.1 compressed), assets/3-Dhw5u4sW.js 1.7 MB (0.7 compressed), assets/1-CJiV4LQV.js 1.1 MB (0.4 compressed), assets/2-drU9i-Si.js 0.8 MB (0.3 compressed).

Stress: 20 openings of the book, 1212 ms each; DOM nodes 174 → 174, listeners 63 → 63; graphics context: restored; input afterwards: taken.

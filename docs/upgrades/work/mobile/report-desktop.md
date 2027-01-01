# Baseline: desktop, 2ccdcc7c

software (SwiftShader): figures show trends, not a phone. Chromium 159.0.8154.112, 4 cores, CPU slowed 1×, query: none. Median (least–most) of 1 runs.

| Scene | Cache | Usable ms | First interaction ms | Frame ms | Slowest 5% ms | Stalls > 100 ms | Requests | Transfer MB | Decoded MB |
|---|---|---|---|---|---|---|---|---|---|
| title | cold | 696 (696–696) | 3093 (3093–3093) | 133 (133–133) | 233 (233–233) | 28 (28–28) | 20 (20–20) | 19.3 | 19.3 |
| title | warm | 512 (512–512) | 2975 (2975–2975) | 117 (117–117) | 250 (250–250) | 27 (27–27) | 20 (20–20) | 12.9 | 19.3 |
| market | cold | 710 (710–710) | 1900 (1900–1900) | 133 (133–133) | 267 (267–267) | 28 (28–28) | 20 (20–20) | 19.3 | 19.3 |
| market | warm | 575 (575–575) | 1632 (1632–1632) | 150 (150–150) | 283 (283–283) | 28 (28–28) | 20 (20–20) | 12.9 | 19.3 |

Build: 12935 files, 247 MB (audio 209, code 38.6, fonts 0.1). Audio start and input latency: unavailable. Compressed, a first visit of the title is about 7.3 MB.

Largest files asked for at the title: assets/main-DZ0zU2rJ.js 12.9 MB (4.7 compressed), assets/4-Bpw07N4A.js 2.8 MB (1.1 compressed), assets/3-Dhw5u4sW.js 1.7 MB (0.7 compressed), assets/1-CJiV4LQV.js 1.1 MB (0.4 compressed), assets/2-drU9i-Si.js 0.8 MB (0.3 compressed).

Stress: 3 openings of the book, 2402 ms each; DOM nodes 172 → 172, listeners 62 → 62; graphics context: restored; input afterwards: taken.

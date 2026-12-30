---
paths:
  - "playwright.config.ts"
  - "tests/integration/share.ts"
  - ".github/workflows/test-game.yml"
---

# Lessons: test speed

- Measure how many tests may play at once on GitHub's own machines, not on another computer with the same number of cores: 4 at once passed here, and 25 tests ran out of time there (run 52793158770). The same 131 tests then took 6.4 minutes with 2 at once, 6.0 with 3 and 9 with 4 (run 52802516797).

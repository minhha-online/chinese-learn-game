# chinese-learn-game

A story game for learning Chinese, played in the browser, with help in Vietnamese and English.

- **Play it:** https://minhha-online.github.io/chinese-learn-game/
- **Newest version (preview, guests only):** https://stolen-words-preview-1515884796.pages.dev/ · [How previews and tests work](docs/previews.md)
- **What is done and what is left:** [STATUS.md](STATUS.md)
- **Rules for every AI working here:** [AGENTS.md](AGENTS.md)
- **How to work with the AIs:** [docs/working-with-ais.md](docs/working-with-ais.md)
- [Find a stage’s code, scenery, dialogue and tests](docs/stages.md)
- [Beginner exploration (P3)](docs/word-review-plan.md#p3-beginner-exploration-and-larger-maps) · [Larger maps, activities and progression (P4–P12)](docs/word-review-plan.md#exploration-roadmap)
- [Accounts, reliable saves and personal learning paths — implementation plan](docs/accounts-and-personal-paths.md)
- [Parallel upgrades — 12 independent assignments and 6 integration tasks](docs/parallel-upgrades.md)
- [Learning efficiency — 10 upgrades, 20 independent assignments and 5 integration tasks](docs/learning-efficiency.md)
- [Mobile app, offline packs and performance — M01–M10](docs/mobile-app-and-offline.md) · [Implementation prompt](docs/mobile-app-and-offline.md#implementation-prompt)
- [Stage migration plan and first assignment](docs/stage-migration-plan.md)

To play it from the code: `npm ci`, then `npm run dev`.

To test your change: `npm run test:unit`, then `npm run test:changed` (only the browser tests of what you changed). GitHub runs every test on `main`.

The game's code is open source under the [MIT licence](LICENSE). The word lists, story and recordings are not: see [what the licence covers](LICENSE-NOTES.md).

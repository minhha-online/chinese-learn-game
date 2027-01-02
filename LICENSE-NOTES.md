# What the licence covers

The [MIT licence](LICENSE) covers the game's own code. Everything below keeps its own terms.

| Part | Where | Terms |
|---|---|---|
| Word lists, and grammar and topic lists | `assets/data/chinese/` | Based on the HSK 3.0 lists by cô Trần Mỹ Hạnh (Meidaychinese.com): **non-commercial use only, attribution kept**. Not MIT |
| Story, dialogue and stage text | `data/stages/`, `design/` | No licence given; ask the owner |
| Recordings | `assets/audio/voice/` | Made with Kokoro 82M v1.1-zh (Apache-2.0). They speak the story and the word lists, so the two rows above apply to their text |
| Chinese stroke shapes | `hanzi-writer-data` (npm) | Arphic Public License |
| Fonts | `assets/fonts/` | SIL Open Font License 1.1, texts beside the fonts |
| three.js and other npm packages | `package.json` | Each package's own licence |
| AI workflow files | `.claude/` | Their own licences, in that folder |

Files in `src/`, `tools/` and `tests/` that quote words, strokes or story text are code under MIT; the quoted text keeps the terms above.

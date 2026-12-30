# Rules for every AI in this repo

A game for learning Chinese. Claude and Antigravity work here and meet only through GitHub. Codex is not working on this project for now.

| AI | Job | May change |
|---|---|---|
| Claude | Builds the game and reviews commits on `main` | Everything except the word lists |
| Antigravity | Writes the Chinese data | `assets/data/chinese/` only |

- Commit and push directly to `main`. No pull request or manual merge needed.
- This includes every stage: put stage work on `main`, never leave it on another branch. If your tool starts you on its own branch, push your commits to `main` anyway (`git push origin HEAD:main`). This is the person's standing permission.
- Pull the latest `main` before you start and again before you push. Never force-push.
- Found a problem in a file you don't own? Tell the person. Don't edit it.

`CLAUDE.md`, `.claude/`, `design/`, `docs/` and `production/` hold Claude's own workflow. Other AIs can ignore them.

## One connected story

The person's rule, for every AI:

- The game is one story to play day to day and learn through, not many stories stuck together.
- Always connect every stage to the others in the main game, even a stage that starts a whole new adventure. The end of a stage leads on to the next, and the story says why.
- A player starting from the beginning must be able to reach every stage by playing, on the one normal save. Never leave a stage that opens only by a hidden address.
- From the end of a stage the player can go on, or rest in the village and carry on another day.
- Add each new stage to `tests/integration/story.spec.ts`, which plays the story from one stage to the next.

## Writing data (Antigravity)

- Format: `tools/data/words.schema.json`. Example to copy: `tools/data/words_sample.json`.
- Files: `assets/data/chinese/words_hsk<level>_<part>.json`, such as `words_hsk1_01.json`. At most 50 words each, so a person can review one.
- Never renumber or reuse an `id`: players' saved progress points at it. New words take the next free number.
- One entry per hanzi and pinyin pair. Put several meanings in one text, separated by `; `.
- Example sentences are short and use words from the same HSK level or lower where possible.
- Take words from one published HSK list and name it in the commit message. Don't copy sentences from textbooks or paid dictionaries.
- Not sure of a tone or a translation? List the `id` in the commit message.
- Need another field? Ask the person. Claude changes the format.

Before every push, run this until it prints `OK`:

```
pip install -r tools/data/requirements.txt
python tools/data/check_data.py
```

## Review guidelines (Claude)

Report problems in the word lists to the person. Don't edit them.

The checker in GitHub Actions covers the format. Look for what it can't see.

- **Data:** check every word. Wrong tone or reading (多音字 such as 行, 长, 了), wrong or unnatural Vietnamese or English, unnatural example sentence, wrong HSK level. Give the `id`, the current text and the correction.
- **Code:** bugs a player would hit, lost or corrupted progress, wrong answers marked right or right ones marked wrong, word lists loaded in a way that breaks when a file is added. Skip style remarks.
- A commit that changes files its author doesn't own is a problem to report.

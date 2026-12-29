# Working with three AI apps

Rules for the AIs are in `AGENTS.md`. This page is for you.

## Once

1. Connect each app to the `chinese-learn-game` repo on GitHub.
2. In Antigravity, clone the repo and open that folder, so it picks up `AGENTS.md`.
3. In Codex, turn on code review for the repo if your plan has it. Otherwise paste the review prompt below.

## Each round

Claude and Antigravity can work at the same time, because they own different folders.

1. Give Claude a feature and Antigravity a batch of words.
2. Each one opens a pull request.
3. Codex reviews it. Wait for the **Check data** result too.
4. Paste Codex's findings into the app that owns the work.
5. Check is green and findings are fixed: merge. Then start the next round from `main`.

Merge often. Small pull requests are easier to review and rarely conflict.

## Prompts to paste

**Antigravity**

> Read AGENTS.md. You are the data writer. From the latest main, create branch data/hsk1-01 and write the first 50 HSK 1 words to assets/data/chinese/words_hsk1_01.json. Run the checker until it prints OK, then push and open a pull request.

**Codex**

> Read AGENTS.md. You are the reviewer. Review pull request #NUMBER using the review guidelines. Don't change any files.

**Claude**

> Read AGENTS.md. You are the game builder. From the latest main, build: FEATURE. Open a pull request when it works.

**Passing findings back**

> The reviewer found these problems in your pull request #NUMBER. Check each one, fix the real ones, and tell me which you disagree with and why: PASTE

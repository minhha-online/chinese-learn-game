# Working with your AIs

This page is for you. The rules for the AIs are in `AGENTS.md`, and what is going on now is in [`STATUS.md`](../STATUS.md).

## Once

1. Connect each AI to the `chinese-learn-game` repo on GitHub.
2. In Antigravity, clone the repo and open that folder, so it picks up `AGENTS.md`.

## Each round

Claude and Antigravity can work at the same time, because they own different files. Two Claude sessions can too, on different rows of `STATUS.md`.

1. Open `STATUS.md` and pick what comes next.
2. Give the job to an AI with a prompt below. It claims the row, builds, tests and pushes to `main`.
3. Look at `STATUS.md` again. Play what is waiting for you, then tell an AI "I approve Stage N" or what to change.

## Prompts to paste

**What is going on?**

> Read AGENTS.md and STATUS.md from the latest main. Compare them with the latest commits, the open branches and the open issues. Correct STATUS.md where it is wrong, then tell me what is done, what is in progress and what is left.

**Claude, the next stage**

> Read AGENTS.md and STATUS.md. Claim Stage N, build it, test it and push it to main. Then update STATUS.md.

**Antigravity, data**

> Read AGENTS.md and STATUS.md. You are the data writer. Claim the row DATA JOB, do it, run the checker until it prints OK, and push to main. Then update STATUS.md.

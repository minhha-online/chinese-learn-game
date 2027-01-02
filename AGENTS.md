# Rules for every AI in this repo

A game for learning Chinese. Any AI may work here (Claude, Codex, Antigravity or another), and they meet only through GitHub.

No job belongs to one AI. Take any unclaimed work in `STATUS.md`, and write your own name on the claim. The claim decides what you may change:

| Job | May change |
|---|---|
| Game: build, fix, review | Everything except `assets/data/chinese/` |
| Chinese data | `assets/data/chinese/` and `STATUS.md` only |

- Commit and push directly to `main`. No pull request or manual merge needed.
- A new stage is the one exception while it is being built: keep it on its own branch until it is ready to connect ("Many stages at the same time" below). Then push it to `main`; never leave a finished stage on a branch.
- If your tool starts you on its own branch, push all other work to `main` anyway (`git push origin HEAD:main`). This is the person's standing permission.
- **Before every push of game code** (`src/`, `data/`, `tests/`, the build): `npm run build` and `npm run test:unit` pass, and so do the browser tests of what you changed (after that same `npm run build`, `npx playwright test <file>`; the checks play `dist/` and refuse an old one). On your own computer, that means your own stage's test file and `tests/integration/story.spec.ts`, which checks the way from one stage to the next (`npm run test:changed` picks and runs them). Then watch **Test game** on `main`; if it fails, fixing it comes before anything new. A push that changes only documents starts no **Test game**. Never skip a test.
- **Quick tests by day, full tests by night** (the person's rule for every AI, 2027-01-02; `tools/preview/plan.mjs` picks by the clock in Vietnam):
  - **7 AM to 11 PM: quick only.** **Test game** plays the tests of what changed since its last passing run, and those that failed since then. Don't start a run of every test in these hours, on GitHub or on your own computer, unless the person asks. A run started by hand is quick too, unless you choose `all`.
  - **11 PM to 7 AM: full.** Every test is played at 11:03 PM, and on every push until 5 AM. After 5 AM a push is quick, because a full run takes up to 100 minutes and would hold up the day.
  - **The full run failed?** Fix it before 7 AM; it comes before anything new. Start the repair after 1 AM, and if the full run is still going, wait for it. Check `STATUS.md` first, so that two AIs don't repair the same failure. Until it is fixed, every quick run plays the failed tests again, and the online game stays as it was.
  - A quick pass puts the game online. So a fault in a part that the change did not seem to touch can be online until the night's run finds it: play more than `test:changed` picks when your change reaches further.
- The person's standing approval to commit, for every AI (2026-12-30): "I always approve you can do, don't need to wait for my approve", and then: "I mean approved here is commit". Commit without waiting for them to approve it. The testing rule above still applies.
- Pull the latest `main` before you start and again before you push. Never force-push.
- Found a problem in files outside the job you claimed? Tell the person, or claim that job too. Never edit what another AI has claimed.

`CLAUDE.md`, `.claude/`, `design/`, `docs/` and `production/` hold Claude Code's workflow. Other AIs can ignore its tooling, but read the plan and design notes for the work they claim.

## Find what to read

[docs/stages.md](docs/stages.md) lists the files of every stage by number. Read `STATUS.md`, claim, then open only what the change needs:

| Change | Read |
|---|---|
| A puzzle or an answer | The stage's row, its logic and its browser test |
| Something said | Also its dialogue file; find the line's key in the logic. The key names the voice clip too |
| A prop or the scenery | Also its world file |
| The way from one stage to the next, or a save | `tests/integration/story.spec.ts`, `tests/integration/old_saves.spec.ts` and `src/stages/picnic.ts` |
| A new stage | Its plan in `design/`, and the newest stage as an example |

New scenery goes in its own world file and is installed with `addScene` (`src/world/scenes.ts`, props named `s<stage>_…`), so `src/world/picnic.ts` stays unchanged.

Leave `prototypes/`, `research/`, `production/`, `studio-tests/`, `docs/engine-reference/` and `.claude/` out, unless the work is about them.

## One connected story

The person's rule, for every AI:

- The game is one story to play day to day and learn through, not many stories stuck together.
- Always connect every stage to the others in the main game, even a stage that starts a whole new adventure. The end of a stage leads on to the next, and the story says why.
- A player starting from the beginning must be able to reach every stage by playing, on the one normal save. Never leave a stage that opens only by a hidden address.
- From the end of a stage the player can go on, or rest in the village and carry on another day.
- Stages can be built side by side, but link them into the story in order (next section).
- Add each new stage to `tests/integration/story.spec.ts`, which plays the story from one stage to the next.
- Who has to be seen in each scene goes into `checkSight([...])` (`tests/integration/meadow.ts`): it opens each scene once, for everybody in it, on a desktop and a phone. Don't write a copy of it for one stage.
- The game brings its own fonts (`src/fonts.ts`), so text is as tall here as on GitHub and on a player's phone. Text painted on a sign uses its `FONT`. Never set room aside for another machine's font.

## Many stages at the same time

Build side by side, connect in order. The issue [Handover board](https://github.com/minhha-online/chinese-learn-game/issues/3) shows whose turn it is, which names clash and which stage is free. `node tools/handover/handover.mjs` says the same, fresh from GitHub, in any account.

1. **Claim** the stage: make your branch, then `node tools/handover/handover.mjs claim next <your name>` (or a stage's number for `next`). It changes `STATUS.md` on `main` for you, and two chats cannot get the same stage.
2. **Build and test** on that branch, and push the branch so the work is not lost. Change files that other stages share (such as `src/main.ts`, `data/stages/stages.json`, `src/play/cards.ts`) as little as possible.
3. **Wait your turn:** write "Waiting its turn" in your row, and connect only when `node tools/handover/handover.mjs turn <stage>` says yes: the stage before yours is on `main` and the newest finished **Test game** there passes. `wait <stage>` asks again by itself until it is your turn. Up to five stages that wait in a row may connect together (step 4). If it names a clash, the later stage renames. While you wait, change nothing on `main` for this stage except its `STATUS.md` row.
4. **Connect:** run `node tools/handover/handover.mjs connect <stage> <your name>` first. It marks the row on `main`, so that nobody else connects the same stage; if it refuses, stop. With `--batch 5` it also marks the stages waiting right after yours, five in all at most (the person's choice, 2026-12-31): merge and link them one by one, in order, each in its own commit, run the tests of every one of them and the story test once on the whole batch, and push once. If **Test game** fails, find the stage at fault and fix it before the next batch. A scheduled Claude session of the person's connects a stage whose turn has come and whose branch has been quiet for an hour. Then pull `main` into your branch, link your stage after the last one, run `npm run index:stages` (it adds your stage to `docs/stages.md`; read the record it writes) and `npm run check:stages`, run the tests listed above and the story test, then push to `main`.
5. **Stay** until **Test game** passes with your stages in it. If it fails, fix it; the next stage waits.

On one computer, give each AI its own copy of the project folder, so they don't overwrite each other's work.

## Status page (every AI)

`STATUS.md` says what is done, what is going on and what is left. The person reads it instead of asking.

1. **Start:** pull `main`, read `STATUS.md`. Take only work that nobody has claimed.
2. **Claim:** a stage with the command in "Many stages at the same time". For other work, set the row to `doing` with your name and the date, and push that to `main` before you build. If the push is refused, pull and check that the row is still free.
3. **Finish:** push the work, then update the row, what is left, and one line under "Latest". Remove rows that are finished from "Going on now".
4. **`on main` means proven:** the tests pass on `main` and a player reaches it by playing from the start. Write what you did not check.
5. **Approved** is the person's word only. Never fill it in for them.
6. **Old claims:** a claim with no new commit for a day, on `main` or on its branch, may be dead, unless its row says it is waiting its turn. Ask the person before you take it.
7. **Requests to another AI:** open a GitHub issue and link it in the row.

A push that changes a stage (`src/stages/`, `data/stages/`) without `STATUS.md` fails the check **Check status**.

## Writing data

- Format: `tools/data/words.schema.json`. Example to copy: `tools/data/words_sample.json`.
- Files: `assets/data/chinese/words_hsk<level>_<part>.json`, such as `words_hsk1_01.json`. At most 50 words each, so a person can review one.
- Never renumber or reuse an `id`: players' saved progress points at it. New words take the next free number.
- One entry per hanzi and pinyin pair. Put several meanings in one text, separated by `; `.
- Example sentences are short and use words from the same HSK level or lower where possible.
- Take words from one published HSK list and name it in the commit message. Don't copy sentences from textbooks or paid dictionaries.
- Not sure of a tone or a translation? List the `id` in the commit message.
- Need another field? Ask the person. Claude changes the format.

Grammar points and communicative topics ([issue 2](https://github.com/minhha-online/chinese-learn-game/issues/2)) have their own files, with the same rules on ids and review:

- Grammar: `assets/data/chinese/grammar_hsk<level>_<part>.json`. Format: `tools/data/grammar.schema.json`; example: `tools/data/grammar_sample.json`. Ids `hsk<level>_g<4 digits>`.
- Topics: `assets/data/chinese/topics_hsk<level>_<part>.json`. Format: `tools/data/topics.schema.json`; example: `tools/data/topics_sample.json`. Ids `hsk<level>_t<4 digits>`.
- Level 7 stands for HSK 7 to 9. At most 50 entries in a file. Name the source list and its licence in the commit message, and write your own example sentences if that licence does not clearly cover copying them.

Before every push, run this until it prints `OK`:

```
pip install -r tools/data/requirements.txt
python tools/data/check_data.py
```

## Review guidelines

When reviewing, report problems in the word lists to the person. Edit them only under a data claim.

The checker in GitHub Actions covers the format. Look for what it can't see.

- **Data:** check every word. Wrong tone or reading (多音字 such as 行, 长, 了), wrong or unnatural Vietnamese or English, unnatural example sentence, wrong HSK level. Give the `id`, the current text and the correction.
- **Code:** bugs a player would hit, lost or corrupted progress, wrong answers marked right or right ones marked wrong, word lists loaded in a way that breaks when a file is added. Skip style remarks.
- A commit that changes files outside its author's claimed job is a problem to report.

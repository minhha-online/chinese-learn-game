# U12 · Explanations from a companion: handoff to X04

Built on its own. The running game does not load it. It works with no network, model or account.

![An explanation on a 320 px phone](phone.png)

## What there is

`src/upgrades/guide/`: `content.ts` (13 explanations: meaning, look-alike characters, tones, sentence roles), `select.ts` (`explain`), `view.ts` (`showGuide`), `rank.ts` (a stub, see below). Preview: `tools/upgrades/guide/`. Review list with every text: [review.md](review.md).

## When each may appear

| Request | Shown |
|---|---|
| Drawing a stroke, or a timed answer | nothing |
| `want: 'nudge'` before the answer | the nudge: no character, pinyin, translation or example of the pair |
| `want: 'contrast'`, graded question, before it is resolved, help not recorded | `ask_help`: says the question will count as helped, shows no answer |
| the same with `assisted: true`, or after it is resolved, or while exploring | the contrast, short or long |
| an example | only when every word of it is met (`words`) and its ID is permitted |
| replay | only when not muted and `hasClip(zh)` |
| an unknown concept | a line of encouragement |

## What X04 has to do

1. Map a mistake to a concept key (U01's pairs `buy-sell` → `mai`, `drink-thirsty` → `he_ke`, `at-again` → `zai`, `person-enter` → `ren_ru`, `please-clear` → `qing`).
2. Call `explain` with the game's own state. Apply the same rule as the book (`src/book/book.ts`) for what is at stake.
3. `askHelp`: record the attempt as helped **first**, then ask again with `assisted: true`.
4. Pause and resume the activity itself. The panel changes no score and asks no question.
5. Put the Chinese through the game's drawn characters, and keep the panel in the companion's bubble (U07).

## A later ranking service (design note only)

`rank.ts` is where a server-side service could choose the order of a few approved concepts. It would receive concept keys only: no text, words, name or history. It answers with one of them or is ignored; after 800 ms the local choice is used. It cannot change progress, accept answers, act, or write explanations. No such service exists, and nothing here calls a network. Adding one needs Trang's yes (cost and privacy).

## Checked

- Unit: no nudge holds its answer; examples spelled from the word lists; help before the contrast; drawing and timed quiet; unknown concept, unmet words, muted, no recording, both languages; the ranking stub with a wrong, failing and slow provider.
- Browser: every nudge on a 320 px phone in both languages, as seen and as read aloud; help, expand, replay, try again, Escape.

Not checked: the language by a person, a screen reader by ear, the real scenes.

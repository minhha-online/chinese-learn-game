# Land 1 Plan: one session, one part

Spec: `design/land-1-spec.md`. Status: draft, waiting for the user's OK.

To start a part, open a new session and write: **"Do Session N from design/land-1-plan.md"**.

## Every stage session, in this order
1. Read the spec, this plan and the notes at the bottom. Pull the latest `main`.
2. **Check the words.** Read every entry of this session's HSK 1 file, plus the stage's own words. Give the user a list: id, current text, correction. Do not edit the data.
3. **Show a one-page stage plan:** scenes, which test comes where, and what each wrong answer does. Wait for the user's OK.
4. **Build it,** with tests and the recorded voice for its words.
5. **Check it:** play it through at computer and phone size, hear the voice, look at pictures of every scene.
6. **Hand over** a private page to play, and say what was not checked.
7. **The user plays,** then returns another day for the Morning Gate.
8. Fix what they ask for. Add the result to the notes below. The next session starts only after their OK.

A stage is done when:
- it can be finished from start to end without the keyboard,
- its new words each appear in at least 3 kinds of test, one of them from memory,
- the same kind of test never comes twice in a row,
- taking the Chinese out would break every puzzle,
- the user has played it and said OK.

## The sessions

| Session | Part | Also check | What the user reviews |
|---|---|---|---|
| **0** | Foundations | - | Is the Dry Well still as good, now with the real words? |
| **1** | Stage 1: 72 Transformations | `words_hsk1_01` | Do you see the picture in each character? |
| **2** | Stage 2: Cloud Road | `words_hsk1_02` | Can you hear the tones apart? |
| **3** | Stage 3: Pigsy's House | `words_hsk1_03` | Do the parts help you remember? |
| **4** | Stage 4: Night Market | `words_hsk1_04` | Is the rush exciting or stressful? |
| **5** | Stage 5: Lightning Workshop | `words_hsk1_05` | Did you guess a new word by yourself? |
| **6** | Stage 6: The Stuck Day | `words_hsk1_06` | Is the puzzle clear without explanations? |
| **7** | Stage 7: Who Ate the Egg? | All of the stage's sentences | Could you build your own questions? |
| **8** | Boss and the shadow movie | Weakest words so far | How much of the movie did you understand? |
| **9** | Look back at Land 1 | Morning Gate results | What should HSK 2 keep, change or drop? |

### Session 0: Foundations
Builds no new stage. It makes the later ones quick to build.
1. Bring the branch `claude/modest-newton-l6184y` (both games) onto `main`.
2. Grow the 3D game into the real project folders, following the `/prototype` skill's grow step. The prototypes stay as they are.
3. Load the word lists from `assets/data/chinese/`, so that a new file is picked up by itself. Load one land at a time, to stay light on phones.
4. Save progress by word id: met, heard, read, used, remembered on a later day.
5. Build the shared parts: walking, camera, talking, handwriting, voice, the 14-test system with 5 kinds to begin with (T5, T8, T9, T12, T13), escaped words, and the Morning Gate.
6. Test the voice service: can it make about 40 clips for one stage, in one steady voice? If not, bring the user the choices.
7. Turn the Dry Well into the village square, where the doors to the stages are. Its fire quiz goes, because 火 is an HSK 4 word.

### New kinds of test, built when first needed
| Session | New kinds |
|---|---|
| 0 | T5, T8, T9, T12, T13 |
| 1 | T1, T4 |
| 2 | T2, T7, T10 |
| 3 | T3, T11, T14 |
| 4 | T6 |
| 5 to 8 | None: more energy goes into the story and puzzles |

## Risks
| Risk | What we do |
|---|---|
| The free voice service limits or changes its voice | Tested in Session 0: it does both. The clips are now made by our own script with an open voice, no limit and no cost |
| Fun, but nothing stays in memory | The Morning Gate shows it. Under 5 of 10, we redesign before going on |
| Stages 6 and 7 are too hard for a beginner | They come last, in two chapters, with help that returns after 2 misses |
| Slow on a phone | The user tries a real phone in Session 1 |

## After Land 1
HSK 2 to 6 get their own spec, one land at a time, using what Session 9 taught us.
HSK 7 to 9 waits: its word files are about a third done.

## Notes from each session
(Newest first. Results of the Morning Gate and the user's own words go here.)

### Session 0 (2026-12-29): built, waiting for the user to play
**What there is now**
- The game lives in `src/`, `data/`, `assets/` and `tests/`. The prototypes are untouched.
- The Dry Well is the village square: seven stage doors, all still closed. The fire quiz is gone. 门 and 山 went too, as they are not in HSK 1.
- Words come from `assets/data/chinese/`. A new `words_hsk1_07.json` was tried on a copy and got in without any list to change. Each land is its own download.
- Test kinds T5, T8, T9, T12, T13, escaped words and the Morning Gate all work and are played by automatic checks.

**The voice service (item 6)**
- The free service (Fish Audio through OpenRouter) made 45 of 45 clips in one go, but allows only 50 requests a day, and without a named voice the speaker changes each time. The one steady named voice was low and creaky, with tones hard to hear.
- So the clips now come from Kokoro, a free open voice, run by `tools/voice/make_voice.py`: 45 of 45 clips, one speaker. A pitch check found the written tone in all 28 single words. No native speaker has listened yet.
- Decided by the user (2026-12-29): keep this voice for Land 1.

**For the next sessions**
- Help fades word by word, with each word's own run of right answers, not once for the whole game.
- Stages 1 and 2 may meet words the square has already taught: 我, 想, 喝, 水, 包子, 茶.
- `data/han_viet.json` holds the Hán Việt readings shown on the cards. They were written by Claude and the user has not gone through them all. Decided by the user (2026-12-29): 包子 keeps "bao tử", though it also means "stomach" in Vietnamese.

**Not checked:** a real phone, the voice by a native ear, the Vietnamese wording by the user.

**Morning Gate result and the user's words:** to come.

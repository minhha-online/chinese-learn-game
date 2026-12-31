# Learning and language quality

[Dispatch, ownership and examples](../parallel-upgrades.md) · [Verification](release.md#verification) · [Previous plan](../accounts-and-personal-paths.md)

Each task can begin alone. The section heading gives the claim ID. The directory name in bold selects all exclusive paths from the dispatch table. The deliverable includes a runnable example, focused tests and a handoff. No U task writes a save, changes a live question or modifies the canonical word lists.

## U01

### Mistake patterns and targeted practice · **mistakes**

**Player outcome.** A learner who mixes up buying and selling gets to use both words in a different shop. A single tap, typo or ambiguous answer never labels the learner.

Read [existing confusions](../../data/confusions.json), [option generation](../../src/game/drills.ts), [book answer handling](../../src/book/drills.ts), [order mistakes](../../src/game/order.ts) and [progress](../../src/game/progress.ts). The confusion list contains candidate groups. Membership alone is no evidence of an individual error. Current book choices know an index and correctness locally. Historical totals do not identify the selected option.

**Build**

1. Define a pure function such as `summarizeConfusions(evidence, content, today)`. Return ordered records with expected ID, selected ID, modality, eligible opportunity count, distinct first misses, most recent day, later unaided outcomes, review state and short explanation key. Direction matters. Include the reading when one character has several pronunciations.
2. Validate that the option was actually offered and mapped to a stable content ID. Use one observation per question, evaluated target and skill. Exclude guesses without a scored prompt, hint-revealed answers, timeouts, ambiguous options, retries and duplicate deliveries. A missed sentence can implicate one slot only. Preserve existing blame rules. A missing choice ID yields generic practice at most.
3. Start with a conservative proposal for evaluation. Two independent first-try substitutions in the last eight eligible prompts over 30 learning days produce a candidate. Track eligible prompts even on correct responses. After two later unaided successes on different days with a changed context, retire the suggestion. A new pair of misses can reactivate it. Make thresholds function arguments. L3 owns any scheduling decision.
4. Prepare five reviewed-example briefs: 买/卖 (roles), 喝/渴 (action and condition), 在/再 (location or repetition), 人/入 (shape) and 请/清 (meaning in context). For each supply a neutral prompt, two plausible outcomes, an explanation in Vietnamese and English, a second situation and a safe skip path. Treat them as drafts pending U04 review. Retain only the demonstrated contrast. Do not infer a cognitive diagnosis.
5. Prototype the shop activity with a reversible role. In one scene the player needs apples. In the next they run the stall. Ask the learner to finish 我要买苹果 or 我要卖苹果 with the role clear. After a wrong turn, show the consequence and contrast, then let them retry. The transfer check changes the object and setting and withholds the earlier answer. Keep every word within the introduced set or supply a teaching step.
6. Add synthetic examples for a valid tone contrast and a word-order reversal. Only report a tone if the prompt explicitly tests it. Use actual option IDs for tone variants. Never infer a sound mismatch from a muted prompt. Route grammar-specific details to U03 through the later integration contract.

**Acceptance**

- The An fixture gives two directed misses, no reverse edge and one candidate. A retry, duplicate event, delayed batch or shuffled presentation order produces the same result with the same original event ordering.
- One miss each way fails the threshold. Two clicks in one question fail it too. A later correct answer with a hint cannot retire a suggestion. Two qualifying later days do.
- No raw typed answers, handwriting, recorded audio or learner identity in output. A large input is grouped in one pass plus bounded per-pair ordering. Show deterministic output for a synthetic 10,000-event input.
- Hand off the smallest missing event fields to X01 and content proposals to X02. Do not instrument the game in this task.

## U02

### Independent recall beyond handwriting · **recall**

**Why.** [learned and retained](../../src/game/progress.ts) depend on memory evidence. All three [kinds marked memory](../../src/game/kinds.ts) at the baseline, T8, T12 and T13, are writing exercises. Reading, listening and practical use deserve visible credit. Existing earned labels remain intact.

**Build three separate prototypes** using a minimal test view or headless interaction model. Each accepts content, capabilities and seed, and returns a semantic outcome for the future L1 owner. Keep the existing T1–T14 identifiers unchanged.

| Exercise | Prompt and response | Grading boundary |
|---|---|---|
| Listening recall | Play a reviewed request without subtitles. Learner supplies the target meaning before any options appear. | Check against a finite reviewed set of equivalent VI/EN answers in memory. An uncertain synonym becomes ungraded with a way to reveal. A visible choice version is recognition. |
| Reading recall | Show Chinese without pinyin or translation. Ask for meaning before reveal. | Same bounded acceptance rules. A self-check is practice. Ask narrowly enough to disambiguate readings. |
| Contextual usage | Give a clear situation and ask for a missing word or short utterance without a word bank. | Match an authored set of acceptable completions. Alternatives with a word bank are guided application. Keep usage as a separate evidence dimension until the upstream model supports it. |

1. Model prompt, pending input, submission, help, explanation, retry, dismissal and completion. Preserve correct/incorrect, independent/assisted, recognition/recall, and scored/ungraded as separate attributes. Record the actual modality. The [muted fallback](../../src/play/listen.ts) cannot award listening credit.
2. Normalize whitespace, approved punctuation and Unicode consistently. Preserve Chinese distinctions and Vietnamese diacritics where meaningful. Avoid grading while the input method is composing. Never send free text into storage, logs or events. Use an optional deterministic action response only when the demonstrated skill is accurately described.
3. Include positive, incorrect, ambiguous and equivalent examples, language variants, unavailable keyboards, missing recording, replay, interrupted audio and help before submission. A learner may always choose a supported alternative without penalty.
4. Present evidence chips for hearing, reading, writing and use. Consume test summaries equivalent to L1. With no evidence display “not assessed” in the selected language. Show sample size and last independent success. A travel goal may order listening first. A writing goal may order writing first. The underlying evidence is identical. Do not derive a second mastery percentage.
5. Prepare a compatibility table showing how existing words and counters would display before and after the change. Keep general learned and retained rules unchanged until an explicitly compatible decision in X01. Never grant credit retroactively for exposure, tracing, word-bank choices or self-ratings.

**Acceptance.** Lin sees strong listening evidence and weaker writing without needing to draw first. Muting audio after start cancels listening grading. Hints cannot earn unaided credit. Two accepted synonyms score equally. An unknown synonym is left ungraded. Completing a second skill leaves the first unchanged. A v1 player keeps existing labels. Include a suggestion for registering exercise kinds only through the existing owner.

## U03

### Grammar puzzles and topic application · **grammar**

Read [issue #2](https://github.com/minhha-online/chinese-learn-game/issues/2) and [order feedback](../../src/game/order.ts). The separate data owners maintain grammar/topic schemas, validators, translations, IDs and source permissions. Use local examples with test-only labels such as `fixture.location`. Never publish placeholder IDs as HSK data. The cited source in issue #2 has a non-commercial condition. Record provenance and verify permitted use before shipping material.

**Deliver ten puzzle briefs and three executable prototypes.** Start the prototypes with 是, 在 and 有/没有. The examples below describe proposed contexts. Every actual answer needs a language check.

| Pattern | Player action | Contrast to test |
|---|---|---|
| 是 | Identify a disguised merchant from two clues | Identity versus possession |
| 有 / 没有 | Pack a bag from an inventory | Presence versus absence |
| 在 | Deliver a parcel to the described location | Location and word order |
| 想 / 要 | Carry out a clearly contextualized request | Intention and request, allow contextual overlap |
| 比 | Select the taller of two figures | Reversing the comparison |
| 了 | Reconstruct what has changed in a scene | Change of state in the authored context, avoid a blanket past-tense rule |
| 把 | Put a named object in a specified place | Object and result in the intended construction |
| 被 | Reconstruct who affected whom | Agent versus affected participant |
| 如果…就… | Choose a route when a condition holds | Condition and consequence |
| 虽然…但是… | Resolve a clue despite an obstacle | Expectation and contrast |

For each brief specify the intended communicative action, pattern and topic references, required vocabulary, introduced versus tested material, story prerequisite, role of each participant, permitted responses, valid paraphrases, common mistake, bilingual explanation, accessibility fallback and second context. Later patterns wait for the right content and learner readiness. Never assign an HSK level by guessing.

**Implementation**

1. Build a pure slot and role evaluator. Separate content meaning from surface word order. Return accepted, guided, ambiguous, missing prerequisite or incorrect plus an explanation key. When two natural responses fit, accept both or revise the prompt. Distinguish a valid paraphrase from proof of the tested construction.
2. Each prototype needs an introduction, guided action, independent attempt and transfer prompt with a different object, place or speaker. Precheck every required word ID when integrating. Unknown vocabulary triggers teaching or a different activity. Never blame grammar for an unintroduced term.
3. Derive a read-only summary keyed by pattern and action from synthetic evidence. A word can be known even if sentence structure is uncertain. Only report a grammatical error when the test isolates that relation. No new skill enum, schedule or progression fields here.
4. Provide a mapping checklist from fixture fields to the eventual published data and a rejection report for missing relations, unsupported versions and incomplete VI/EN text. Verify immutable source content and keep exercises playable without a network.

**Acceptance.** Three prototypes run independently of issue #2. Cover swapped roles, negation, duplicate tokens, equivalent order where natural, location versus repetition, skipped audio and an accepted paraphrase. An unrelated vocabulary mistake cannot lower grammar evidence. Include a script for a native reviewer and a list of content awaiting review. X02 registers only mapped and reviewed material.

## U04

### Language and media audit · **audit**

Run immediately against existing content, then provide a reusable check for each later contribution. Inspect [voice mapping](../../data/voice_list.json), [Hán Việt](../../data/han_viet.json), [example links](../../data/word_lines.json), [audio fallback](../../src/audio.ts) and [existing validation tools](../../tools/data). Read formats before choosing a parser. Extend coverage through a standalone read-only report. Leave the central checker, voice files and data owners' sources unchanged.

**Deliverables**

1. A reproducible command under the task's tools path with options for a fixture directory, one stage or the pilot sample. Print counts for inspected, excluded, failed, warnings and pending human review. Include file, stable ID, context and reason per finding. Missing input is an explicit failure or documented unavailable dependency. Never pass an empty sample silently.
2. Audit the village well, first market visit and Stage 9 picnic first. Trace at least one complete lesson from prompt and recording through displayed glyphs, meaning, expected answer and feedback. Record which assets were found in the shipping build and which paths used fallback. Give a machine-readable manifest and short human summary.
3. Cross-check references, readings of polyphonic words, pinyin normalization and tone marks, missing translations, duplicate alternatives, answer accidentally present in a prompt, wrong-region words, missing glyph/stroke data and audio references. A different reading is a review flag, never an automatic correction. Flag invalid paths or missing files separately from unavailable device speech.
4. Make a review sheet with columns for exact prompt, character/reading ID, pinyin, VI, EN, Hán Việt when applicable, expected clip, context, provenance, reviewer, review date, result, severity and source version. The human pass listens for pronunciation, contextual tone changes, clipped starts or ends, inappropriate pacing and meaning. Automated file presence cannot certify pronunciation.
5. Run seeded failures for unavailable voice, mismatched reading, identical choices, empty translation, hidden answer leak and an ambiguous grammar prompt. Include one valid polyphonic example. Make report order deterministic. Verify repeated runs leave tracked source files unchanged.

**Release decision.** Missing required media without a safe fallback, a wrong answer key, exposed answers, uncertain usage rights or demonstrably wrong teaching block the affected item. Missing optional illustrations and polish belong in the report. Assign data findings via the existing data workflow. Keep unreviewed pilot lines explicitly pending and record scope. The owner can complete this audit tool without waiting for any other U task. X02 reruns it on new content.

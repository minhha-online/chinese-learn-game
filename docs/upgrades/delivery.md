# Mobile play, offline access and Chinese explanations

[Dispatch and exclusive paths](../parallel-upgrades.md) · [Verification](release.md#verification) · [Account boundary](../accounts-and-personal-paths.md)

These three tasks use different tools directories and synthetic inputs. Neither delivery task changes the real build or registration until X05. U12 works without a remote service. Every prototype must remain outside the production import graph.

## U10

### Mobile performance and graphics options · **mobile**

Read [renderer settings](../../src/world/scene.ts), [frame loop](../../src/main.ts), [movement](../../src/play/move.ts), [writing](../../src/play/pad.ts), [audio](../../src/audio.ts) and [browser harness](../../playwright.config.ts). The project already has a `render=cheap` path that changes antialiasing, pixel ratio and shadows. Preserve deterministic test settings.

**First deliverable — reproducible baseline**

1. Create a standalone tool that serves the current folder build on a local port, opens a fixed view with the project's browser tooling, visits the title, well, writing pad, busy market and a later available scene, and produces a local JSON report plus a short human table. Use synthetic saves for reachability. Use the same actions, resolution, seed, warm-up and duration for comparisons. Do not add analytics to the live page.
2. Report commit, browser version, OS, hardware where known, viewport, pixel ratio, test mode, cold or warm cache, throttling, asset sizes, request count, time to usable Start and time to usable first interaction. Measure frame intervals for a fixed walk, slowest 5% boundary, input latency if observable, stalls, audio start and scene-switch behavior. Mark unmeasurable values unavailable. Distinguish transfer bytes from decoded asset memory.
3. Use at least three cold and three warm runs per representative scenario. Summarize median and spread. Include a 20-transition stress loop for repeated scene and panel entry, object counts where observable, WebGL context loss and listener leaks. A software-rendered CI browser establishes regression trends. Record physical-device results separately.
4. Test small Android portrait, phone landscape, higher-density phone, desktop and a real Android and iOS device when available. Check keyboard opening, safe insets, Vietnamese diacritics, tone marks, touch drag versus taps, stroke tracing, focus after orientation changes, interruptions, background/foreground, muted play and low-memory reload. Record exact gaps in device coverage.

**Second deliverable — quality presets**

| Mode | Suggested experiment | Preserve |
|---|---|---|
| Lite | Cap scene pixel ratio, disable dynamic shadows and reduce decorative particles and distant details | Crisp Chinese text, stroke guides, audio, labels and interaction targets |
| Standard | Current safe default tuned using baseline results | Camera composition and visual clues |
| High | Higher scene resolution and richer effects when measured affordable | Identical puzzle timing, RNG, story outcomes and accessibility |

Implement a pure settings resolver and a standalone preview comparing the same scene or representative fixture across presets. Reuse existing options where possible. Separate effects randomness from game randomness. Changing a renderer construction option may require a safe restart at a checkpoint. Never recreate the renderer during a stroke. Keep graphics preferences local to the device through the eventual approved settings boundary. Feature-detect support. Never identify a person by device traits.

**Pilot budgets.** Aim for a 33 ms or better median frame interval during the Lite walk and no new long pauses during drawing on a named test phone. Investigate a reproducible 10% slowdown in first interaction or 10% increase in initial bytes on the same setup. These are proposed thresholds. Record actual values and justify changes. Provide a ranked list of measured bottlenecks, a before/after comparison where feasible, readable screenshots and an exact X05 patch outline.

**Acceptance.** The tool runs twice without manual cleanup, exits on failure, releases its server, reports absent capabilities honestly and writes no user data. A small viewport, context loss and unsupported graphics mode cannot silently lose input. Verify in the final integration that all three modes produce the same grades, camera targets, media availability and next checkpoint for identical actions.

## U11

### Installable game and offline regions · **offline**

Read [Vite configuration](../../vite.config.ts), [per-land build](../../tools/build/lands.ts), [trial voice filtering](../../tools/build/trial.ts), [fonts](../../src/fonts.ts), [Pages build](../../.github/workflows/play-online.yml) and the account plan A1–A5. Account owners handle offline progress, recovery, identity and pending uploads. This task owns public game files only.

**Isolated demonstration**

1. Create an isolated example site in the tools directory served from a dedicated loopback origin under `/chinese-learn-game/`. Use a fresh browser context. Never register a prototype worker against the real repository site or another local application. Remove only the demo worker and its own caches after testing.
2. Supply proposed app manifest with scoped start URL and app ID, display mode, colors, original maskable and ordinary icon designs including 192 and 512 sizes, localized installation guidance and browser fallback. Support normal browser play if installation is unavailable. Show an install prompt only on player action.
3. Audit the folder build. Classify app shell, shared geometry, glyphs, fonts, land data, stroke files, lazily loaded chunks and recorded audio by actual URL. Follow transitive imported dependencies. Vite has publicDir disabled. Document how X05 can emit the manifest, worker and icons without changing single-file or trial outputs. Never promise a downloadable region until a cold offline run proves the entire activity works.
4. Generate a public asset manifest per build and pilot region from real build metadata where available. Include content version, exact same-origin paths, expected sizes and validation metadata. Estimate storage before Download. Show progress, errors, retry, cancel and remove. Preserve the last complete version on partial failure. Offer a small first region and user-selected downloads. Never precache the entire story and voice library by default.
5. Use an explicit allowlist for public static files with GET requests only. Bypass auth callbacks and credential-bearing or personalized requests, account routes, APIs, database calls, signed URLs, unknown query parameters and non-idempotent operations. Never store tokens, private responses, saves, outboxes or user identifiers in Cache Storage. Handle versioned navigation fallback only for the public game shell. Test redirects and range requests for recorded audio.
6. Stage resources into a new namespaced cache. Confirm successful status, expected type and completeness before advertising availability. Keep old assets available for open pages. Switch versions at a safe boundary with user-visible refresh. Never reload mid-puzzle, mid-sync or during a sign-in callback. No broad cache deletion. Keep an explicit path to unregister the worker and serve a compatible build after a bad release.
7. Discover offline status by actual fetch and cache results. Show “Available offline” only for verified content. On eviction or missing audio explain the missing pack, allow a supported text activity or return safely, and preserve the checkpoint. No fabricated listening credit. Removing a pack must leave accounts and saves untouched.
8. Optional reminders are a separate later decision within X05. First offer an in-game return reminder with explicit opt-in and quiet hours. A browser cannot reliably schedule closed-app reminders everywhere. Document platform limits. Do not enable push, a subscription backend, third-party notification services or unsolicited permission prompts in this task.

**Exercise these transitions**

| Scenario | Required result |
|---|---|
| First visit offline, empty cache | Browser limitation documented. Show a fallback only where the shell actually exists. |
| Complete region then disconnect, close all tabs and reopen | Verified shell and chosen region load, including writing and required recordings. No account selected from cache. |
| Partial download, cancellation, quota error or eviction | No false success. Old complete pack survives where available. Retry fetches only missing valid assets. |
| Two tabs on different builds | No mixed-version dependency chain or forced mid-scene refresh |
| Sign-in redirect or session expiry | Provider handled by account code. No callback or private response in caches. |
| Remove pack, uninstall worker, reconnect | No save deletion, no change to other apps at the same origin, normal online play returns |
| Single file, trial or automated story test | No registration, install prompt or production network dependency |

Hand off a reproducible test command, exact cache names, size report, unsupported cases, build integration instructions and a rollback drill. Use a separate test origin and a disposable browser profile. Production deployment requires X05 and account compatibility verification.

## U12

### Explanations from a Chinese companion · **guide**

Start with short, reviewed original explanations that work locally. U07 owns the character and visual states. This task owns the explanation content and selection policy. The player can learn from mistakes without disclosing their identity or needing a model subscription.

1. Define a bounded request containing a reviewed concept key, permitted example IDs, language, support level, prompt phase, modality, answer visibility and optional mistake category. Return an explanation key, approved localized text, replay or example reference and a suggested action the parent may allow. Unknown requests use generic encouragement or no intervention.
2. Produce a draft set of at least twelve explanations across meaning contrast, similar characters, tone awareness and sentence roles. For each include a nudge before an answer, a contrast after resolution and an optional follow-up example using introduced vocabulary. Keep short and expanded versions. Include VI and EN. Mark native review outstanding where applicable.
3. For 买/卖, the first nudge can ask “Who receives the apples?” After resolution, contrast the buyer and seller. For 喝/渴, compare an action and a condition. For 在/再, give one location example and one repetition example. Check tone marks, readings, alternate meanings and the exact sentence context. Do not claim all matching character components have one meaning.
4. Honor the same answer-at-stake boundary as [the book](../../src/book/book.ts). During graded recall hide any disallowed text, pinyin, glyph, translation, audio, action order or example that would reveal the answer. When help is requested, ask the existing parent to record assistance before showing answer-bearing content. Never update scores or supply a new question.
5. Provide a small test preview of an explanation panel with expand, replay, dismiss and “try again” callbacks. Pause and return through the owning UI. Suppress interruptions during drawing and timed responses. Keep all outputs plain text or approved markup with safe rendering. Never render arbitrary HTML from content.
6. Optional future AI enhancement: specify a provider-independent, server-side adapter only as a design note and local stub. If later authorized, use it to rank a small approved set of explanations for an anonymized concept, with explicit limits, validation, timeouts and the same local fallback. The model cannot change progress, invent facts about the player, accept answers, execute actions or generate unreviewed answer keys. No new API calls, keys, cost, personal messages or speech capture in this roadmap's prototype.

**Acceptance.** Cover invalid content ID, ambiguous pair, muted sound, missing clip, answer protected, before/after help, skipped task, long text, locale switch, offline mode, invalid provider result, timeout and account switch. Test all twelve examples for premature answers in visible and accessibility text. Every failure returns to the activity with no score mutation. Provide X04 with a review manifest and the exact conditions under which each hint may appear.

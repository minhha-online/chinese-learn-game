# Accounts, reliable saves and personal learning paths

Implementation plan · 2026-12-31 · Proposed work · [Task status](../STATUS.md#data-and-other-work) · [Repository rules](../AGENTS.md)

**Player promise.** I can sign in on a second device, continue at my last synchronized story checkpoint, and get a different adventure based on what I remember, what I struggle with and what I want to learn. If my latest work is still on one device, that device tells me. Other players on the same browser have their own progress.

This is a single-player game. Keep one connected story, all stages reachable on one normal save, and the choice to rest in the village. Change the missions, their order where permitted, the words, the help and the difficulty. Leave multiplayer, leaderboards, speech recording, generated lessons and a rewrite of the stage engine outside this project.

## Start here

**First assignment for the next AI — A0 only.** Read [STATUS](../STATUS.md), claim A0 under Data and other work on main per [AGENTS](../AGENTS.md), then read the files in [Current behavior](#current-behavior). Add failing-storage and legacy-save tests, separate error states, and show a bilingual warning on failed read or write. Preserve the existing game and successful save format. No Supabase project, credentials or live data needed. Run the [checks](#checks-and-release), update the claim and report exactly what the next AI can start.

Use the IDs below in claims and commits. Dependencies mean completed and verified on main. Keep implementation status in STATUS.md. This plan is a specification, not a record of shipped features. Pull fresh main before claiming and pushing. Check active stage migration claims before editing shared files. Re-find symbols with git grep if files moved. A stage author need not change every stage for this project.

| ID | Deliverable | Depends on | Completion evidence |
|---|---|---|---|
| A0 | Visible storage failures and compatibility baseline | None | Failure tests, original saves unchanged |
| A1 | Local durable saves, identity boundaries and offline queue | A0 | Crash/reload and two-tab tests |
| A2 | Private database and versioned sync API | A0 | Migrations, local database tests with two users |
| A3 | Sign-in, startup, account switch and sign-out | A1, A2 | Auth emulator and redirect checks |
| A4 | Cloud sync, legacy import, conflicts and recovery | A3 | Two devices, offline race, real restore |
| A5 | Account release and operational safety | A4 | Staging report, deletion, rollback rehearsal |
| L1 | Learning events and per-word skill summaries | A4 | Fixture replay and deduplication |
| L2 | Goals, assessment and mission catalogue | L1 | Three profiles, valid content and prerequisites |
| L3 | Personal daily route and adaptive missions | L2 | Different playable routes through the same story |
| L4 | Pilot, measurement and rollout | A5, L3 | Verified recovery, learning and performance results |

A1 and A2 can proceed independently after agreeing on the envelope below. Keep database changes additive and keep unconfigured builds playable. If cloud access is missing, implement against a local test project and fake transport, list the exact outstanding live checks, and continue independent work. Never mark a simulated check as a production result.

## Current behavior

Baseline [248b819](https://github.com/minhha-online/chinese-learn-game/tree/248b8193549729f71a609bd009aade1282080517). Recheck against current main.

| Read | What the implementation must preserve or fix |
|---|---|
| [play.ts](../src/play/play.ts) | Module initialization reads localStorage key `stolen-words`. The exported mutable `save` is shared. `stored()` and `store()` hide errors. Storage and pageshow events adopt another tab's whole save. `openSlot` and simulated days use separate keys. |
| [progress.ts](../src/game/progress.ts) | Save v1 includes lang, words, at, day, gates, skills, favorites and practice. Preserve every valid field including unknown stage flags inside at. `readSave` can return a new save on invalid input. This is unsafe as proof that a remote record is empty. |
| [main.ts](../src/main.ts), [life.ts](../src/play/meadow/life.ts), [picnic.ts](../src/stages/picnic.ts), [resume.ts](../src/story/resume.ts) | Restore before title, Morning Gate evaluation, scene entry or automatic writes. Keep the existing safe checkpoint mapping and renamed step aliases. A mid-puzzle resume may restart that puzzle. |
| [skill.ts](../src/game/skill.ts), [kinds.ts](../src/game/kinds.ts), [config.json](../data/config.json) | Existing support uses recent first attempts per skill. Stage 9 already adjusts speech and writing. Reuse these controls. |
| [review.ts](../src/game/review.ts), [gate.ts](../src/game/gate.ts), [journey.ts](../src/game/journey.ts) | Flashcard ratings have a separate schedule. The Morning Gate uses graded history. Story completion, learned and retained are distinct. |
| [Book](../src/book/book.ts), [practice](../src/book/practice.ts), [drills](../src/book/drills.ts), [stage lookup](../src/book/stages.ts) | Include stars, practice, ribbons, eligible exercises, and protection against revealing answers. Follow the [review plan](word-review-plan.md). |
| [Old saves](../tests/integration/old_saves.spec.ts), [story](../tests/integration/story.spec.ts), [helpers](../tests/integration/saves.ts) | Keep old fixtures immutable. Add separate fixtures for new cases. Coordinate with [stage migration](stage-migration-plan.md). |

### Technical decisions

Keep Vite, TypeScript, Three.js and GitHub Pages. Use IndexedDB for restart-safe local writes, Supabase Auth for identity and PostgreSQL for cloud data. A transactional database function handles ordinary sync. Reserve trusted server code for administrative tasks such as deleting an Auth user. No privileged credentials in the game. Keep recommendation logic pure TypeScript so it works offline and is testable with a fixed clock.

**One authority per fact.** The current account checkpoint owns playable state, existing word counters, schedules and unlocked story progress. Learning events own the new attempt history. New word-by-skill summaries are derived from those events. The active route owns unfinished optional missions. Avoid separate writable copies of the same values in multiple tables. Begin with one checkpoint per account. Measure payload size and latency before splitting it.

## A0. Stop silent failures

1. Inventory reads and writes with `git grep -nE 'localStorage|openSlot|store\(|adopt\(|readSave\(' -- src tests`. Include initialization, language changes, book, gate, stage exit, back/forward cache and test hooks. Record findings with tests.
2. In a proposed `src/storage/legacy.ts`, distinguish missing key, valid known version, unsupported future version, damaged data and storage unavailable. Check the envelope and required types before tolerant decoding. Preserve support for known older optional fields. Keep the original bytes if parsing, validation or normalization drops data. Never write an empty replacement over an unreadable save. Offer retry and explicit export of recoverable data.
3. Report read and write outcomes through a small observable state. In [panel.ts](../src/play/panel.ts) or adjacent UI, show an accessible status with both languages via the existing translation helpers. Avoid repeated announcements every frame. Warn before continuing in memory only. A failed write stays visible until a successful durable write.
4. Add unit tests for null, truncated JSON, wrong shape, unknown version, invalid individual entry, blocked access and quota failure. Browser tests should inject failure before boot and after play begins, reload, and compare the original key byte for byte. Verify a valid old save still opens at the expected checkpoint. Keep ordinary guest startup unchanged.

**Inventory, 2026-12-31.** The game reads and writes its save in one place only, `src/play/play.ts` (through `src/storage/keeper.ts`): the first load, `openSlot` for the picnic trial, `store()` for every stage, gate, book and language change, and the `storage` and `pageshow` events. A simulated day writes to `stolen-words-trial`. The other use of `localStorage` is the developer's tuning panel (`src/dev/tune.ts`), which holds no save. Copies of saves that could not be read in full are kept as `<key>-kept`, `<key>-kept-2` and so on.

## A1. Local durability and boundaries

Proposed files under `src/storage/` include types, IndexedDB adapter, coordinator, legacy import and a fake transport. Keep stage code independent of accounts. Preserve the existing in-memory object identity or prove every consumer has been migrated.

**Built, 2026-12-31** (`src/storage/`): `types.ts` (scopes and parsers), `queue.ts` (commit, send, acknowledge), `db.ts` and `idb.ts` (the device database), `coordinator.ts` (one writer per scope), `scope.ts` (sandboxes). A guest's progress stays in the browser's own store under `stolen-words`, written through `keeper.ts` as before: it is the one authority for a guest, and A4 imports it into an account. The device database holds accounts only. The game starts using it with sign-in (A3).

### Record contract

```ts
type Scope = 'guest' | `account:${string}` | `sandbox:${string}`
type Snapshot = {
  schema: 1
  game: Save                    // existing v1 payload
  preferences: Preferences      // goals, daily minutes, learner time zone
  route: Route | null           // add in L3, defaults to null
  contentVersion: string
}
type Pending = {
  scope: Scope
  operationId: string           // generated once, reused for retries
  deviceId: string              // random installation ID, no fingerprint
  localSequence: number
  baseRevision: number
  snapshot: Snapshot
  events: LearningEvent[]       // empty before L1
}
```

Keep schema, content version, server revision and local sequence separate. Version all parsers. Supply defaults for absent optional fields. Block unsupported future formats from being rewritten. Never serialize DOM, scene objects, tokens, email or arbitrary scripts into a save.

- IndexedDB stores keyed by scope: latest checkpoint, last acknowledged base, ordered pending operations, import receipts, recovery copies, and eventually cached skill summaries. Use atomic read/write transactions. Persist a cloned snapshot and its pending events together. Only transaction completion means saved locally. A failed transaction rolls back both.
- Keep immediate in-memory gameplay. Capture immutable data at the action boundary before async work. Serialize writes per scope. Consolidate repeated store calls within one action. Never wait for tab close to persist. Flush on checkpoint, visibility change and reconnect as additional opportunities. Track dirty work separately from committed work.
- Use one active writer per account per browser with a Web Lock where supported and transactional sequence checks as fallback. Other tabs can offer takeover after flushing and reloading the latest durable state. Broadcast only invalidations. A restored stale tab must recheck scope and sequence before any write. Replace blind whole-save adoption for managed scopes.
- Guest, account A, account B, sample picnic, simulated days, dev/test hooks, trial and single-file builds need explicit isolation. Evaluate sandbox modes before auth or writes. `onTrial()` alone misses the day override. Never upload simulated state, sample players or fixtures. Preserve normal offline file builds and the existing test harness. Disable live network in automated game tests.
- A local guest can try the game. Label the save device-only and offer sign-in for recovery. For blocked IndexedDB keep a functioning legacy guest path when safe. Never place account data in the shared guest key. If neither store works, explain the risk and provide retry/export.
- A1 passes when immediate reload after local confirmation resumes correctly, interrupted transactions leave the last good record intact, two tabs cannot overwrite each other silently and a sandbox run leaves guest and account data untouched.

## A2. Cloud data and API contract

Create reproducible migrations under `supabase/migrations/`, database tests under `supabase/tests/`, and local setup instructions with example public configuration. Pin the tooling used in CI. Rebuild an empty local database from migrations, then test an upgrade with existing rows. Never run a reset against a hosted database.

| Table | Keys and minimum fields | Lifecycle |
|---|---|---|
| game_saves | user_id UUID primary key, revision bigint, schema_version, snapshot jsonb, updated_at timestamptz | One validated current snapshot. Revision zero represents absence in the API. First commit creates revision one. |
| save_history | (user_id, revision), snapshot, reason, created_at | Archive before replacement, conflict resolution, import or restore. Keep named recovery points separate from rolling checkpoints. |
| sync_receipts | (user_id, operation_id), payload fingerprint, applied_revision, created_at | A retried committed request returns its original result. Reject ID reuse with changed content. |
| save_branches | (user_id, branch_id), base_revision, snapshot, pending evidence, reason, created_at, resolved_at | Private recoverable copy of a divergent local path. Preserve until resolved or explicitly removed. |
| learning_events (L1) | (user_id, event_id), question_id, event type, word IDs and outcomes, skill, timestamps, local day, mission metadata, accepted sequence | Append once per event. Index user and accepted sequence for incremental reads. |
| word_skill_summary (L1) | (user_id, word_id, skill), recent results, last attempt, recall days, through_sequence, algorithm_version | Rebuildable from retained evidence or a versioned compacted baseline. |

Ownership references auth.users with deletion behavior tested. Keep goals and language in the versioned snapshot at first. Derive stages and review lists from the existing save. Do not add a second editable profile, schedule or stage ledger until a query requires it.

**Access controls.** Enable row-level security on every exposed table. Deny anonymous access. Scope reads to the authenticated owner. Deny direct client writes that bypass revision checks. Use a narrowly granted transactional RPC with a fixed safe search path, fully qualified names and explicit non-null auth.uid() checks if using security definer. Derive the owner inside every operation. Revoke public execution, grant only intended roles, and test policies using actual unprivileged sessions. Limit request bytes, array lengths, field types, valid IDs, timestamps and write rate. Return bounded errors without payloads. Separate private tables from exposed views. Only a publishable client key belongs in Vite.

### Transaction semantics

1. `load_progress()` returns either explicit absence or the current revision, snapshot and server time. Auth failure, outage, invalid data and timeout are distinct from absence.
2. `commit_progress(operation_id, expected_revision, snapshot, events)` authenticates, validates, serializes writes per owner even on first creation, then checks the receipt inside the transaction. For an identical retry return the applied revision even if newer work now exists. Fetch the current head before resuming if it has advanced.
3. For a new operation, compare expected revision to the locked head. Mismatch returns conflict plus current revision with no mutation. Never resolve by device clock. On match archive the required previous state, insert unique events, update derived data once, update the head and record the receipt in the same transaction. A failed event rolls everything back. Return the applied revision and timestamp.
4. `preserve_branch`, `list_recovery_points` and `restore_progress` use the same ownership checks. Restore creates a **new** revision with a safety copy of the previous head. It never decrements the revision or duplicates historical attempts. Define restoration as returning story and saved practice state to that point. Keep later learning evidence available and explain this in the UI.
5. Limit rolling history by an explicit retention policy and measured storage cost. Suggested starting policy for staging: last 10 checkpoints plus one per day for 30 days. Never expire unresolved conflicts by this rule. Preserve deduplication beyond the supported offline window or reject old requests into recovery. Define deletion, retention and backup expiry before production.

**Tests.** A and B have distinct sessions. A cannot read, insert, overwrite, restore or delete B's rows, including through RPC arguments. Anonymous calls fail. Simultaneous revision-zero writes yield one head and one conflict. Duplicate delivery increments once. An invalid event leaves head, history and receipt unchanged. Two devices committing the same base produce a single winner. A network failure after commit followed by retry returns the original result.

## A3. Login and startup

1. Put provider calls behind a typed adapter under `src/auth/`. Support Google and email one-time code with error, retry, cancellation, expiry and sign-out. Prefer a code for email so the original device retains its pending save. Use provider-supported PKCE for redirects. Do not store passwords. Restore sessions before selecting a scope.
2. Configure exact development, staging and GitHub Pages callback URLs including the repository path `/chinese-learn-game/`. Return to a static page that exists. Preserve permitted in-game routes separately from callback parameters, remove sensitive callback parameters and reject external return URLs. Test sign-in through the deployed subpath. Disable account entry on file and trial builds.
3. Update [Pages workflow](../.github/workflows/play-online.yml) only when configuration is needed. Proposed public variables are `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY` and a rollout flag. Missing configuration should leave an obvious local-only game. Keep service keys, OAuth client secrets, admin tokens and database credentials out of all bundles, public variables, screenshots and logs.
4. Boot order: identify sandbox → resolve session → open only the selected scope → reconcile cached and remote revisions → handle recovery or import → hydrate shared save and route → calculate gate and title → enable input. Guard Enter, Space, quick links, page restoration and automatic writes while loading. Defer modules that consume save at import time if needed.
5. With a valid restored identity and cached account allow offline continuation and queue changes. If identity cannot be established, keep cached data private and offer sign-in or separate guest play. On expired credentials pause uploads, retain pending work and resume only for the same verified user. Never treat an auth timeout as a new account.
6. On sign-out or account change stop input and reminders, fence late promises with a session generation, close dialogs and discard rendered state. For pending changes offer sync, explicit private export or cancel before local removal. On shared-device sign-out clear account cache and session after safe handling of pending data. Refresh other tabs. Never upload A's queue to B, even after a late OAuth callback.

**UX acceptance.** In Vietnamese and English, show which account is active, recovery options, last server confirmation and a persistent honest state. Test examples with native speakers.

| State | English | Vietnamese |
|---|---|---|
| Guest | Saved on this device only | Chỉ lưu trên thiết bị này |
| Pending | Saved on this device. Waiting to sync. | Đã lưu trên thiết bị này. Đang chờ đồng bộ. |
| Confirmed | Saved to your account | Đã lưu vào tài khoản |
| Failed locally | Couldn’t save. Keep this page open and retry. | Không lưu được. Hãy giữ trang này mở và thử lại. |
| Conflict | Two journeys found. Choose where to continue. | Có hai hành trình. Hãy chọn hành trình để chơi tiếp. |

Only show confirmed when the latest local action is durable, the current account's server acknowledgment covers it and no newer writes, conflict or pending events remain.

**Built, 2026-12-31** (`src/boot.ts`, `src/auth/`, `src/account/`): sign-in by mail code and Google, one account per page, a switch of account loads the page anew. Off unless the build has the account settings. Live checks are in the [runbook](accounts-runbook.md#not-checked).

## A4. Sync, import and recovery

### Queue rules

- Flush small batches after a short idle interval and immediately at a story checkpoint. Keep gameplay responsive. Freeze an in-flight request and persist its exact ID and contents before sending. New actions belong to the next batch. Coalesce unsent snapshots only when preserving every event and the original base.
- On acknowledgment remove only the acknowledged batch and advance its direct local successor's base to that acknowledged revision. Never replace newer local state with a delayed response. Persist acknowledgment and queue changes atomically. On crash after server commit resend the same request. Retry network errors and rate limits with bounded exponential backoff, jitter and Retry-After. Pause authentication and schema errors for remediation.
- With a clean cache, load newer cloud data at a safe boundary. If the server is unexpectedly missing or behind a previously acknowledged save, enter recovery. With pending work and an unchanged base, push it. With a changed base, check outstanding receipts first, then enter conflict resolution. A fresh device offline cannot recover data that has never reached it.
- Keep pending and synchronized work distinct. A player closing the browser before local commit or deleting unsynchronized browser storage can still lose recent work. Communicate this limitation. Offline sync does not promise the entire website or uncached stage assets can load without a network.

### First sign-in decision table

| Device | Cloud | Action |
|---|---|---|
| Empty | Explicitly empty | Create only after identity and absence confirmed |
| Empty | Existing | Download, validate and resume |
| Guest progress | Empty | Ask whether this adventure belongs to the signed-in player. Preview stage, words and last play day. Import once on confirmation. |
| Guest progress | Existing | Offer cloud, preserve guest separately, or explicit import as a recovery branch. Never silently replace either. |
| Any | Unreachable, invalid or unsupported | Show recovery state. Retry or use a known local copy. Never upload a default save. |
| Divergent account snapshots | Existing | Preserve both and follow the conflict procedure below. |

Read the original normal key only. Exclude trial and sample keys. Detect earlier imports by account and source fingerprint. Keep original bytes until cloud acknowledgment, independent read-back, field comparison and a cold reload succeed. Verify words including recalled days, stage flags, gates, skills, favorites, practice, day and language. If data was dropped, stop and offer recovery. Mark the original claimed so it cannot be offered to another account. After verification remove migrated data from shared guest access and retain a private recovery point. Explain that an old save contains summaries only. Missing individual attempts cannot be reconstructed.

### Divergent devices

Example: phone and laptop start at revision 12. Phone reaches a new chapter offline. Laptop practices five words and commits 13. Phone reconnects. Its base 12 cannot replace 13.

1. Freeze the phone's pending work and preserve a private branch with its base, checkpoint and events. Keep a local copy until server confirmation. Keep 13 playable and unchanged.
2. Show both checkpoints, stage titles, device labels if available, words practiced and dates. Let the learner choose the active checkpoint or defer. Explain which story, favorites and review state the choice restores. Never take the largest stage number, add counters, merge arbitrary `at` keys or pick the latest device time.
3. Commit the chosen checkpoint against 13, archive the other, and insert valid unique learning events from both sides once when L1 exists. Recompute derived skill summaries. Before L1, conflicting aggregate-only progress stays in the other recoverable copy. Explain this limitation. If the head changes again, repeat against the refreshed version.
4. Confirm by signing in on a clean third browser. Verify the chosen route resumes, the other copy is recoverable, duplicate rewards were not granted and the same conflict does not recur.

**Built, 2026-12-31** (`src/sync/`, `src/account/`): the queue, guest import, divergent devices and recovery points, tested against a stand-in server and once against a local Supabase.

## A5. Account release

Document local setup, auth providers, redirect allowlist, database migration order, quota alerts, backups and recovery in a runbook. Exercise export, user-initiated account deletion with reauthentication, session revocation, local cleanup and eventual backup expiry. Include removal of events, branches, receipts and derived records. A stale device must never recreate a deleted account's data. Use synthetic staging accounts only. Perform an isolated database restore and compare known snapshots. A history table alone cannot protect against a lost database.

**Built, 2026-12-31**: export, deletion, sign-out everywhere and a restore rehearsal on a local database. The [runbook](accounts-runbook.md) has the owner's steps.

## L1. Learn from attempts

Implement `src/learning/events.ts` and a pure reducer in `src/learning/mastery.ts`. First record in shadow mode. Compare existing game results before allowing recommendations to change play. Keep the old save usable if learning features are disabled.

### Event contract

- Stable event UUID created at the action, question-instance ID, exercise kind, content version, source (story, gate, practice, assessment, personal mission), mission ID and variant where applicable.
- Event type (exposure, first answer, hint, retry, resolution, card rating), skill from KINDS where applicable, per-word ID and outcome, assisted flag, memory flag, local day, UTC occurrence and server receipt time. Use bounded elapsed active time only if needed. Exclude pause and hidden-tab time.
- Use vocabulary IDs from the existing data, including separate readings for identical characters. Never store raw pen strokes, audio, free text, access tokens or contact details in learning events. Keep learner records separate from optional product analytics.
- Preserve one graded first outcome per question instance and tested word. Repeated actions can have separate event IDs, but cannot manufacture first tries. Count a multiword question once for overall skill. Record only the words actually evaluated for individual evidence.

### Instrumentation and scoring

| Case | Evidence |
|---|---|
| `seen`, teaching scene or a line with no test | Exposure only, even when existing counters increase |
| `solved` first time without hints | Independent success for tested words. Check memory requirement separately. |
| `missed` followed by success | First miss stays a miss. Resolution records recovery. Respect existing blame, spared words and single-try logic. |
| `helped` before answering | Assisted evidence. A hint request alone is insufficient proof of failure. |
| Trace followed by blank writing | Trace is guided. Grade the independent prompt separately when valid. |
| Guess, omitted item, disabled sound, interrupted scene | No invented failure. Track a genuine attempted answer separately where supported. |
| Self-rated flashcard | Practice scheduling only. Never award tested recall from a rating. |
| Objective book drill | Log the actual tested skill only when its answer is observable. Keep its existing practice effects separate. |

Inspect `solved`, `missed`, `helped`, `noteSkill`, `nextRound`, and stage-specific callbacks. A call to `store()` is not an attempt. Allocate a fresh question ID for each graded round and preserve it through its retries. Keep evidence and checkpoint in the same transaction. Explicitly test a crash after a miss and before resolution.

For each (word ID, skill) keep attempts, unaided first successes, recent graded outcomes, most recent independent success, distinct days of unaided recall and recent assistance. Start with the existing skill window and thresholds from config. Fewer than four independent results means unknown under current settings. Four to seven can indicate weakness, and strong requires at least eight results and 80% success. Use the actual config at runtime. Unknown gets normal help and a low-pressure probe. Never display fabricated mastery percentages.

Use a documented stable ordering for late offline events, with deterministic tie breaks and server handling of implausible device dates. Recompute affected windows on late arrivals. Freeze the local learning day of each recorded attempt. Use an account time zone for new daily boundaries, migrate existing integer days without shifting them, and test midnight, daylight saving and changing zone. Replaying the same event set in any delivery order must produce the same summary. Keep the current review intervals initially. Evaluate alternative schedulers only after measuring later unaided recall.

**Fixture.** [Existing helper](../tests/integration/saves.ts) maps 水 to `hsk1_0193`. Give it 9 of 10 independent listening successes and 2 of 6 writing successes. Expect strong listening and extra writing support. Replay the batch twice, add a traced success and an Easy flashcard rating. Independent scores stay unchanged. An imported v1 record with the same total heard count but no individual evidence remains unknown for the new estimate.

**Built, 2026-12-31** (`src/learning/`, `supabase/migrations/*_learning.sql`): events and sums, the same in the game and the database. A guest keeps the sums inside the save, under `at.learn`, and no events.

## L2. Goals, placement and catalogue

1. Ask for interface language, optional goal (everyday, travel, exam, character writing), and daily budget (5, 10, 15, 30 minutes or custom). Default to a balanced 10-minute suggestion when skipped. Allow edits without losing the current story or learned words. These are proposed defaults to pilot.
2. Offer beginners a guided start and returning learners Continue. Offer an optional short check with up to two prompts per available skill. Select known, validated content. With muted audio or unavailable writing tools leave that skill unknown. Allow skip, pause and resume. A short check is provisional. Never certify an HSK level, declare a word retained, unlock unearned story flags or force a returning learner to repeat the opening.
3. Build a small typed registry under `src/missions/` with stable mission IDs, translated titles, topic tags, referenced word IDs, practiced skills, estimated active minutes, variants, eligibility predicates, required assets, launch handler, completion condition, safe return point and a fallback. Keep the catalogue separate from Chinese word data. Reuse stage lookup and exercise eligibility. Validate every ID, prerequisite cycle, reachable return, translation and media requirement at build/test time.
4. Tag missions as required story, optional practice or challenge. Keep story order where later scenes depend on earlier events. Restrict optional missions to words already encountered unless the mission explicitly teaches the new words. Where a desired topic has no content, offer a valid general mission. Do not manufacture a translation or recording.
5. Start with three optional activities in the village after the well tutorial and one adaptive variant at the picnic. Use existing recordings, writing data and reviewed dialogue. Implement them through reusable handlers without moving or renumbering stages. Recheck [stage index](stages.md) before editing.

| Proposed mission | Eligible when | What the player does | Return |
|---|---|---|---|
| village.water.listen | Met 水, audio available, valid choices | Hear a request, select the correct object, hear a shorter request after a slip | Village hub |
| village.water.write | Met 水, stroke data available | Trace when needed, then try a separate blank prompt | Village hub |
| village.signs.read | Enough encountered sign words and distinct distractors | Match a sign to an object, then identify a misleading sign | Village hub |
| picnic.adaptive | Canonical story already reaches the picnic | Use existing fitFor to adjust speech, reading help and writing | Existing next story step |

Keep optional replays separate from the canonical well reward, chapter completion and boss flags. Never let a recommendation open the picnic early. Provide ordinary Continue and a skip option even if every optional activity is ineligible.

**Built, 2026-12-31** (`src/missions/`): "Today's practice" at the village's last step (goal, minutes, three activities, the short check, and the picnic when the story is there). It is opened by the player: nothing is asked before the story starts.

## L3. Choose and play the next route

Proposed `src/learning/recommend.ts` takes a read-only player snapshot, indexed summaries, catalogue, current day, capabilities, active route and budget. It returns ordered mission IDs, variants, target words and localized reason codes. Inject clock and randomness in tests. No network call is needed to choose.

### Selection algorithm for the pilot

1. Restore unfinished work first. A saved in-progress mission retains its targets, variant, catalog version and return checkpoint. If retired, follow an alias or return safely to the last known hub. Preserve earned evidence. Do not reroll on refresh.
2. Run existing Morning Gate logic once. Count completed gate practice toward today's budget. Avoid asking the same word and skill immediately afterward unless the learner requests another try. Skipping the gate leaves daily review available.
3. Filter candidates by story flags, introduced words, available modalities, writing assets, audio, distractors, supported variants and time. Never display answers over a live test. Keep the main story action available independently.
4. Rank eligible optional missions. Suggested first weights below are tunable. Award each bonus at most once per candidate. Tie break by longest overdue target then stable ID. Log reason codes, never private data, for debugging.

| Signal | Points |
|---|---:|
| Includes a due target from existing review queues | +40 |
| Practices a weak word and skill pair | +30 |
| Matches chosen goal | +15 |
| Provides a useful probe for an unknown skill | +10 |
| Uses a different activity from the previous one | +5 |
| Same activity just completed today | −50 |

5. Select at most three short activities within remaining time, recomputing after each selection to avoid duplicate targets and keep variety. Include a story opportunity and limit remedial repetition. If nothing fits, offer quick review or Continue. After a long absence cap the first review instead of forcing the entire overdue queue. Avoid punishing missed days.
6. Offer one recommended action, its reason, time estimate, an alternative and Continue story. Example: “You understood 水 yesterday. Try writing it from memory.” Show that message only with evidence. Keep actions reachable on small phones. Use bilingual copy, keyboard navigation and touch targets. Return focus and controls when closing a mission.
7. Persist route ID, day, algorithm and catalogue versions, ordered items, status per item, reason, estimated duration, return checkpoint and completion IDs. Persist any necessary random seed or materialized question selection. On resume revalidate availability. Rerank only unfinished future items at a safe boundary after new evidence, changed goal, explicit choice or new day. Never change the current question during play.
8. On completion commit evidence, route item and reward once. Allow rest, skip or return without losing the story. The existing skill and review systems continue to own their original counters. Never call `right()` twice for one answer.

### Required end-to-end examples

Use the same village checkpoint, met words, time budget and comparable due dates. Seed synthetic events through the normal reducer.

| Learner | First recommendation | Behavioral proof |
|---|---|---|
| A understands 水 but struggles to write it | Writing mission | Guidance fades to a blank attempt. Correct writing on later days reduces priority. |
| B writes 水 but misses spoken requests | Listening mission | Shorter request after a miss. Muting sound substitutes an eligible activity without a penalty. |
| C reads signs poorly and has strong listening and writing | Sign mission | Reading outcome changes only relevant evidence. The next story step remains reachable. |
| D has no history | Guided story or optional check | No weak label, no invented mastery, no locked start |
| E returns after months on a new phone | Recent synced checkpoint and brief review | Resumes the same route where possible. Excess overdue items remain available. |

Also show a goal change alters otherwise tied recommendations, a five-minute budget shortens the route, different accounts never share a plan, local and remote cold starts agree, and all learners can eventually reach every normal stage.

**Built, 2026-12-31** (`src/learning/recommend.ts`): the route and its reasons. The suggestion is in shadow until `VITE_SUGGESTIONS=on` ([pilot and rollout](accounts-pilot.md)).

## Checks and release

Follow [AGENTS.md](../AGENTS.md) for each change. Add focused tests as the feature lands. Keep release evidence in STATUS.md with the commit, commands, results, untested items and next ID. Use synthetic accounts and fixtures. No production saves in Git, CI logs or screenshots.

```sh
npm ci
npm run build
npm run build:single
npm run test:unit
npx playwright test tests/integration/old_saves.spec.ts tests/integration/story.spec.ts
npx playwright test tests/integration/book.spec.ts tests/integration/journey.spec.ts tests/integration/picnic.spec.ts
```

Run all additional affected browser files after the same build. Build single and trial outputs for boot, auth and isolation changes. Check the project's Playwright setup for single-file prerequisites. Run the existing full suite before release and watch Test game on main for game changes. Add a separate disposable database job for migration, RPC, RLS and concurrency tests. Keep ordinary builds and game tests free of cloud credentials. Run account integration tests against a separately served folder build at the Pages subpath with a local backend or injected fake. The offline single-file build deliberately cannot exercise live OAuth.

| Proposed test group | Must prove |
|---|---|
| storage and migration | Legacy fixtures preserved, corrupt input quarantined, future version protected, quota failure visible, repeated import safe |
| auth and isolation | Cancel, expired session, callback on Pages, two users on one phone, back button, sign-out with pending work, trial and simulated day isolation |
| sync and restore | Lost response, duplicate batch, concurrent tabs, offline divergence, interrupted restore, cold third device, branch recovery and deletion |
| learning | Multiword blame, hints, tracing, first misses, no double rewards, late events, daily boundaries, self-ratings and unknown evidence |
| routes | Deterministic selection, disabled modalities, interrupted mission, retired catalogue item, same story reachable, no answer leaks |
| usability | Vietnamese and English, keyboard and touch, desktop and small screens, real Android and iOS, slow network and airplane mode |

### Rollout and rollback

1. Release visible save health first. Then test account support in staging. Verify manually on two separate devices with a synthetic account. Play, star a word, complete a graded attempt, go offline, reconnect, restore elsewhere and compare the persisted fields. Repeat after removing the first browser's cache **only after** independent cloud confirmation on the synthetic account.
2. Pilot accounts before activating recommendations. Measure checkpoint bytes, sync latency, queued work age, error and conflict rate, database growth per active learner and restore success. Test representative early and late saves. Load-test a disposable environment at the expected pilot concurrency. Set capacity alerts from measured usage. Avoid sending entire event history on every save.
3. Run recommendations in shadow mode first. Compare chosen missions with actual eligibility. Then enable the small catalogue for a pilot. Measure first-session completion, seven-day unaided recall by skill, skips, return rate and repeated failures. Track attempt counts alongside percentages. Check whether people can explain why a mission was suggested. Tune weights only after reviewing evidence.
4. Block wider release for any account leak, unexplained missing progress, false cloud confirmation, duplicate scored event, inaccessible story stage or failed restore. Disable recommendations independently and return to the normal story. If sync is unhealthy, pause uploads, preserve outboxes, show pending status and maintain compatible reads. Never roll back to a client that overwrites a newer schema or exposes account state to guests.
5. Document unresolved risks and the exact production configuration still needed. Keep real account creation, provider setup, production migrations and release dates separate from code completion. A plan or a green mock suite alone does not prove that cloud recovery works.

**L4, 2026-12-31**: the [pilot and rollout page](accounts-pilot.md), `supabase/pilot.sql` and `tools/accounts/load.mjs` are ready. The pilot itself has not been run.

### Handoff template

```text
Task ID and commit
Files changed and data/schema versions
Checks run and results, including the main workflow
Player steps to reproduce from the title
Failure cases verified and recovery procedure
Remaining live or manual checks
Next available task and shared files to coordinate
```

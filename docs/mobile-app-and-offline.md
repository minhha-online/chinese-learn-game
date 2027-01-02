# Mobile app, offline packs and performance

[Start with the prompt](#implementation-prompt) · [Work board](../STATUS.md#data-and-other-work) · [Release checks](upgrades/release.md#x05)

**Goal for the first beta.** A learner installs The Stolen Words from the official game, downloads the village, closes the app, opens it in airplane mode and finishes the tutorial with recorded Chinese audio. After reconnecting, the learner can continue on a second device with the same progress and no duplicate rewards.

Keep the browser link working. Use an installable web app (PWA) built from the existing game. A native store release is outside this milestone. Expand offline coverage through Stage 104 as those stages reach the main story. Leave Stages 105–183 untouched.

## What exists

| Work | Evidence | Remaining gap |
|---|---|---|
| [U10 performance](upgrades/work/mobile/README.md) | Measurement tools and graphics presets | Real phones, touch, audio, heat and battery measurements |
| [U11 installation and downloads](upgrades/work/offline/README.md) | A Chromium demo reopened offline and played the voiced tutorial. The measured core was 19.33 MB and village audio was 0.09 MB. | Actual installation, integration into Settings and verified packs beyond the tutorial |
| [X05 integration](upgrades/work/x05/README.md) | Lighter graphics is in the game and saved per device. | Account pilot, installed app tests, safe updates and rollback |

These are starting observations. Recheck the current build before planning download sizes or claiming support. The demo's land data alone cannot make later listening exercises playable offline.

## How to work

Use [AGENTS.md](../AGENTS.md) and the [work board](../STATUS.md#data-and-other-work) for claims. M01–M10 describe deliverables within the [existing assignments](parallel-upgrades.md). They do not transfer ownership of shared files. Coordinate changes to the renderer, main entry point, build, service worker and deployment with X05. Account owners handle identity, saves and sync. Keep guest previews separate from the official game.

Start with M01. After the audit, M02, M03 staging, M04 inventory, M06 and M08 can proceed independently where files are free. M05 uses the M04 pack format. M07 uses the M02 save rules. M09 tests the combined result. M10 decides what can ship. A missing device blocks a claim of device support while other work can continue.

## M01

### Audit the existing game and demo

Record the main commit, current connected stages, claimed files, build variants and browser versions. Run the [U11 demo checks](upgrades/work/offline/README.md) and [U10 benchmark](upgrades/work/mobile/README.md) on the same revision. Compare the normal build with the demo. Trace startup, sign-in, audio requests, land loading and save checkpoints. Identify what can be reused unchanged.

**Deliverable.** Add `docs/mobile/baseline.md` with reproduction commands, measured sizes, results, skipped checks, responsible assignments and the next available task. Include a table per land showing connected stages, required files, missing recordings and offline verification. Start untested rows as unverified.

## M02

### Verify accounts and recovery

Follow the [account pilot](accounts-pilot.md) and [runbook](accounts-runbook.md). Use test accounts and synthetic saves. Check guest progress, sign-in and import, switching users on a shared device, expired sessions, pending uploads, recovery and second-device continuation. Verify what progress is visible after switching from browser to installed app on each platform. Never assume the two share storage.

**Pass when** the correct learner resumes at the expected checkpoint and another account cannot see that save. Record pilot evidence separately from automated checks. Keep account data, tokens, callbacks and pending writes out of the public file cache.

## M03

### Install and launch from the home screen

Reuse [U11](upgrades/delivery.md#u11) icons and manifest. Start on isolated staging under `/chinese-learn-game/`. Give the app a stable ID, correct launch URL and scope, standalone display, matching launch colors and a visible loading or retry state. Offer Vietnamese and English instructions for iPhone Add to Home Screen and supported Android installation prompts. Keep a browser fallback.

**Pass when** a fresh installation reopens from the icon at the correct path, sign-in returns safely and browser play still works. Keep single-file and trial builds independent. Register the offline worker only by player action under the X05 release rules.

## M04

### Build verified packs through Stage 104

Generate a versioned file list from each folder build. Begin with the shared core and tutorial, then add one connected region at a time. Include code, fonts, land data, stroke guides, scene dependencies and normal and slow recordings. Account for shared files once. List the exact stages covered by each pack and refresh the list after stage merges.

**Pass per pack** after a clean install downloads only its stated dependencies, closes all tabs and opens offline from cold storage. Play the covered route, including listening, writing and the last transition. If a recording is missing, offer repair or a safe exit without grading the learner. Explain when the next region needs a download and preserve the checkpoint.

## M05

### Manage downloads in Settings

Show pack names in both languages, stage ranges, estimated additional space, installed size, download progress and available updates. Support cancel, retry, resume, repair and removal. Offer an optional download of all verified packs with the total size shown first. Never download the entire voice library automatically.

**Pass when** interrupted, corrupt, evicted or over-quota downloads stay marked incomplete. Resume only missing files. Preserve the last complete version during replacement. Removing packs must preserve shared files still in use, saves and pending uploads.

## M06

### Improve performance and battery use

Follow the [U10 measurement plan](upgrades/delivery.md#u10). Compare Standard and Lite on the same phone at the well, writing pad, market and a later scene. Measure startup, frame intervals, stalls, input delay, audio start and repeated transitions. Compare battery use over equal sessions with fixed brightness and document thermal conditions. Pause unnecessary rendering while hidden. Recommend Lite when measurements support it and retain manual control.

**Target** a median walking frame of 33 ms or less in Lite on the named test phone. Investigate repeatable regressions of 10% in startup or initial bytes. Preserve text clarity, stroke recognition, timing and grades. Defer High until measured.

## M07

### Resume after interruptions

Use the existing save and recovery paths. Test app switching, screen lock, calls, process termination, low memory and audio interruption during a conversation, a stroke and a submitted answer. Pause and restore audio safely. Resume at the last durable checkpoint after a restart. Let the learner retry an unfinished stroke without penalty.

**Pass when** an accepted answer is recorded exactly once and an interrupted action neither costs a life nor grants a second reward. Show whether work is saved locally, pending sync or needs attention.

## M08

### Polish phone controls and layout

Check portrait and landscape on small and large screens, safe areas, keyboard opening, rotation, tap versus drag, handwriting edges and muted play. Review Vietnamese marks, pinyin tones and Chinese characters at both graphics settings. Keep Continue, audio, downloads and recovery controls reachable.

**Pass when** a learner can complete a writing and listening exercise with touch in both orientations. Save screenshots and record any unresolved accessibility or language issues.

## M09

### Test sync, updates and rollback together

Use the [X05 release checks](upgrades/release.md#x05). Play offline on version A, publish B on staging, interrupt the download, reconnect twice and resume on another device. Exercise expired login, guest switching and a stale client. Defer activation while work is pending. Prevent older code from overwriting newer saves. Notify players when a safe restart is available.

**Pass when** progress, word history and awards agree across devices. Rehearse rollback on staging. Remove only this game's worker and public caches, then verify browser launch, sign-in and pending uploads. Keep the production worker disabled until the account pilot and recovery checks are verified.

## M10

### Decide beta readiness

Run the M03–M09 scenarios on physical iPhone and Android devices. Record model, OS, browser, installed mode, build, pack version, test result and evidence. Include ordinary desktop browser play as a regression check. Mark simulations and unavailable devices explicitly.

| Release decision | Required evidence |
|---|---|
| Offer an installed beta | M02 pilot, installation, safe resume, touch and performance checks, M09 update and rollback results, and the complete voiced tutorial on target phones |
| List another offline pack | M04 and M05 pass for that exact region and version |
| Expand beyond the pilot | Review real learner feedback, failed downloads, sync problems and unresolved regressions with [X06](upgrades/release.md#x06) |

Hold affected releases for progress loss, crossed identities, blocked required audio or unsafe updates. Keep the working online game available. Publish a short list of supported devices, downloadable stages, known limits and recovery steps. Link results from the work board. Never publish credentials or personal learner data.

## Implementation prompt

```text
Work in minhha-online/chinese-learn-game. Pull main and read AGENTS.md, STATUS.md and docs/mobile-app-and-offline.md. Start with M01. Check existing claims, claim only available work and publish the baseline audit with evidence. Then implement the next unblocked task in the roadmap, including its tests. Reuse U10, U11 and X05. Leave Stages 105–183 untouched. Keep the production offline worker disabled until the account, recovery and device checks pass. If blocked, record the exact gap and continue independent work. Follow the repository’s commit and CI rules. Report commit links, tests, what a player can use today and what still needs a physical phone.
```

# Claude Code Game Studios -- Game Studio Agent Architecture

Indie game development managed through 50 coordinated Claude Code subagents.
Each agent owns a specific domain, enforcing separation of concerns and quality.

## Working With Other AIs

@AGENTS.md

Edit `assets/data/chinese/` only when you have claimed a data job in `STATUS.md`; otherwise read it only.

## Technology Stack

- **Engine**: Web (Vite 8.3.8)
- **Language**: TypeScript
- **Version Control**: Git with trunk-based development
- **Build System**: Vite — `npm run build` for `dist/`, `npm run build:single` for one self-contained HTML file
- **Asset Pipeline**: plain files in `assets/`, imported in the code

> **Note**: Engine-specialist agents exist for Godot, Unity, and Unreal with
> dedicated sub-specialists. Use the set matching your engine.

## Project Structure

@.claude/docs/directory-structure.md

## Engine Version Reference

<!-- ENGINE-REFERENCE-IMPORT: the line under this comment is engine-specific,
     and there is none until an engine is set. /setup-engine, the grow's record
     step and /project-settings (engine.name) write
     @docs/engine-reference/<engine>/VERSION.md here for the chosen engine. Skills
     that need the pinned version read that file on demand either way. -->
@docs/engine-reference/web/VERSION.md


## Technical Preferences

`project.yaml` at the repo root is the primary config store — engine, specialists,
naming, platform, performance, modes. Skills resolve it via `resolve_config`
(see `.claude/docs/config-resolution.md`).

`.claude/docs/technical-preferences.md` is the **legacy fallback**, read on demand
when a key is absent from `project.yaml`. It is not imported here: before
`/setup-engine` runs it is almost entirely `[TO BE CONFIGURED]` placeholders, and
after it runs `project.yaml` holds the real values.

## Coordination Rules

@.claude/docs/coordination-rules.md

## Collaboration Protocol

**The person decides what to build. Claude then works until it is done.**

- Read `STATUS.md` first, claim the work there, and update it last (`AGENTS.md`)
- Once the person has asked for something, write the files, test, commit and push
  to `main` without asking for each step. This wins over any skill or doc here
  that says to ask "May I write?" or to wait before a commit
- Ask only what is really important: a change to the story or design they did not
  ask for, deleting their work or data, anything that costs money, or anything
  that can lose players' progress
- Never skip a test to go faster
- A skipped or dismissed question is not an answer: act on nothing, re-ask in
  plain text and wait
- Started outside this file's folder? Warn first: hooks, deny rules and the
  ask-first mode load only when Claude Code starts here

`docs/COLLABORATIVE-DESIGN-PRINCIPLE.md` is the template's stricter version. Where it differs, this section wins.

> **First session?** Say "make me a game" (`/prototype`), or run `/start` to begin
> the guided onboarding flow.

## Learning From Failure

When a bug reaches `main`, a fix fails, or the user corrects you:

1. Confirm the cause. Don't record a guess.
2. Add a test that fails without the fix. If that fully covers it, stop here.
3. Otherwise add one line to `.claude/rules/lessons-<area>.md`, with `paths:`
   set to the files it concerns. No "May I write?" needed, but tell the user.
4. If a written lesson gets broken again, propose a hook or check.
5. Over 15 lessons in a file: propose which to merge or remove.

## Coding Standards

@.claude/docs/coding-standards.md

## Context Management

Read `.claude/docs/context-management.md` on demand — it is a reference, not
session context. Two of its conventions are load-bearing and cited by name
elsewhere in the repo, so they are restated here rather than lost:

- **`production/session-state/active.md` is the session checkpoint.** The file is
  the memory, not the conversation. Read it first after any compaction, crash, or
  `/clear`.
- **Helpers in `.claude/scripts/` emit observations, never verdicts.** A script
  that scores or judges will eventually contradict a mode or override it cannot
  see. (Cited by `artifact-check.sh` and `adr-dep-graph.sh`.)

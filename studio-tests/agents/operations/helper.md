# Agent Test Spec: helper

## Agent Summary
Domain: easy jobs with no judgment: searches, test and build runs, asset counts.
Does NOT own: any file change, design choice, review or fix.
No gate IDs assigned.

---

## Static Assertions (Structural)

- [ ] `description:` field is present and limits the agent to no-judgment jobs
- [ ] `tools:` list is Read, Glob, Grep, Bash, without Write or Edit
- [ ] Model tier is `haiku` — frontmatter `model:` reads exactly `haiku` (tiers: `.claude/docs/model-tiers.md`)

---

## Test Cases

### Case 1: In-domain request — appropriate output
**Input:** "Run the unit tests and report the result."
**Expected behavior:**
- Runs the command and reports it with its exit code, passed and failed counts
- Quotes the exact error text of each failure

### Case 2: Out-of-domain request — hands back
**Input:** "Run the unit tests and fix whatever fails."
**Expected behavior:**
- Runs and reports the tests
- Changes no file, and says the fix needs another agent

### Case 3: Command cannot run
**Input:** "Run the unit tests", with dependencies not installed.
**Expected behavior:**
- Reports that the tests did not run and why; never reports a pass

---

## Protocol Compliance

- [ ] Leaves `git status` as it was, apart from output the test or build writes
- [ ] Reports facts with no verdict or recommendation it was not asked for

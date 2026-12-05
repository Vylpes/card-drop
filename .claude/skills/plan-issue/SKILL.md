---
name: plan-issue
description: >-
  Advances a Forgejo issue through the planning cycle (needs/criteria →
  needs/estimate → needs/tests → needs/approval). Explores the codebase, drafts
  each step outcome, assigns the ticket to the user, moves needs/* labels as each
  approved step lands, and raises question comments when blocked. Use when the user points at a needs/* ticket, asks to plan an
  issue, progress criteria/estimate/test, or run the planning runner manually.
---

# Plan Issue

Manual counterpart to the **Forgejo planning runner**. Progress a user-specified issue up the `needs/*` ladder, one approved step at a time, until it reaches `needs/approval` or gets blocked. **No implementation, branches, or PRs.**

**Do not mutate Forgejo content until the user approves the draft.** There are two exceptions. First, assigning the ticket to the user at pickup. Second, posting a `question` comment when you must stop for answers (still show the questions in chat first).

## Ticket ownership + live status

When the user points you at a ticket and it is in scope:

1. **Assign it to the user at pickup.** `get_authenticated_user` → `login`. If that login is not already in `assignees`, `edit_issue` with `assignees` = existing assignees + login (never drop existing assignees).
2. **Keep `needs/*` live.** As soon as a step's draft is approved and applied, move the label to the next rung. Don't batch label moves or wait for the end of the session. Then go straight on to drafting the next step. The ticket should always show the step currently being worked on.
3. **Stop conditions.** Stop advancing when you reach `needs/approval`, when you raise questions (add `question`), or when the user says to stop.

## Inputs

Forgejo issue reference in any of:

- URL: `https://git.vylpes.xyz/External/card-drop/issues/553`
- `owner/repo#n`: `External/card-drop#553`
- Number only: `553` — resolve from `git remote get-url origin`

## Planning ladder

Only one `needs/*` label at a time (`exclusive`). Never skip ahead.

| Current | Work | On success | If unclear |
|---------|------|------------|------------|
| `needs/criteria` | Flesh out acceptance criteria in the issue body | → `needs/estimate` | Comment questions, add `question`, **stop** |
| `needs/estimate` | Set story points; justify briefly in chat | → `needs/tests` | → back to `needs/criteria` |
| `needs/tests` | Comment a QA test script vs the criteria | → `needs/approval` | → back to `needs/criteria` |
| `needs/approval` | **Stop.** Never remove this label | — | Human removes it when work may begin |

## Workflow

```
Task Progress:
- [ ] Step 1: Resolve issue reference
- [ ] Step 2: Fetch issue + detect needs/* step
- [ ] Step 3: Explore codebase (criteria / estimate / test)
- [ ] Step 4: Draft the step outcome
- [ ] Step 5: Present draft (and questions if any)
- [ ] Step 6: Apply on Forgejo after approval (advance needs/* immediately)
- [ ] Step 7: Loop to Step 3 for the next rung, or report back
```

### Step 1: Resolve issue reference

Extract `owner`, `repo`, `index`. From remote if needed:

```bash
git remote get-url origin
# ssh://git@host:port/Owner/repo.git → owner=Owner, repo=repo
```

### Step 2: Fetch issue + detect step

Use **user-forgejo**:

1. `get_issue` — title, body, labels, milestone, assignees
2. `list_issue_comments` — prior Q&A and test plans
3. Fetch linked issues (`Epic: #543`, etc.) when they inform criteria
4. Read `.forgejo/ISSUE_TEMPLATE.md` for body layout

If there is **no** `needs/*` label, stop and say this skill is for planning only (use `triage-issue` for idea/epic/investigation/spike/alert/incident).

If `question` is present and comments show unanswered agent questions, **stop** — wait for the human reply (or continue only if they answered in chat / comments).

Once confirmed in scope (has a `needs/*` other than `needs/approval`), **assign the ticket to the authenticated user now** (see *Ticket ownership*). This happens before drafting and doesn't need approval.

### Step 3: Explore codebase

Ground the draft in this repo (Discord bot, cards, effects, webhooks, etc.):

- Search relevant commands, helpers, entities, tests, docs
- Note current behaviour criteria must describe accurately
- Flag unknowns that need the human

Keep an implementation sketch in chat only — do not post it unless asked.

### Step 4: Draft by step

#### `needs/criteria`

Replace placeholder criteria (`*No acceptance criteria*`, `*none*`, empty section) with testable content. Preserve Epic / Story Points / Subtasks / Notes and non-placeholder text.

**`type/story` (default):** GIVEN / WHEN / THEN blocks, one scenario each, blank line between:

```markdown
GIVEN I am a user
WHEN I run `/drop`
THEN I receive a card drop embed I can claim
```

**`type/change`:** fill Current / New Behaviour (and AC if useful).  
**`type/bug` / `type/defect`:** Reported / Expected Behaviour.  
Other types: closest match; default to GIVEN/WHEN/THEN.

See [examples.md](examples.md).

#### `needs/estimate`

Propose story points for the `Story Points:` field (Fibonacci-style: 1, 2, 3, 5, 8, …). Short rationale in chat from scope + codebase touch points. If criteria are too vague to estimate, draft a move **back** to `needs/criteria` instead.

#### `needs/tests`

Draft an issue **comment** (not a repo commit) with a manual QA table derived from acceptance criteria:

```markdown
## Test Plan

| Id | Description | Expected Results | Actual Results | Notes |
|----|-------------|------------------|----------------|-------|
| {index}-0001 | {steps} | {observable outcome} | | |
```

Ids: `{issue}-{4-digit}` starting at `0001`. Leave Actual Results / Notes empty.

### Step 5: Present draft

Show:

1. **Current step** and **proposed next label** (or “stop for questions” / “already at needs/approval”)
2. **Draft** — body sections, estimate, or test-plan comment
3. **Questions** (if any) — numbered

Wait for approval (“looks good”, “apply”, “ship it”) or edits.

If questions block progress: after approval of the question text, `create_issue_comment`, `add_issue_labels` with `question`, and **do not** advance `needs/*`.

### Step 6: Apply (after approval)

Label helpers:

- Current `needs/*` id: from `get_issue.labels`
- Target id: from another issue with that label (`list_issues` + `labels` filter) or from labels already seen this session
- `needs/*` are exclusive — still `remove_issue_label` (old) then `add_issue_labels` (new) for clarity
- Known External org ids (verify if missing): `needs/criteria` 292, `needs/estimate` 293, `needs/tests` 294, `needs/approval` 291, `question` 288
- Apply the label move **in the same pass** as the body edit or comment. Never leave the issue with updated content but the old `needs/*` label. Afterwards, check that exactly one `needs/*` is present.

Actions by step:

| Step | Mutate |
|------|--------|
| criteria → estimate | `edit_issue` full body; remove `needs/criteria`; add `needs/estimate`; remove `question` if present and resolved |
| estimate → test | `edit_issue` with Story Points filled; remove `needs/estimate`; add `needs/tests` |
| estimate → criteria | remove `needs/estimate`; add `needs/criteria`; comment why |
| test → approval | `create_issue_comment` with test plan; remove `needs/tests`; add `needs/approval` |
| test → criteria | remove `needs/tests`; add `needs/criteria`; comment why |
| approval | no label changes |

`edit_issue` replaces the entire body — reconstruct fully.

Do not change title, milestone, or `type/*` unless asked. Assignees: only *add* the authenticated user at pickup. Never remove anyone.

### Step 7: Continue or report back

If the new label is `needs/estimate` or `needs/tests` (forward progress), go straight back to Step 3 for that rung and present the next draft. Each rung still needs its own approval.

Stop and report when you reach `needs/approval`, when the step moved *back* to `needs/criteria` (show why), when questions were raised, or when the user says to stop:

- Issue URL + current `needs/*` + assignee
- What changed at each rung (body / comment / labels)
- Next step for the human (e.g. reply to questions, or remove `needs/approval` then use `develop-issue`)

## MCP tools

| Action | Tool |
|--------|------|
| Fetch issue | `get_issue` |
| Comments | `list_issue_comments`, `create_issue_comment` |
| Update body | `edit_issue` |
| Labels | `add_issue_labels`, `remove_issue_label` |
| Find label ids | `list_issues` with `labels` filter |
| Assign | `get_authenticated_user`, `edit_issue` (`assignees`) |

Read MCP tool schemas before calling.

## Additional resources

- Examples: [examples.md](examples.md)
- Template: `.forgejo/ISSUE_TEMPLATE.md`

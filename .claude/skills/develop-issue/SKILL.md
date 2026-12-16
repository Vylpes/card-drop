---
name: develop-issue
description: >-
  Implements an approved Forgejo issue through the development cycle (step/todo →
  step/doing → step/review → step/testing → step/uat): branches from release/hotfix
  into feature/*, assigns the ticket to the user, codes against acceptance criteria,
  opens a WIP PR, and moves step/* labels live as work progresses. Use when the
  user points at a bug/defect/dependencies/story/change ticket, asks to develop/implement an issue, or run the development runner manually.
---

# Develop Issue

Manual counterpart to the **Forgejo development runner**. Work **one** user-specified implementable issue through `step/*`. **Do not merge PRs.**

Unlike `plan-issue` / `triage-issue`, this skill **implements** — move labels and open the PR as you go. Stop and ask only when blocked or at human-owned steps (`step/review` waiting on approval, `step/uat`).

## Inputs

Forgejo issue reference in any of:

- URL: `https://git.vylpes.xyz/External/card-drop/issues/528`
- `owner/repo#n`: `External/card-drop#528`
- Number only: `528` — resolve from `git remote get-url origin`

## In scope

Only when there is **no** `needs/*` label and the issue has one of:

| Label | Behaviour |
|-------|-----------|
| `type/bug` | Debug and fix |
| `type/defect` | Fix fallen-out-of-QA work from a parent story/change |
| `type/dependencies` | Dependency upgrades / resolution fixes |
| `type/story` | Implement the story |
| `type/change` | Implement the change |

**Skip / redirect:**

- Any `needs/*` → use `plan-issue`
- `type/idea` / `type/epic` / `type/investigation` / `type/spike` / `type/alert` / `type/incident` → use `triage-issue`
- `type/admin` → ignore (time logging)
- `blocked` with unanswered blockers → stop until the human clears it (or answers in chat/comments)
- `step/uat` → **stop**; human owns UAT (close or comment + move back to `step/todo`)

If there is no `step/*` but the type is in scope and planning is done (no `needs/*`), treat as **`step/todo`** and add that label when picking up.

## Ticket ownership + live status

When the user points you at a ticket and it is in scope:

1. **Assign it to the user.** `get_authenticated_user` → `login`. If that login is not already in `assignees`, `edit_issue` with `assignees` = existing assignees + login (never drop existing assignees). Do this at pickup, before any code changes.
2. **Keep `step/*` live.** Update the label **at the moment** each transition happens (pickup, PR ready, test pass/fail, blocked). Don't save label changes for the end of the session. The ticket should always show what is actually happening right now.
3. **Confirm each change.** After each label change, check the result of `add_issue_labels` (or `get_issue`) to be sure exactly one `step/*` is present.

## Development ladder

Only one `step/*` label at a time (`exclusive`).

| Current | Work | On success | If stuck |
|---------|------|------------|----------|
| `step/todo` | Pick up; start implementation | → `step/doing` | Comment, add `blocked`, **stop** |
| `step/doing` | Implement on `feature/*`; open/update WIP PR | → `step/review` when ready for human | Comment, add `blocked`, **stop** |
| `step/review` | Self-check WIP; mark PR **ready** for human. **Never approve your own PR.** | Human advances the issue | Fix on branch; keep WIP if not ready |
| `step/testing` | Run project checks + issue test plan vs criteria | Pass → `step/uat`; fail → `step/todo` + failure notes comment | — |
| `step/uat` | **Stop.** Leave for human | — | Human closes or sends back to `step/todo` |

## Workflow

```
Task Progress:
- [ ] Step 1: Resolve issue reference
- [ ] Step 2: Fetch issue + confirm developable
- [ ] Step 3: Choose base branch + create/use feature/* branch
- [ ] Step 4: Implement (criteria + codebase)
- [ ] Step 5: Verify (lint/test/build as appropriate)
- [ ] Step 6: Open or update WIP PR; advance step/*
- [ ] Step 7: Report back
```

### Step 1: Resolve issue reference

Extract `owner`, `repo`, `index`. From remote if needed:

```bash
git remote get-url origin
# ssh://git@host:port/Owner/repo.git → owner=Owner, repo=repo
```

### Step 2: Fetch issue + confirm

Use **user-forgejo**:

1. `get_issue` — title, body, labels, milestone, assignees
2. `list_issue_comments` — test plans, prior failure notes, Q&A
3. Fetch linked parents (`Epic: #543`, `Parent: #531`) when they constrain scope
4. Find an existing PR for this issue (`list_pull_requests` / search title `#{index}` / `feature/{index}-*`)

Redirect if out of scope (see above). If criteria are missing or the work is unclear after reading body + comments: comment, add `blocked`, **stop** — do not invent scope.

Once confirmed in scope, **pick up immediately**: assign the ticket to the authenticated user (see *Ticket ownership*), and if the current label is `step/todo` (or no `step/*`), move it to `step/doing` now, before branching. If you are resuming at `step/doing` or `step/testing`, leave the label as it is and just make sure the ticket is assigned.

### Step 3: Branching

| Situation | Base | Working branch |
|-----------|------|----------------|
| Normal work | Matching `release/*` for the issue milestone (e.g. milestone `0.12.0` → `release/0.12.0`) | `feature/{index}-{short-slug}` |
| Hotfix (`x.y.*` patch / `hotfix/*` line) | Matching `hotfix/*` | `feature/{index}-{short-slug}` |
| A `feature/*` branch for this issue already exists | Use that branch; do not rename | — |

```bash
git fetch origin
git checkout -B feature/{index}-{short-slug} origin/release/X.Y.Z   # or hotfix/*
```

- Prefer the milestone’s release line; if unclear, ask once or use the repo’s current release branch the issue targets.
- One issue per branch. Do not mix unrelated tickets.
- Push with `-u` when opening/updating the PR.

### Step 4: Implement

1. Confirm the issue is already on `step/doing` (set in Step 2). If you get blocked partway through, comment, add `blocked`, and stop at once. Leave `step/doing` in place.
2. Implement against acceptance criteria / reported vs expected behaviour.
3. Follow repo patterns (`docs/development.md`, registry, tests under `tests/`, CHANGELOG when user-facing).
4. Keep scope tight — no drive-by refactors.
5. Commit when the user asks, or when needed to push a WIP PR; follow repo commit style. Never push `--force` to shared release branches.

### Step 5: Verify

Run what the change warrants (typically):

```bash
yarn lint
yarn test
yarn build
```

For `step/testing`, also walk the issue’s QA test-plan comment (from planning) and note pass/fail in an issue comment. Then move the label straight away: pass → `step/uat`, fail → `step/todo`.

### Step 6: PR + labels

**PR**

- Head: `feature/{index}-{short-slug}` → base: the `release/*` or `hotfix/*` used
- Title: concise; include `(#{index})`
- Body: use `.forgejo/PULL_REQUEST_TEMPLATE.md`; summarize changes + how tested
- **Never auto-close the ticket.** The issue must stay open after merge so it can go through `step/testing` and `step/uat`. Link it with a non-closing reference such as `Refs #{index}`. Never put a closing keyword before the issue number, in the title, body or commit messages. Forgejo's closing keywords are `close`, `closes`, `closed`, `fix`, `fixes`, `fixed`, `resolve`, `resolves` and `resolved`, in any case. The PR template's `Fixes # (issue)` line must be **replaced** with `Refs #{index}`, not filled in.
- Open as **draft / WIP** while in `step/doing`
- When moving to `step/review`: mark the PR **ready** (undraft). Self-review in chat/PR description; **do not** submit an Approve review on your own PR
- **Do not set a milestone on the PR.** Only issues are milestoned; leave the PR's `milestone` unset on create and edit (don't copy it from the issue)
- `create_pull_request` / `edit_pull_request` via **user-forgejo**; do not merge

**Labels** (`step/*` exclusive — remove then add):

| Transition | Mutate |
|------------|--------|
| pickup | assign to authenticated user; remove `step/todo` (if present); add `step/doing`; remove `blocked` if unblocking |
| ready for human | right after the PR is undrafted: remove `step/doing`; add `step/review` |
| test pass | remove `step/testing`; add `step/uat` |
| test fail | remove `step/testing`; add `step/todo`; comment failure notes |
| unclear work | keep or set `step/todo` / `step/doing` as appropriate; add `blocked`; comment |

Resolve label ids from `get_issue.labels` or `list_issues` + `labels` filter. Known External org ids (verify if missing): `step/todo` 319, `step/doing` 316, `step/review` 317, `step/testing` 318, `step/uat` 320, `blocked` 290.

Do not change `type/*`, milestone, or title unless asked. Assignees: only *add* the authenticated user. Never remove anyone. Do not remove `needs/approval` (planning owns that; develop issues should not have `needs/*`).

### Step 7: Report back

- Issue URL + current `step/*`
- Branch name + PR URL
- What was implemented / verified
- What the human must do next (approve PR, move `step/review` → `step/testing`, UAT, or answer a blocker)

## MCP tools

| Action | Tool |
|--------|------|
| Fetch issue | `get_issue`, `list_issue_comments` |
| Comment | `create_issue_comment` |
| Labels | `add_issue_labels`, `remove_issue_label` |
| Assign | `get_authenticated_user`, `edit_issue` (`assignees`) |
| PRs | `create_pull_request`, `edit_pull_request`, `get_pull_request`, `list_pull_requests` |

Read MCP tool schemas before calling. Git for branch/commit/push; Forgejo MCP for issue/PR metadata.

## Additional resources

- Examples: [examples.md](examples.md)
- PR template: `.forgejo/PULL_REQUEST_TEMPLATE.md`
- Dev patterns: `docs/development.md`
- Planning: `.claude/skills/plan-issue/SKILL.md`
- Triage: `.claude/skills/triage-issue/SKILL.md`
- Human PR review (not your own Approve): `.claude/skills/review-pr/SKILL.md`

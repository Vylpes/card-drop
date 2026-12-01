---
name: develop-issue
description: >-
  Implements an approved Forgejo issue through the development cycle (step/todo →
  step/doing → step/review → step/test → step/uat): branches from release/hotfix
  into cursor/*, codes against acceptance criteria, opens a WIP PR, and advances
  step/* labels. Use when the user points at a bug/defect/dependencies/story/change
  ticket, asks to develop/implement an issue, or run the development runner manually.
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

## Development ladder

Only one `step/*` label at a time (`exclusive`).

| Current | Work | On success | If stuck |
|---------|------|------------|----------|
| `step/todo` | Pick up; start implementation | → `step/doing` | Comment, add `blocked`, **stop** |
| `step/doing` | Implement on `cursor/*`; open/update WIP PR | → `step/review` when ready for human | Comment, add `blocked`, **stop** |
| `step/review` | Self-check WIP; mark PR **ready** for human. **Never approve your own PR.** | Human advances the issue | Fix on branch; keep WIP if not ready |
| `step/test` | Run project checks + issue test plan vs criteria | Pass → `step/uat`; fail → `step/todo` + failure notes comment | — |
| `step/uat` | **Stop.** Leave for human | — | Human closes or sends back to `step/todo` |

## Workflow

```
Task Progress:
- [ ] Step 1: Resolve issue reference
- [ ] Step 2: Fetch issue + confirm developable
- [ ] Step 3: Choose base branch + create/use cursor/* branch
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
4. Find an existing PR for this issue (`list_pull_requests` / search title `#{index}` / `cursor/{index}-*`)

Redirect if out of scope (see above). If criteria are missing or the work is unclear after reading body + comments: comment, add `blocked`, **stop** — do not invent scope.

### Step 3: Branching

| Situation | Base | Working branch |
|-----------|------|----------------|
| Normal work | Matching `release/*` for the issue milestone (e.g. milestone `0.12.0` → `release/0.12.0`) | `cursor/{index}-{short-slug}` |
| Hotfix (`x.y.*` patch / `hotfix/*` line) | Matching `hotfix/*` | `cursor/{index}-{short-slug}` |
| Human branch already exists as `feature/*` | Use that branch; do not rename | — |

```bash
git fetch origin
git checkout -B cursor/{index}-{short-slug} origin/release/X.Y.Z   # or hotfix/*
```

- Prefer the milestone’s release line; if unclear, ask once or use the repo’s current release branch the issue targets.
- One issue per branch. Do not mix unrelated tickets.
- Push with `-u` when opening/updating the PR.

### Step 4: Implement

1. Move `step/todo` → `step/doing` when starting (remove old exclusive `step/*`, add new).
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

For `step/test`, also walk the issue’s QA test-plan comment (from planning) and note pass/fail in an issue comment.

### Step 6: PR + labels

**PR**

- Head: `cursor/{index}-{short-slug}` → base: the `release/*` or `hotfix/*` used
- Title: concise; include `(#{index})` or `Fixes #{index}` per project habit
- Body: use `.forgejo/PULL_REQUEST_TEMPLATE.md`; link the issue; summarize changes + how tested
- Open as **draft / WIP** while in `step/doing`
- When moving to `step/review`: mark the PR **ready** (undraft). Self-review in chat/PR description; **do not** submit an Approve review on your own PR
- `create_pull_request` / `edit_pull_request` via **user-forgejo**; do not merge

**Labels** (`step/*` exclusive — remove then add):

| Transition | Mutate |
|------------|--------|
| pickup | remove `step/todo` (or add if missing); add `step/doing`; remove `blocked` if unblocking |
| ready for human | remove `step/doing`; add `step/review` |
| test pass | remove `step/test`; add `step/uat` |
| test fail | remove `step/test`; add `step/todo`; comment failure notes |
| unclear work | keep or set `step/todo` / `step/doing` as appropriate; add `blocked`; comment |

Resolve label ids from `get_issue.labels` or `list_issues` + `labels` filter. Known External ids (verify if missing): `step/todo` 319, `step/uat` 320, `blocked` 290.

Do not change `type/*`, milestone, or title unless asked. Do not remove `needs/approval` (planning owns that; develop issues should not have `needs/*`).

### Step 7: Report back

- Issue URL + current `step/*`
- Branch name + PR URL
- What was implemented / verified
- What the human must do next (approve PR, move `step/review` → `step/test`, UAT, or answer a blocker)

## MCP tools

| Action | Tool |
|--------|------|
| Fetch issue | `get_issue`, `list_issue_comments` |
| Comment | `create_issue_comment` |
| Labels | `add_issue_labels`, `remove_issue_label` |
| PRs | `create_pull_request`, `edit_pull_request`, `get_pull_request`, `list_pull_requests` |

Read MCP tool schemas before calling. Git for branch/commit/push; Forgejo MCP for issue/PR metadata.

## Additional resources

- Examples: [examples.md](examples.md)
- PR template: `.forgejo/PULL_REQUEST_TEMPLATE.md`
- Dev patterns: `docs/development.md`
- Planning: `.cursor/skills/plan-issue/SKILL.md`
- Triage: `.cursor/skills/triage-issue/SKILL.md`
- Human PR review (not your own Approve): `.cursor/skills/review-pr/SKILL.md`

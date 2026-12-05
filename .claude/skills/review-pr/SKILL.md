---
name: review-pr
description: >-
  Reviews a Forgejo pull request: loads details and diff, drafts an Approve or
  Request changes verdict (major blockers only), and submits the review after
  approval. Use when the user points at a PR, asks for a code review, or to run
  the PR review runner manually.
---

# Review PR

Manual counterpart to the **Forgejo hourly PR reviews** automation. Review **one** user-specified open PR. **Do not merge.**

**Do not submit a Forgejo review until the user approves the draft verdict** (show findings in chat first).

## Inputs

Forgejo PR reference in any of:

- URL: `https://git.vylpes.xyz/External/card-drop/pulls/580`
- `owner/repo#n`: `External/card-drop#580` (pulls or issues URL form)
- Number only: `580` — resolve from `git remote get-url origin`

## In scope / skip

| Rule | Behaviour |
|------|-----------|
| Open PR | Review |
| Already reviewed by this session’s Forgejo user, and **not** re-requested since | Skip — say so; do not re-submit unless the human asks to re-review |
| Authored by **Smithy-bot** (or other bot/`cursor/*` agent author) | **Never Approve.** Development owns self-checks; human is the approver. Offer a chat-only self-check or `COMMENT` findings if asked — no Approve / no Request changes unless the human explicitly overrides |
| Draft / WIP clearly not ready | Prefer chat findings only, or `COMMENT`; do not Approve |
| Closed / merged | Stop |

Automation scanned orgs where Smithy-bot was a **requested reviewer**. Manually, the user linking a PR is enough — you do not need to be on the reviewer list.

## Verdict policy

- **Approve** — changes look good to merge (nits may appear in the review body; they must not block).
- **Request changes** — **only** for major issues that should block merge (correctness bugs, security, broken tests/build, clear criteria miss, dangerous ops).
- Do **not** Request changes for style nits, optional refactors, or “nice to have” notes — put those under Approve (or chat-only).
- Prefer a **short** review body: verdict + key findings (bullets). No essay.
- **Do not merge** PRs. **Do not** leave ordinary issue/PR comments outside the submitted review unless the user asks.

## Workflow

```
Task Progress:
- [ ] Step 1: Resolve PR reference
- [ ] Step 2: Fetch PR + reviews + diff
- [ ] Step 3: Review the change
- [ ] Step 4: Present draft verdict
- [ ] Step 5: Submit review after approval
- [ ] Step 6: Report back
```

### Step 1: Resolve PR reference

Extract `owner`, `repo`, `index`. From remote if needed:

```bash
git remote get-url origin
# ssh://git@host:port/Owner/repo.git → owner=Owner, repo=repo
```

### Step 2: Fetch PR + context

Use **user-forgejo**:

1. `get_pull_request` — title, body, state, draft, author, base/head, linked issues
2. `list_pr_reviews` — prior reviews; detect already-reviewed vs re-request
3. `get_pr_diff` and/or `list_pr_files` — changed files
4. `list_pr_commits` when history matters
5. Optionally `get_issue` for the linked issue (`Refs #n`) / criteria

If huge diff (lockfiles, generated assets): summarize those paths; focus review on hand-written source. Say what you skipped.

### Step 3: Review the change

Check for:

- Correctness vs PR description and linked acceptance criteria
- Tests / docs updated when behaviour changes
- Security and data-handling footguns
- Breakage of registry/handlers patterns (`docs/development.md`) when touching bot wiring
- CI-relevant risk: would `yarn lint` / `yarn test` / `yarn build` likely fail?
- Ticket links: a closing keyword (`Fixes`/`Closes`/`Resolves` #n) would auto-close the issue on merge, before testing/UAT. Always point it out and ask for `Refs #n` instead (non-blocking note)

Keep inline comments rare — only for concrete line-level blockers or high-value pointers. Prefer summarizing in the review body unless an inline note clearly helps.

See [examples.md](examples.md).

### Step 4: Present draft

Show in chat:

1. **PR** URL + author + base ← head
2. **Proposed event:** `APPROVED` | `REQUEST_CHANGES` (and why)
3. **Draft review body** (exact text to submit)
4. Optional inline comment list (path + line + text)

Wait for approval (“looks good”, “submit”, “ship it”) or edits.

### Step 5: Submit (after approval)

```
create_pr_review:
  owner, repo, index
  body: <approved text>
  event: APPROVED | REQUEST_CHANGES
  comments: [...]  # only if approved in the draft
```

Use `COMMIT`/`COMMENT` only if the user explicitly wants a non-blocking formal review. Default automation path is Approve vs Request changes only.

Do not call `merge_pull_request`.

### Step 6: Report back

- PR URL
- What was submitted (Approve / Request changes)
- Review URL or id if returned
- Any follow-ups for the author

## MCP tools

| Action | Tool |
|--------|------|
| PR metadata | `get_pull_request`, `list_pull_requests` |
| Diff / files | `get_pr_diff`, `list_pr_files`, `list_pr_commits` |
| Prior reviews | `list_pr_reviews`, `get_pr_review` |
| Submit | `create_pr_review` (optional `submit_pr_review` if using `PENDING`) |
| Linked issue | `get_issue` |

Read MCP tool schemas before calling.

## Additional resources

- Examples: [examples.md](examples.md)
- Development self-checks (own PRs): `.claude/skills/develop-issue/SKILL.md`

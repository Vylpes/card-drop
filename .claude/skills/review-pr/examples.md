# Review PR Examples

## Example: Approve dependency bump

**PR:** #579 — Upgrade `@types/node` from v24 to v26  
**Author:** human or bot with clean types-only diff  
**Checks:** build/lint/test claimed in body; no source logic changes

### Draft

**Event:** `APPROVED`

```markdown
Approve — types-only bump looks safe.

- Diff limited to package metadata / lockfile
- No runtime source changes
- Verification notes in the PR body look sufficient
```

---

## Example: Request changes — criteria miss

**PR:** feature branch claiming to fix series view completion  
**Diff:** title string changed but tests not updated; percentage formula disagrees with issue AC

### Draft

**Event:** `REQUEST_CHANGES`

```markdown
Request changes — blocking gaps vs the linked issue.

- Acceptance criteria require Math.round owned/total clamp behaviour; implementation uses truncating division
- `SeriesHelper` tests do not cover 0% / 100% / pagination title invariance called out in the issue
- Please align the formula with AC and extend tests before merge
```

---

## Example: skip Smithy-bot author

**PR:** `cursor/528-…` opened by Smithy-bot

Do **not** Approve. Reply in chat with a self-check summary if useful; remind that the human approves agent PRs (`develop-issue` / `step/review`). Only submit a Forgejo review if the user explicitly asks for `COMMENT` (or overrides the no-Approve rule).

---

## Example: already reviewed

`list_pr_reviews` shows an Approve from the current reviewer and no re-request since.

Stop: “Already reviewed; no re-request detected. Say if you want a fresh pass.”

# Develop Issue Examples

## Example: `step/todo` story #528

**Title:** Align docs/effects.md with dynamic unclaimed chance  
**Labels:** `type/change`, `step/todo`  
**Milestone:** `0.14.0` → base `release/0.14.0` (or current target release line)

### Actions

1. Confirm no `needs/*`; criteria are clear → pick up
2. `step/todo` → `step/doing`
3. Branch: `feature/528-effects-unclaimed-docs` from `origin/release/…`
4. Edit `docs/effects.md` only; extend CHANGELOG; run lint if needed
5. Open draft PR → `release/…` with `Refs #528` (template's `Fixes #` line replaced — the issue must stay open for testing/UAT)
6. When ready: undraft PR, `step/doing` → `step/review`, stop for human approve

---

## Example: blocked dependency #563

**Labels:** `type/dependencies`, `step/todo`, `blocked`  
**Body:** wait for upstream patched `braces` release

Do **not** implement. If the human linked it anyway, confirm blocker still applies; leave `blocked` and comment that upstream is still unpublished (or clear `blocked` and proceed only if they confirm upstream is ready).

---

## Example: `step/testing` after human approval

Issue has a planning **Test Plan** comment. PR is merged or still open per human process; label is `step/testing`.

1. Run `yarn lint`, `yarn test`, `yarn build`
2. Execute manual rows from the test-plan comment against criteria
3. **Pass:** comment results → `step/testing` → `step/uat`
4. **Fail:** comment failure notes → `step/testing` → `step/todo` (human or a later develop pass fixes)

---

## Example: `step/uat`

**Labels:** `type/story`, `step/uat` (e.g. #539 / #540)

Stop. Report that UAT is human-owned: close the issue or comment fixes and move back to `step/todo`.

---

## Example: redirect

| Issue state | Skill |
|-------------|--------|
| `needs/criteria` on a story | `plan-issue` |
| `type/epic` breakdown | `triage-issue` |
| `type/bug` + `step/doing` | **this skill** — continue implementation / WIP PR |

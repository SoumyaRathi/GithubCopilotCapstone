# CAP-17 — Code Review

**Status:** Approved

**Inputs:** [05-implementation-summary.md](./05-implementation-summary.md) (approved), [02-architecture.md](./02-architecture.md), [04-impl-plan.md](./04-impl-plan.md)

**Outcome:** No blocking findings.

**Reviewer note:** the same assistant wrote and reviewed this change, so an independent human review is advisable.

## Checks run

| Check | Result |
|---|---|
| Read the diff of all 8 changed files | Done |
| `npm test` | 35 passed, 0 failed |
| `node --check` on changed JavaScript files | All exit 0 |
| `git diff --check` | Exit 0 (line-ending notice for `README.md` only) |
| Unsafe sinks and interpolated SQL search in `src/`, `public/` | One match, `public/app.js:104`: a `DELETE` request URL built from a task id. Not SQL; unchanged by this story. |
| Editor diagnostics | Not executed (no diagnostics tool available) |

The browser checks from stage 05 were not rerun; no code has changed since.

## Acceptance coverage

| ID | Implementation | Tests | Result |
|---|---|---|---|
| AC-1 | Column, mapping, create/update | Create/keep/change/clear; restart; migration | Covered |
| AC-2 | Date input, Clear button, validation | Invalid values; stage 05 UI script | Covered |
| AC-3 | `dueRange`, SQL bounds | Boundaries, leap day, last date | Covered |
| AC-4 | 7 new tests | — | Covered |
| AC-5 | Additive changes | All 28 earlier tests pass | Covered |

## Design conformance

AD-1 to AD-9 and DR-1 to DR-9 are implemented. Task T1 to T9 match the plan. `src/routes/tasks.js` needed no change, as expected. No unplanned features or dependencies.

## Findings

| ID | Severity | File | Finding | Recommendation | Blocking |
|---|---|---|---|---|---|
| CR-1 | Low | `tests/tasks.test.js` | The `due=overdue&sort=priority` case expects the same order as the default newest-first sort, so it would pass even if sort were ignored with a due filter. The code is correct: both statements share the same `WHERE` clause. | In a later change, use data where priority order differs from creation order. | No |

## Security review

- Filtered queries remain scoped to the session user; all values are bound parameters.
- `dueDate` and `today` require a string, strict format and a real date; repeated parameters are rejected.
- The due date is rendered with `textContent`.
- No new dependencies, endpoints or secrets.

## Residual risks

- Visual layout, non-Edge browsers and screen readers are unchecked.
- A page left open past midnight refreshes due results on the next list load.
- API callers must send `today` with `due`.
- Back up existing databases before upgrading.

## Approval

| Field | Value |
|---|---|
| Decision | approved |
| Approver | User (explicit approval in conversation) |
| Rationale | User approved the code review; CR-1 is accepted as non-blocking. |
| Evidence | User message: "Approve CAP-17 code review". |
| Timestamp | 2026-12-23T20:19:46+05:30 |
| Next agent | `07-verification.agent.md` (after `approved`) |

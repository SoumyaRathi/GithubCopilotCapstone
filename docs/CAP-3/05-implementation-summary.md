# CAP-3 — Implementation Summary

**Status:** Approved
**Input:** [04-impl-plan.md](./04-impl-plan.md) (approved 2026-12-23T18:38:08+05:30)

## Changed files by task

| Task | File | Change |
|---|---|---|
| T1 | `src/db.js` | `priority` column with `CHECK`; repeatable `migrate` step. |
| T2 | `src/validation.js` | Body priority validation; `validateListQuery`. |
| T3 | `src/services/taskService.js` | Stores and returns priority; two fixed list statements with a `null` filter (DR-1). |
| T4 | `src/routes/tasks.js` | Validates and passes list query parameters. |
| T5 | `tests/tasks.test.js` | 6 new tests; restart test also checks priority (DR-6). |
| T6 | `public/index.html`, `public/styles.css` | Priority, filter and sort selectors. |
| T7 | `public/app.js` | Priority in create, edit and list; filter and sort; stale-response guard; reset on logged-out; filter-aware empty message (DR-2 to DR-4). |
| T8 | `README.md` | Behavior, API and upgrade notes (DR-5). |

## Deviations

- T7: a list request that fails with 401 still shows its message although logging out invalidates that request.
- Validation used a temporary headless Edge script for the browser checks. It is not part of the repository.

## Validation results

| Check | Result |
|---|---|
| `npm test` | 28 passed, 0 failed (baseline 22). |
| `node --check public\app.js` | Pass. |
| Search of `src` and `public` for `innerHTML`, `eval`, `new Function`, inline handlers and interpolated SQL | No unsafe use. Two matches interpolate the constant `listWhere` fragment. |
| Headless Edge against a temporary database | Pass, no uncaught errors. |

Browser checks covered: default `P3`; create; priority labels; sort and tie order; filter; edit prefill and save; cancel reset; status change keeps priority; filtered empty message; saved task outside the filter stays hidden; reset on logout and on session expiry; empty list for a new user; control labels.

The first two harness runs gave no usable result (the scenario likely ran before the page loaded); the rerun after page load passed.

## Acceptance status

| AC | Status |
|---|---|
| AC-1 | Met (tests). |
| AC-2 | Met (headless browser). |
| AC-3 | Met (tests and headless browser). |
| AC-4 | Met (tests). |
| AC-5 | Met. |

## Manual checks not executed

- Keyboard-only navigation and screen reader output.
- Visual layout, including narrow screens.

## Risks

- Back up an existing database before the first start. No `data/todo.db` exists in this workspace.
- The workspace has no Git repository; confirm repository and base branch before stage 08.

## Approval

| Field | Value |
|---|---|
| Decision | approved |
| Approver | User (explicit approval in conversation) |
| Rationale | User approved the implementation (T1 to T8). |
| Evidence | User message: "Approve CAP-3 implementation". |
| Timestamp | 2026-12-23T19:23:49+05:30 |
| Next agent | `06-code-review.agent.md` (after `approved`) |

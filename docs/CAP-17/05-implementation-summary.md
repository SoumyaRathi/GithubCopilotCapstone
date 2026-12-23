# CAP-17 — Implementation Summary

**Status:** Approved

**Input:** [04-impl-plan.md](./04-impl-plan.md) (approved). Local changes only; nothing committed or pushed.

## Changes by task

| Task | File | Change |
|---|---|---|
| T1 | `src/db.js` | Nullable `due_date` column; guarded migration. |
| T2, T3 | `src/validation.js` | `dueDate`, `due` and `today` validation. |
| T4, T5 | `src/services/taskService.js` | `dueDate` mapping and persistence; 7-day window; parameterized due filter. |
| T6 | `public/index.html`, `public/app.js` | Date input with `min`/`max`, Clear date button, edit pre-fill. |
| T7 | `public/app.js`, `public/index.html`, `public/styles.css` | Due date display, due filter, local `today`, logout reset, empty message. |
| T8 | `tests/tasks.test.js` | 7 new tests; restart test now also checks `dueDate`. |
| T9 | `README.md` | Behavior, API and upgrade notes. |

## Deviations

- The browser checks, planned as manual, were run with a temporary script using `playwright-core` and the installed Microsoft Edge. The package was installed in a temp folder and removed; project dependencies are unchanged and the script is not part of the repository.
- The first run of that script had 2 failures because it read the list before the refresh finished. The script was corrected to wait for the list response; no application code changed.

## Validation

| Command / check | Result |
|---|---|
| `npm test` | 35 tests, 35 passed, 0 failed (baseline 28). |
| Edge headless UI script, time zone `Pacific/Kiritimati` | 7/7 passed: create and display; both filters with local `today`; edit, clear and save; partial date blocks saving; keyboard activation of Clear date; logout reset; no page errors. |
| Search of `src/`, `public/` for `innerHTML`, `eval`, inline handlers | No matches. |

## Acceptance status

| ID | Status | Evidence |
|---|---|---|
| AC-1 | Met | Create/keep/change and restart tests. |
| AC-2 | Met | Invalid-value tests; UI script. |
| AC-3 | Met | Boundary, leap-day and last-date tests; UI script. |
| AC-4 | Met | New tests for the OQ-2 scenarios. |
| AC-5 | Met | All previous tests pass. |

## Manual checks not run

- Visual layout and styling.
- Browsers other than headless Edge (for example Firefox or Safari date inputs).
- Screen reader behavior and full keyboard-only walkthrough.

## Risks

- Back up any existing database before starting the updated app.
- A page left open past midnight refreshes its due results only on the next list load.
- `.cache/*.json` is untracked and not ignored; keep it out of the stage 08 commit.

## Approval

| Field | Value |
|---|---|
| Decision | approved |
| Approver | User (explicit approval in conversation) |
| Rationale | User approved the implementation. |
| Evidence | User message: "Approve CAP-17 implementation". |
| Timestamp | 2026-12-23T20:17:32+05:30 |
| Next agent | `06-code-review.agent.md` (after `approved`) |

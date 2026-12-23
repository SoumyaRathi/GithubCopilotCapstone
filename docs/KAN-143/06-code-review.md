# KAN-143 — Code Review

## Scope and basis

Reviewed the implemented application against the approved requirements (`01-requirements.md`), architecture (`02-architecture.md`), implementation plan (`04-implementation-plan.md`), and approved implementation record (`05-implementation.md`, decision recorded as Approved at `2026-10-27T21:33:30.902+05:30`). Reviewed the requested implementation scope: `.gitignore`, `package.json`, `README.md`, all files under `src/`, `public/`, and `tests/`, including test helpers. No code was changed.

The implementation record says Stage 05 covered T-1 through T-8. Git diff/status could not be obtained because this working directory has no `.git` metadata; scope was therefore checked against the approved implementation record and the explicit file scope supplied for this review.

## Acceptance coverage

| Criterion | Review result | Evidence |
|---|---|---|
| AC-1 — Create title/description | Covered at API level; UI path is implemented but not manually exercised. | `tests/tasks.test.js` create/validation tests; `src/routes/tasks.js`; `public/app.js` create submit handler. |
| AC-2 — List all of the user's tasks | Covered at API level, including owner scoping and both completion states; UI rendering is not manually exercised. | `tests/tasks.test.js` list and owner-isolation tests; `src/services/taskService.js` user-scoped list; `public/app.js` `loadTasks`/`renderTask`. |
| AC-3 — Edit task | Covered at API level, including description update, omitted-description preservation, empty-string clearing, and unchanged completion state. UI path is not manually exercised. | `tests/tasks.test.js` edit tests; `src/services/taskService.js`; `public/app.js` task form handler. |
| AC-4 — Delete task | Covered at API level; UI confirmation and browser behavior are not manually exercised. | `tests/tasks.test.js` permanent-delete test; `public/app.js` Delete action and `window.confirm`. |
| AC-5 — Set completed/pending | Covered at API level for both transitions; UI control is implemented but not manually exercised. | `tests/tasks.test.js` status-transition test; `src/routes/tasks.js`; `public/app.js` status button. |
| AC-6 — Preserve tasks after refresh | Covered by file-backed application restart test; client restoration via `/api/auth/me` is implemented but browser refresh is not manually exercised. | `tests/tasks.test.js` restart-persistence test; `src/db.js`; `public/app.js` initial `/api/auth/me` call. |

## Findings

| ID | Severity | Finding and evidence | Recommendation |
|---|---|---|---|
| CR-1 | minor | `src/middleware/rateLimit.js:3-10` stores per-IP counters in `hits`, replacing an entry only when that same IP makes another request after expiry. Expired entries for clients that do not return are never removed, so the map can grow for the lifetime of a long-running process as distinct clients hit auth routes. This is a bounded-per-entry but unbounded-cardinality memory-retention risk; no functional test currently exercises cleanup. | Prune expired entries periodically or use a bounded/managed limiter store; add a focused test if cleanup behavior is introduced. |
| CR-2 | suggestion | Browser acceptance validation remains incomplete: `docs/KAN-143/04-implementation-plan.md:70,104,112` calls for manual browser checks, while `docs/KAN-143/05-implementation.md:34,41` records that no manual browser pass or automated UI/browser tests were done. API tests provide strong coverage of service behavior but do not validate actual browser interaction, visual status updates, confirmation behavior, or refresh restoration. | Before release, perform and record the planned browser walkthrough (registration/login, create/list/edit/delete confirmation, status changes, logout, error display, refresh persistence, and literal rendering of script-like task text); consider adding browser-level regression coverage. |

No blocker or major finding was identified in the reviewed scope. The findings above do not establish an exploitable vulnerability; CR-1 is a low-severity operational robustness concern.

## Checks run

- `npm test` — **passed: 22 tests, 22 pass, 0 fail** (includes AC-1 through AC-6 API/integration coverage, owner isolation, auth/session cases, body-size/malformed JSON, and restart persistence).
- `node --check public/app.js` — passed.
- `node --check src/app.js` — passed.
- Manual browser walkthrough — **not run**; implementation record confirms the Stage 05 browser pass was not performed.
- `git status --short` — unavailable; working directory is not recognized as a Git repository.

## Risks

- UI behavior is inspected in source but not verified in a real browser; AC coverage statements for the UI are therefore implementation-level, not end-to-end confirmation.
- The in-memory auth rate limiter has unbounded retention of expired per-IP entries (CR-1); it also resets on process restart as documented in the README.
- `node:sqlite` is experimental in Node 24, as documented in the architecture and README.
- The application intentionally targets a single process/local SQLite database; the README documents that operational constraint.

## Decision record

- **Status:** **Approved** (CR-1 minor and CR-2 suggestion accepted as open)
- **Approver:** User (explicit approval in conversation)
- **Rationale:** No blocker or major finding; user accepted the remaining items.
- **Evidence:** User message “Approve KAN-143 code review”; `npm test` 22/22.
- **Decision timestamp:** 2026-10-27T21:40:18.687+05:30.

## Next action

User reviews CR-1 and CR-2, completes or explicitly accepts the outstanding browser validation risk, and records an explicit Stage 06 decision. Do not treat this review as approved until that approval is given.

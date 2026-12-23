# CAP-3 — Implementation Plan

**Status:** Approved
**Input:** [03-design-review.md](./03-design-review.md) (approved 2026-12-23T18:37:25+05:30)

## Scope

Local only. Stages 01-07 need no GitHub access or Git repository.

## File layout

No new source files.

```
src/db.js
src/validation.js
src/services/taskService.js
src/routes/tasks.js
public/index.html
public/app.js
public/styles.css
tests/tasks.test.js
README.md
```

## Tasks

| ID | Task | Depends on | Requirements | Findings | Done when |
|---|---|---|---|---|---|
| T1 | `db.js`: add the `priority` column to the schema and a repeatable migration in `openDb`. | — | FR-1 | — | New and old databases have the column and constraint. |
| T2 | `validation.js`: validate body `priority` (create default `P3`, update preserve) and add a list-query validator that accepts exact strings only. | — | FR-8 | — | Invalid values raise `ValidationError`. |
| T3 | `taskService.js`: return, insert and update `priority`; filtered and sorted `list` with two fixed statements and `null` for no filter. | T1 | FR-1, FR-6, FR-7, FR-9 | DR-1 | Unfiltered, filtered and sorted lists work. |
| T4 | `routes/tasks.js`: validate `req.query` and pass it to `list`. | T2, T3 | FR-6, FR-7, FR-8 | — | API accepts `priority` and `sort`. |
| T5 | `tests/tasks.test.js`: API and migration tests (below). | T4 | AC-1, AC-3 to AC-5 | DR-1, DR-6 | `npm test` passes. |
| T6 | `index.html`, `styles.css`: priority selector, filter and sort selectors with visible labels. | — | FR-2, FR-4, FR-5 | — | Controls are labelled; priority defaults to `P3`. |
| T7 | `app.js`: send priority; fill it on edit; show "Priority: P1"; query with filter and sort; drop stale responses; reset on logged-out; filter-aware empty message. | T4, T6 | FR-2 to FR-5 | DR-2, DR-3, DR-4 | UI behaves as designed. |
| T8 | `README.md`: priority behavior, query parameters, sort order, migration note. | T4 | FR-9 | DR-5 | Behavior and API sections are accurate. |

## Dependency diagram

```mermaid
flowchart LR
  T1 --> T3 --> T4
  T2 --> T4
  T4 --> T5
  T4 --> T7
  T6 --> T7
  T4 --> T8
```

Execution order: T1 to T8.

## Test scenarios

| # | Scenario | Criteria |
|---|---|---|
| 1 | Default `P3`; create with each priority; returned in responses. | AC-1 |
| 2 | Update changes priority; omitted keeps it; status change keeps it. | AC-1 |
| 3 | Invalid body values (including `null`) return 400 and change nothing. | AC-4 |
| 4 | Filter by each priority; no filter returns all; no match returns `[]`. | AC-3, AC-4 |
| 5 | Sort P1 to P3 with newest first on ties; default order unchanged. | AC-3 |
| 6 | Filter and sort combined. | AC-3 |
| 7 | Empty, repeated, lower-case, bracketed and unknown query values return 400. | AC-4 |
| 8 | Filtered and sorted lists never include another user's tasks. | AC-4 |
| 9 | Old-schema database opened twice: rows become `P3`, constraint enforced. | AC-1 |

Priority surviving a restart is added to the existing restart test (AC-1).

## Validation strategy

| Level | Check |
|---|---|
| Unit and API | `npm test` (baseline 22 passing). |
| Acceptance | Scenarios 1-9; manual browser checks for AC-2 and AC-3: create, edit, filter, sort, empty state, logout reset, keyboard use. |
| Security | Search `src` and `public` for `innerHTML`, `eval` and SQL string interpolation. |
| Pipeline | Each stage artifact approved and recorded in `pipeline-state.json`. |

## Later artifacts

- `05-implementation-summary.md`
- `06-code-review.md`
- `07-verification-report.md`
- `08-pr-summary.md`

## Risks and mitigations

| Risk | Mitigation |
|---|---|
| Migration damages existing data. | Scenario 9; tests use temporary databases; back up `data/todo.db` before running the app. |
| UI defects are not caught by tests. | Manual browser checks, reported as not executed until done. |
| Workspace has no Git repository. | Confirm repository and base branch before stage 08. |

## Out of scope

Recurring todos, bulk actions, undo delete, account management, session persistence, pagination, persisting filter and sort choices, and new dependencies.

## Approval

| Field | Value |
|---|---|
| Decision | approved |
| Approver | User (explicit approval in conversation) |
| Rationale | User approved the implementation plan (T1 to T8). |
| Evidence | User message: "Approve CAP-3 implementation plan". |
| Timestamp | 2026-12-23T18:38:08+05:30 |
| Next agent | `05-implementation.agent.md` (after `approved`) |

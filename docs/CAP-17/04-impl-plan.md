# CAP-17 — Implementation Plan

**Status:** Approved

**Inputs:** [01-requirements.md](./01-requirements.md), [02-architecture.md](./02-architecture.md), [03-design-review.md](./03-design-review.md) (all approved)

**Scope:** local changes only. Stages 01-07 do not require GitHub.

## File layout

No new source files.

| File | Change |
|---|---|
| `src/db.js` | `due_date` column and migration |
| `src/validation.js` | `dueDate`, `due`, `today` checks |
| `src/services/taskService.js` | Mapping, create/update, due filter |
| `public/index.html`, `public/app.js`, `public/styles.css` | Date input, Clear button, display, filter |
| `tests/tasks.test.js` | New tests |
| `README.md` | Behavior, API, upgrade note |

## Tasks

| ID | Task | Depends on | Requirements | Findings |
|---|---|---|---|---|
| T1 | Add nullable `due_date TEXT` to the schema and to `migrate()` behind its own column check. | — | FR-1 | DR-5 |
| T2 | Validate `dueDate`: string type first, `YYYY-MM-DD`, real date, years 1000-9999. `""` and `null` become `null`; omitted stays `undefined` on update and becomes `null` on create. | — | FR-1 | DR-2 |
| T3 | Validate the list query: `due` is `soon` or `overdue` (empty or repeated is rejected); require a valid `today` only when `due` is present. | T2 | FR-4, FR-5, FR-6 | DR-9 |
| T4 | Service: return `dueDate`; save it on create; keep it on update only when `undefined`. | T1, T2 | FR-1, FR-2 | DR-1 |
| T5 | Service: filter with bound parameters (`overdue`: before `today`; `soon`: `today` to `today` + 7, capped at `9999-12-31`), ignoring `completed`, combined with priority and sort. | T3, T4 | FR-4, FR-5, FR-7, FR-8 | DR-4 |
| T6 | UI form: labelled date input with `min`/`max`, `type="button"` "Clear date" outside the label, edit pre-fill, send `dueDate`; keep native validation. | T4 | FR-2 | DR-3, DR-6 |
| T7 | UI list and filter: show `Due: YYYY-MM-DD`; add the due filter; send local `today`; reset on logout; empty message covers both filters. | T5, T6 | FR-3, FR-4, FR-5, FR-6 | DR-8 |
| T8 | Add tests (see below). | T5 | AC-4, AC-5 | DR-1, DR-2, DR-4, DR-5 |
| T9 | Update the README, including completed tasks under "Overdue" and backing up before upgrade. | T7 | FR-8 | DR-7 |

```mermaid
flowchart LR
  T1 --> T4
  T2 --> T3
  T2 --> T4
  T3 --> T5
  T4 --> T5
  T4 --> T6
  T5 --> T7
  T6 --> T7
  T5 --> T8
  T7 --> T9
```

## Validation strategy

| Type | Checks |
|---|---|
| Unit/API (`npm test`) | Create, set, keep, change and clear (`null` and `""`); invalid values return 400 and change nothing; persistence across restart. |
| Filters | Yesterday, today, today + 7, today + 8, no date; month, year and leap-day rollover; `today=9999-12-31`; completed tasks; combined with priority and sort; missing or bad `today`. |
| Migration | Existing pre-priority test still passes; CAP-3 schema upgrades and reopens with rows intact. |
| Security | Non-string and injection-like values rejected; filtered lists stay per user; no `innerHTML`, `eval` or inline handlers. |
| Acceptance | AC-1 to AC-5. |
| Manual (browser) | Set, clear and edit a date; partial date blocks saving; both filters; keyboard use; logout reset. |
| Pipeline | All 28 existing tests pass. |

## Later-stage artifacts

`05-implementation-summary.md`, `06-code-review.md`, `07-verification-report.md`, `08-pr-summary.md`.

## Risks

| Risk | Mitigation |
|---|---|
| Migration harms an existing database. | Additive column, tested; do not run the new code on `data/todo.db` without a backup. |
| Browser behavior is not covered by automated tests. | Keep UI logic small; list manual checks and report any not run. |
| `.cache/*.json` gets committed. | Stage 08 stages story files explicitly. |

## Out of scope

Sort by due date, time of day, reminders, recurrence, configurable window, UI test tooling.

## Approval

| Field | Value |
|---|---|
| Decision | approved |
| Approver | User (explicit approval in conversation) |
| Rationale | User approved the implementation plan (T1-T9). |
| Evidence | User message: "Approve CAP-17 implementation plan". |
| Timestamp | 2026-12-23T20:10:27+05:30 |
| Next agent | `05-implementation.agent.md` (after `approved`) |

# CAP-17 — Architecture

**Status:** Approved

**Input:** [01-requirements.md](./01-requirements.md) (approved)

## Overview

Extend the existing layers. No new dependencies, services or endpoints.

```mermaid
flowchart LR
  UI["public/ UI<br/>date input, due filter,<br/>local today"] -->|"GET /api/tasks?due=&today=<br/>POST / PUT dueDate"| R["routes/tasks.js"]
  R --> V["validation.js<br/>date and query checks"]
  R --> S["taskService.js<br/>date window, SQL"]
  S --> DB[("db.js<br/>tasks.due_date")]
```

## Decisions

| ID | Decision | Rationale |
|---|---|---|
| AD-1 (OQ-1) | Due filters do not look at `completed`. | Matches the existing list and priority filter. |
| AD-2 (OQ-2) | Tests cover the scenarios listed under Testability. | CAP-17 lists none. |
| AD-3 (OQ-3) | Change only the files under Components. | No Phase 1 list was provided. |
| AD-4 (OQ-4) | One `due` parameter (`soon` or `overdue`), combined with `priority` and `sort` using AND. | A todo cannot be both, so one control is enough. |
| AD-5 (OQ-5, OQ-6) | Past dates are allowed. On update, an omitted `dueDate` keeps the value; `null` or `""` clears it. | Same partial-update rule as description. |
| AD-6 (OQ-7) | The window is a constant of 7 days. | No configured default exists, and a setting is out of scope. |
| AD-7 (R-1) | The client sends its local date as `today`. It is required with `due`; the server never uses its own date. | Meets "local date" even when server and user time zones differ. |
| AD-8 | Store dates as `YYYY-MM-DD` text, nullable, and compare as strings. Never convert them to `Date` for display. | Day precision with no time zone shifts. |
| AD-9 | Filter on the server. | FR-4 and FR-5 require the API to filter. |

## Data model

- `tasks.due_date TEXT` (nullable; `NULL` means no due date). Added to the schema and, for existing databases, by `ALTER TABLE` in `migrate()` when the column is missing. Existing rows get `NULL`.
- No new index: queries are already narrowed by the `user_id` index.

## Interfaces

| Interface | Change |
|---|---|
| Task JSON | Adds `dueDate`: `"YYYY-MM-DD"` or `null`. |
| `POST /api/tasks` | Optional `dueDate`; omitted, `null` or `""` means none. |
| `PUT /api/tasks/:id` | Optional `dueDate`; see AD-5. |
| `GET /api/tasks` | Optional `due=soon\|overdue` with `today=YYYY-MM-DD`. `today` is ignored without `due`. |

**Valid date:** a real calendar date matching `YYYY-MM-DD`, years 1000 to 9999 (for example `2026-02-30` is rejected). Invalid values, a missing `today`, or repeated parameters return 400 and change nothing.

**Filter rules** (`T` = `today`):

| `due` | Condition |
|---|---|
| `overdue` | `due_date < T` |
| `soon` | `due_date >= T AND due_date <= T + 7 days` (capped at `9999-12-31`) |

Rows with `NULL` never match either condition.

## Components

| File | Responsibility |
|---|---|
| `src/db.js` | Column and migration. |
| `src/validation.js` | Validate `dueDate`, `due` and `today`. |
| `src/services/taskService.js` | Map `dueDate`; compute the window with UTC date arithmetic; parameterized filter. |
| `src/routes/tasks.js` | No change expected; it already passes validated objects through. |
| `public/index.html`, `public/app.js`, `public/styles.css` | See UI. |
| `tests/tasks.test.js` | New tests. |
| `README.md` | Behavior and API. |

## UI

- Form: a labelled `<input type="date">` "Due date (optional)" with a "Clear date" button, since native clear controls differ between browsers. Edit pre-fills the date.
- List: each task with a date shows `Due: YYYY-MM-DD` as stored.
- Controls: "Filter by due date" with All, Due soon (next 7 days), Overdue.
- `today` is built from `getFullYear`, `getMonth` and `getDate` (not `toISOString`, which is UTC) on every list load.
- Logout and reload reset the filter. The empty-list message covers either filter.
- As today, a saved task that does not match the filter is hidden until the filter changes.

## Traceability

| Requirement | Covered by |
|---|---|
| FR-1 | Data model, Task JSON, AD-8 |
| FR-2 | UI form, POST/PUT, AD-5 |
| FR-3 | UI list |
| FR-4, FR-5 | AD-4, AD-6, AD-9, Filter rules, UI controls |
| FR-6 | AD-7 |
| FR-7 | Filter rules (`NULL`) |
| FR-8 | AD-1 |

## Security, accessibility, testability

- **Access control:** the filtered query stays scoped to the session user. `today` only changes which of the user's own tasks are listed.
- **Injection and XSS:** bound parameters only; values rendered with `textContent`.
- **Validation:** strict format and calendar check on the server, regardless of the date input.
- **Accessibility:** native, labelled, keyboard-operable controls; due state does not rely on color.
- **Testability:** `today` is a request value, so boundary tests are deterministic without mocking the clock. Scenarios: create, set, change, keep and clear; no date; yesterday, today, today + 7, today + 8; month and year rollover; completed; invalid values; combined with priority and sort; migration from both older schemas; user isolation; existing tests.
- **Manual only:** browser behavior (local `today`, date input, Clear button); the project has no UI test tooling.

## Integrations

None.

## Risks

| Risk | Mitigation |
|---|---|
| Migration fails on an existing database. | Additive nullable column, guarded by a column check, with tests; back up first (README). |
| A page left open past midnight shows the previous day's results. | `today` is recomputed on the next list load; no auto-refresh. |
| API callers omit `today`. | Clear 400 message and README note. |

## Approval

| Field | Value |
|---|---|
| Decision | approved |
| Approver | User (explicit approval in conversation) |
| Rationale | User approved the architecture, including AD-1 to AD-9. |
| Evidence | User message: "Approve CAP-17 architecture". |
| Timestamp | 2026-12-23T20:08:42+05:30 |
| Next agent | `03-design-review.agent.md` (after `approved`) |

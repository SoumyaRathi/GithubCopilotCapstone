# CAP-3 — Architecture

**Status:** Approved
**Input:** [01-requirements.md](./01-requirements.md) (approved 2026-12-23T18:28:30+05:30)

## Overview

Extend the existing single-process app (Express, `node:sqlite`, vanilla JS UI). There are no new dependencies, services or endpoints.

```mermaid
flowchart LR
  UI["public/: priority, filter and sort controls"]
  R["routes/tasks.js"]
  V["validation.js"]
  S["services/taskService.js"]
  D["db.js: schema and migration"]
  DB[(SQLite tasks.priority)]
  UI -->|"GET /api/tasks?priority=&sort=<br/>POST, PUT with priority"| R
  R --> V
  R --> S
  S --> DB
  D --> DB
```

## Decisions

| ID | Decision | Rationale |
|---|---|---|
| AD-1 | Store `priority TEXT NOT NULL DEFAULT 'P3' CHECK (priority IN ('P1','P2','P3'))`. | The database enforces the allowed values, and the text sorts in the required order. |
| AD-2 | `openDb` adds the column with `ALTER TABLE` only when `PRAGMA table_info(tasks)` shows it is missing. New databases get it from `CREATE TABLE`. | Repeatable and keeps existing rows, which receive `P3` (OQ-3). |
| AD-3 | Filter and sort run in the API; the UI sends query parameters. | One implementation of the ordering rules (FR-6, FR-7). |
| AD-4 | `GET /api/tasks?priority=P1\|P2\|P3&sort=priority`. Both are optional and combinable. "All" means omitting `priority`. | Existing clients see no change in filtering or order. |
| AD-5 | Empty, repeated, lower-case or unknown values of `priority` or `sort` return 400. Other query parameters are ignored. | OQ-4. Extra input is already ignored in request bodies. |
| AD-6 | In bodies, an omitted `priority` means `P3` on create and unchanged on update. Any other value, including `null`, returns 400. | OQ-3, OQ-4, OQ-7. |
| AD-7 | Priority order is `priority ASC, created_at DESC, id DESC`; default order stays `created_at DESC, id DESC`. | Deterministic (FR-9, OQ-6). |
| AD-8 | Use two fixed prepared statements (one per order) with a bound, nullable priority filter. | No request text reaches the SQL. |
| AD-9 | The UI ignores a list response that is older than the latest request. | Quick filter changes cannot show stale results. |
| AD-10 | Filter and sort stay in page memory and reset on logout. A saved task that does not match the filter is hidden. | A-2; the list always matches the selected filter. |

## Components

| Component | Change |
|---|---|
| `src/db.js` | Column in schema; migration (AD-1, AD-2). |
| `src/validation.js` | Priority validation for create and update; new list-query validator (AD-5, AD-6). |
| `src/services/taskService.js` | Return, insert and update `priority`; `list(userId, { priority, sort })` (AD-7, AD-8). |
| `src/routes/tasks.js` | Validate `req.query` and pass it to `list`. |
| `public/index.html`, `app.js`, `styles.css` | Priority selector (default `P3`); priority label on each task; "Filter by priority" and "Sort by" selectors; "No tasks match this filter." empty state. |
| `tests/tasks.test.js` | New scenarios. |
| `README.md` | Priority behavior, query parameters and sort order. |

## Interfaces

| Request | Change |
|---|---|
| `GET /api/tasks` | Optional `priority` and `sort=priority` query parameters. |
| `POST /api/tasks` | Optional `priority` in body. |
| `PUT /api/tasks/:id` | Optional `priority` in body; `title` still required. |
| All task responses | Include `priority`. |
| `PATCH .../status`, `DELETE` | Request unchanged; status changes keep the priority. |

Validation errors keep the existing shape: `400 { "error": "..." }`.

## Traceability

| Requirement | Covered by |
|---|---|
| FR-1 | AD-1, AD-2, service, AD-6 |
| FR-2 | UI priority selector, AD-6 |
| FR-3 | UI priority label |
| FR-4 | UI filter selector, AD-3, AD-9, AD-10 |
| FR-5 | UI sort selector, AD-3 |
| FR-6 | AD-4, AD-8 |
| FR-7 | AD-4, AD-7 |
| FR-8 | AD-5, AD-6 |
| FR-9 | AD-7, README |

## Security, accessibility, testability

- **Access control (A01):** every list query remains scoped to the session user.
- **Injection (A03):** bound parameters only; priority is rendered with `textContent`.
- **Input validation:** strict allow-list in the API plus the database `CHECK`.
- **Accessibility:** native `<select>` elements with visible labels; priority is shown as text, not by color alone.
- **Testability:** `node:test` covers defaults, create/update, invalid values, filter, sort and tie-break, combined use, user isolation, and migration of a file database with the old schema (opened twice).

## Integrations

None.

## Risks

| Risk | Mitigation |
|---|---|
| Migration fails or damages existing data. | AD-2, migration test, and a backup of `data/todo.db` before first run. |
| Rollback to the old code. | The extra column has a default, so old inserts and reads keep working. |
| No automated browser tests. | Manual UI checks listed at verification. |

## Approval

| Field | Value |
|---|---|
| Decision | approved |
| Approver | User (explicit approval in conversation) |
| Rationale | User approved the architecture (AD-1 to AD-10). |
| Evidence | User message: "Approve CAP-3 architecture". |
| Timestamp | 2026-12-23T18:32:43+05:30 |
| Next agent | `03-design-review.agent.md` (after `approved`) |

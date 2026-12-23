# KAN-143 — Design Review

## Scope reviewed

- **Stage:** 03 — Design Review
- **Requirements:** `docs/KAN-143/01-requirements.md` (approved 2026-10-27T20:10:40.597+05:30), including DEC-1..DEC-9.
- **Architecture:** `docs/KAN-143/02-architecture.md` (approved 2026-10-27T20:40:39.683+05:30), a concrete greenfield Node.js 24 / Express 4 / SQLite design.
- **Context:** Under the design-review rules, a missing application source tree, no Jira-linked repository, and assumptions recorded as DEC defaults are not blockers.

## Coverage check

| Requirement | Architecture mapping | Result |
|---|---|---|
| FR-1 / AC-1 Create | `POST /api/tasks`, validation, task form | Mapped (DEC-1/2/4) |
| FR-2 / AC-2 View | `GET /api/tasks`, task list | Mapped (DEC-3) |
| FR-3 / AC-3 Edit | `PUT /api/tasks/:id` | Mapped; omission semantics unclear (DR-1) |
| FR-4 / AC-4 Delete | `DELETE /api/tasks/:id`, UI confirmation | Mapped (DEC-6) |
| FR-5 / AC-5 Complete/pending | `PATCH /api/tasks/:id/status` | Mapped |
| FR-6 / AC-6, NFR-1 Persistence | SQLite file storage, reload on page load | Mapped (DEC-7) |
| Registered user / DEC-9 | `/api/auth/*`, `requireAuth`, owner-scoped queries | Mapped |

**Conclusion:** All FRs, ACs and NFR-1 are covered. No contradictions with the approved requirements were found.

## Findings

| ID | Severity | Area | Finding and recommendation |
|---|---|---|---|
| DR-1 | major | Interface completeness | `PUT /api/tasks/:id` takes `{title, description?}` but does not say whether an omitted `description` keeps or clears the stored value. Specify it (recommended: title required; omitted description preserved; explicit empty string clears) and test both cases. |
| DR-2 | minor | Security | The 7-day session expiry is stated but enforcement is not. `requireAuth` must reject expired sessions on every request, and tests must cover expiry and logout revocation. |
| DR-3 | minor | Data integrity | Schema uses `ON DELETE CASCADE`, but SQLite foreign keys are off by default. Run `PRAGMA foreign_keys = ON` on every connection and test it. |
| DR-4 | minor | UI completeness | State that the client provides register/login and visible pending/completed controls, and cover those flows in tests. |
| DR-5 | minor | Testability | Define a per-test isolated database (temp file or in-memory) and tests for all ACs: restart persistence, owner isolation (404), validation, status changes. |
| DR-6 | suggestion | Operations | Keep the single-process SQLite and in-memory rate-limit limits documented in the README. |

## Recommendations

1. Resolve DR-1 in the implementation plan and treat it as a requirement for Stage 05.
2. Carry DR-2, DR-3, DR-4 and DR-5 into plan tasks and tests.
3. Document the DR-6 limits in the README.

## Residual risks

- Single-process SQLite deployment only; no scale target specified.
- In-memory auth rate limiter resets on restart.
- `node:sqlite` is experimental in Node 24; storage is isolated in `db.js`.
- Jira linked-issue data was incomplete; DEC-8 is a recorded assumption.

## Decision record

- **Status:** **Approved** (0 blockers, 1 major, 4 minor, 1 suggestion)
- **Approver:** User (explicit approval in conversation)
- **Rationale:** No defined blocker exists. The major finding DR-1 is resolvable in the plan and implementation.
- **Evidence:** User message “Approve KAN-143 design review”; `docs/KAN-143/01-requirements.md`, `docs/KAN-143/02-architecture.md`
- **Decision recorded at:** 2026-10-27T20:45:28.670+05:30

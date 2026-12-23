# KAN-143 — Implementation Plan

## Scope

Implement the approved KAN-143 architecture as a greenfield application at the repository root. The work includes a Node.js 24 / Express 4 application, SQLite persistence, minimal user registration and login, task management, a plain HTML/JavaScript interface, tests using `node:test`, and setup documentation.

This plan covers the approved requirements and architecture, plus design-review recommendations DR-1 through DR-6. It does not authorize implementation or constitute approval of this plan.

**Approved inputs**

- `docs/KAN-143/01-requirements.md` — approved.
- `docs/KAN-143/02-architecture.md` — approved; DEC-1 through DEC-9 are accepted.
- `docs/KAN-143/03-design-review.md` — approved.

## Ordered tasks

Tasks are ordered by dependency. A task may begin when its listed prerequisites are complete.

### T-1 — Establish the greenfield project scaffold

- **Target files:** `package.json`, `.gitignore`; root directories `src/`, `public/`, and `tests/`.
- **Dependencies:** None.
- **Work:** Create the project manifest for the approved Node.js 24 / Express 4 application. Define `npm test` to run the test suite with `node:test`. Add `.gitignore` entries for `data/` and `node_modules/`.
- **Done condition:** The root project layout exists, the manifest identifies the intended runtime and dependency, and generated database data and installed dependencies are ignored by Git.
- **Validation:** Inspect the project layout and `.gitignore`; run `npm install` and `npm test` to verify the manifest and test command work. At this stage, tests may be absent; test-suite behavior is verified as test files are added in later tasks.
- **Requirements / AC:** Supports delivery of the full application; no single AC.

### T-2 — Implement SQLite setup and test database isolation

- **Target files:** `src/db.js`, `tests/helpers/` (test database setup), `tests/tasks.test.js`, `tests/auth.test.js`.
- **Dependencies:** T-1.
- **Work:** Implement database initialization and the approved schema for users, sessions, and tasks. Enable `PRAGMA foreign_keys = ON` on every connection (DR-3). Make the database configurable so tests use a per-test isolated database (DR-5); retain the configured file-backed database for the application.
- **Done condition:** Schema initialization creates the required tables and index; foreign-key enforcement is enabled on each connection; tests do not share application data; application storage can use the ignored `data/` directory.
- **Validation:** Run `npm test`. Add and run a test that verifies SQLite foreign-key enforcement. Verify test setup isolates database state between tests.
- **Requirements / AC:** FR-6, NFR-1, AC-6; supports FR-1 through FR-5 via persistence infrastructure.

### T-3 — Implement registration, sessions, and authentication middleware

- **Target files:** `src/services/authService.js`, `src/routes/auth.js`, `src/middleware/requireAuth.js`, `src/validation.js`, `tests/auth.test.js`.
- **Dependencies:** T-2.
- **Work:** Implement registration and login using the approved password hashing and session-token design; implement logout, cookie handling, and authentication middleware. Validate username and password per the approved architecture. Enforce session expiry on every authenticated request and revoke sessions on logout (DR-2).
- **Done condition:** The approved auth endpoints and middleware work with persisted users and sessions; invalid credentials do not reveal whether a username exists; expired and revoked sessions are rejected.
- **Validation:** Run `npm test`. Add tests for registration, login, invalid credentials, logout revocation, expired-session rejection, and authentication-required requests.
- **Requirements / AC:** Supports the registered-user actor for FR-1 through FR-6 and AC-1 through AC-6; implements architecture decision DEC-9.

### T-4 — Implement task validation and task operations

- **Target files:** `src/services/taskService.js`, `src/routes/tasks.js`, `src/validation.js`, `tests/tasks.test.js`.
- **Dependencies:** T-2, T-3.
- **Work:** Implement authenticated list, create, update, completion-state change, and delete operations using the approved API and validation rules. Scope every task query to the authenticated user. Return 404 for missing or non-owned tasks. Apply DR-1 update semantics: title is required; an omitted `description` preserves the stored description; an explicit empty string clears it.
- **Done condition:** All approved task endpoints operate on persisted, owner-scoped data; invalid input is rejected; DR-1 omission and clear behavior is explicit and tested.
- **Validation:** Run `npm test`. Add tests for create, list, edit, delete, both completion-state changes, validation failures, owner isolation (404), and DR-1 omitted-description preservation and explicit-empty-string clearing.
- **Requirements / AC:** FR-1 / AC-1, FR-2 / AC-2, FR-3 / AC-3, FR-4 / AC-4, FR-5 / AC-5.

### T-5 — Assemble the Express application and server

- **Target files:** `src/app.js`, `src/server.js`, `src/middleware/` (error handling and auth rate limiting as specified by the architecture).
- **Dependencies:** T-3, T-4.
- **Work:** Compose routes and middleware into an app that can be imported by tests; configure JSON body-size limits, static-file serving, generic error handling, and the approved in-memory auth-endpoint rate limit. Provide the server entry point and configured default port.
- **Done condition:** The application exposes the auth and task APIs, serves the static client, applies the approved middleware, and can be instantiated in tests without starting an unmanaged server.
- **Validation:** Run `npm test`. Exercise the composed app through API-level tests, including unauthenticated access and generic unexpected-error handling. Check that the configured request-body limit and auth rate limit are applied.
- **Requirements / AC:** Supports FR-1 through FR-6 and AC-1 through AC-6 through app composition and API delivery.

### T-6 — Implement the browser interface

- **Target files:** `public/index.html`, `public/app.js`, `public/styles.css`.
- **Dependencies:** T-5.
- **Work:** Implement register and login flows, task creation and list display, task editing, confirmed deletion, visible pending/completed controls, and logout. Display all tasks regardless of completion state. Render user-provided text using `textContent`, not `innerHTML` (DR-4).
- **Done condition:** A user can perform the approved flows from the browser; pending and completed states are visible and changeable; deletion requires confirmation; task text is rendered safely.
- **Validation:** Run `npm test`. Perform a manual browser check of registration/login, create, list, edit, delete confirmation, completion-state changes, logout, and error display. Verify user-provided title and description are rendered as text.
- **Requirements / AC:** FR-1 / AC-1, FR-2 / AC-2, FR-3 / AC-3, FR-4 / AC-4, FR-5 / AC-5; also covers DR-4.

### T-7 — Verify persistence across application restart and acceptance coverage

- **Target files:** `tests/tasks.test.js`, `tests/auth.test.js`, test helpers under `tests/helpers/`.
- **Dependencies:** T-2, T-3, T-4, T-5.
- **Work:** Add or complete automated acceptance coverage, including saving tasks, closing and reopening the application/database connection, and confirming saved tasks remain available. Confirm that tests use isolated databases (DR-5).
- **Done condition:** Automated tests demonstrate all six acceptance criteria, including persistence across an application restart, and relevant authentication, validation, ownership, expiry, and foreign-key cases.
- **Validation:** Run `npm test` using `node:test`. Confirm the restart test uses file-backed test storage rather than only an in-memory database; confirm the other tests are isolated.
- **Requirements / AC:** FR-1 / AC-1, FR-2 / AC-2, FR-3 / AC-3, FR-4 / AC-4, FR-5 / AC-5, FR-6 / NFR-1 / AC-6; also covers DR-2, DR-3, and DR-5.

### T-8 — Document setup and operational constraints

- **Target files:** `README.md`.
- **Dependencies:** T-1, T-5, T-6.
- **Work:** Document prerequisites, install and run commands, test command, application behavior, and the approved operational limits: single-process SQLite and an in-memory auth rate limiter that resets on restart (DR-6). Explain that the database is stored under ignored `data/`.
- **Done condition:** A developer can follow the README to install, run, and test the application, and the specified operational limits are documented.
- **Validation:** Follow the documented commands from a clean checkout or clean dependency state; run `npm test`; review the README for both DR-6 limits.
- **Requirements / AC:** Supports validation and use of FR-1 through FR-6 and AC-1 through AC-6; addresses DR-6.

## Dependencies and execution order

| Order | Task | Prerequisites |
|---:|---|---|
| 1 | T-1 — Project scaffold | None |
| 2 | T-2 — SQLite and test isolation | T-1 |
| 3 | T-3 — Authentication | T-2 |
| 4 | T-4 — Task operations | T-2, T-3 |
| 5 | T-5 — Express app and server | T-3, T-4 |
| 6 | T-6 — Browser interface | T-5 |
| 7 | T-7 — Acceptance and restart verification | T-2, T-3, T-4, T-5 |
| 8 | T-8 — README | T-1, T-5, T-6 |

The final validation should run after all tasks are complete: `npm test`, followed by the manual browser checks in T-6 and the documented setup check in T-8.

## Validation strategy

- **Automated tests:** Use Node’s built-in `node:test` runner through `npm test`; use built-in `fetch` or equivalent API-level requests against the app.
- **Database tests:** Use isolated test databases; include a file-backed test for restart persistence and a check for foreign-key enforcement.
- **Acceptance coverage:** Test each AC through the API and, where applicable, manually verify the browser flow.
- **Security and data-scope checks:** Test authentication requirements, session expiry and logout revocation, owner isolation, validation, and safe rendering.
- **Manual checks:** Verify register/login and each task flow in the browser, including delete confirmation and visible completion state.
- **Documentation check:** Follow README setup, run, and test instructions; verify it describes the single-process SQLite and in-memory rate-limit constraints.

## Acceptance-criteria traceability matrix

| Acceptance criterion | Implementing task(s) | Validation |
|---|---|---|
| **AC-1:** Create a task with title and description | T-4, T-6 | `npm test`: create and validation tests; manual browser creation check |
| **AC-2:** Show a list of the user’s tasks | T-4, T-6 | `npm test`: owner-scoped list test; manual browser list check |
| **AC-3:** Save edits to an existing task | T-4, T-6 | `npm test`: edit test, including DR-1 omission preserves description and empty string clears; manual browser edit check |
| **AC-4:** Delete a task so it is no longer listed | T-4, T-6 | `npm test`: delete and subsequent-list tests; manual confirmation and deletion check |
| **AC-5:** Set a task to completed or pending | T-4, T-6 | `npm test`: tests for both status transitions; manual control and visible-state check |
| **AC-6:** Keep saved tasks available after refresh | T-2, T-5, T-7 | `npm test`: file-backed application/database restart persistence test; manual browser refresh check |

## Design-review recommendation coverage

| Finding | Plan coverage |
|---|---|
| **DR-1:** Define update semantics and test both cases | T-4, T-7; title required, omitted description preserved, explicit empty string clears |
| **DR-2:** Enforce session expiry and test expiry/logout | T-3, T-7 |
| **DR-3:** Enable SQLite foreign keys on every connection | T-2, T-7 |
| **DR-4:** Provide register/login and visible status controls | T-6 |
| **DR-5:** Isolate tests and cover acceptance/security cases | T-2, T-7 |
| **DR-6:** Document SQLite and rate-limit limits | T-8 |

No design-review recommendations are deferred.

## Risks

- **Node.js 24 `node:sqlite` is experimental:** Isolate database interactions in `src/db.js`; run the database and persistence tests on the intended Node.js version.
- **Single-process SQLite deployment:** This is the approved architecture’s stated limit; document it in the README and do not imply multi-instance support.
- **In-memory auth rate limit resets on restart:** Document this operational limitation in the README.
- **Session expiry or foreign-key configuration omitted from a code path:** Address explicitly in T-3 and T-2, with regression tests.
- **Implementation does not honor DR-1 consistently across layers:** Make the update semantics explicit in validation/service tests and browser behavior.

## Decision record

- **Status:** Pending explicit user approval.
- **Approver:** None recorded.
- **Rationale:** This plan sequences implementation work from the approved requirements, architecture, and design review. The user requested that this stage not approve the plan.
- **Evidence:** Approved predecessor artifacts: `docs/KAN-143/01-requirements.md`, `docs/KAN-143/02-architecture.md`, and `docs/KAN-143/03-design-review.md`. This plan has not received explicit user approval.
- **Decision recorded at:** 2026-10-27T20:45:46.372+05:30

## Next action

Request explicit user approval of this implementation plan. Do not begin implementation until approval is recorded.

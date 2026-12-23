# KAN-143 — Architecture (greenfield, concrete)

## Status and scope

- **Stage:** 02 — Architecture (regenerated under the greenfield rule)
- **Decision:** **Approved** (2026-10-27T20:40:39.683+05:30)
- **Predecessor:** `docs/KAN-143/01-requirements.md` — approved 2026-10-27T20:10:40.597+05:30; it now includes proposed defaults DEC-1..DEC-9, which this architecture uses. Approving this artifact also accepts DEC-1..DEC-9.
- **Repository context:** `SoumyaRathi/GithubCopilotCapstone`, branch `main`, contains SDLC configuration only. No application source exists, so this is a greenfield design.

## Overview

A single Node.js web application serves a plain HTML/JS front end and a JSON REST API. Users register and log in; each user manages only their own tasks. Data is stored in a local SQLite file so tasks survive refreshes and restarts.

```
Browser (public/: HTML + JS)
   │  fetch JSON, HttpOnly session cookie
   ▼
Express app (src/app.js)
   ├─ routes/auth.js   → services/authService.js ┐
   ├─ routes/tasks.js  → services/taskService.js ┤→ db.js (node:sqlite) → data/todo.db
   └─ middleware: requireAuth, error handler     ┘
```

## Stack and rationale

| Choice | Detail | Alternatives considered |
|---|---|---|
| Runtime | Node.js 24 (available locally) | Python/Flask, .NET — no advantage; Node is already installed |
| Web framework | Express 4 (only runtime dependency) | Bare `http` module — more code, easier to get wrong |
| Storage | `node:sqlite` (built in, file-backed) | JSON file — weak concurrency; external DB — unneeded setup |
| Passwords | `crypto.scrypt` with per-user random salt | bcrypt — adds a native dependency |
| Sessions | Random 256-bit token stored hashed in DB, sent as `HttpOnly; SameSite=Strict` cookie | JWT — harder to revoke |
| Front end | Static HTML + vanilla JS | React — unnecessary build step for this scope |
| Tests | `node:test` + built-in `fetch` | Jest — extra dependency |

## Project layout

```
package.json
README.md
src/
  server.js          # starts the app on PORT (default 3000)
  app.js             # builds the Express app (exported for tests)
  db.js              # opens SQLite, creates schema
  routes/auth.js
  routes/tasks.js
  services/authService.js
  services/taskService.js
  middleware/requireAuth.js
  validation.js
public/
  index.html
  app.js
  styles.css
tests/
  auth.test.js
  tasks.test.js
```

## API contract

All bodies are JSON. Errors use `{ "error": "<message>" }`.

| Method & path | Auth | Request | Success | Errors |
|---|---|---|---|---|
| `POST /api/auth/register` | no | `{username, password}` | 201 `{id, username}` | 400 invalid, 409 username taken |
| `POST /api/auth/login` | no | `{username, password}` | 200 `{id, username}` + session cookie | 400 invalid, 401 bad credentials |
| `POST /api/auth/logout` | yes | — | 204, session removed | 401 |
| `GET /api/tasks` | yes | — | 200 `[Task]`, newest first (DEC-3) | 401 |
| `POST /api/tasks` | yes | `{title, description?}` | 201 `Task` with `completed:false` (DEC-4) | 400, 401 |
| `PUT /api/tasks/:id` | yes | `{title, description?}` | 200 `Task` | 400, 401, 404 |
| `PATCH /api/tasks/:id/status` | yes | `{completed: boolean}` | 200 `Task` | 400, 401, 404 |
| `DELETE /api/tasks/:id` | yes | — | 204 (permanent, DEC-6) | 401, 404 |

`Task` = `{ id, title, description, completed, createdAt, updatedAt }`. A task owned by another user returns 404, so its existence is not revealed.

## Data model

```sql
users(id INTEGER PK, username TEXT UNIQUE NOT NULL, password_hash TEXT NOT NULL,
      salt TEXT NOT NULL, created_at TEXT NOT NULL)
sessions(token_hash TEXT PK, user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
         expires_at TEXT NOT NULL)
tasks(id INTEGER PK, user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      title TEXT NOT NULL, description TEXT NOT NULL DEFAULT '',
      completed INTEGER NOT NULL DEFAULT 0, created_at TEXT NOT NULL, updated_at TEXT NOT NULL)
CREATE INDEX idx_tasks_user ON tasks(user_id, created_at DESC);
```

## Validation (DEC-1, DEC-2)

- Title: required, trimmed, 1–100 characters. Description: optional, at most 1000 characters. Values are stored as plain text.
- Username: 3–30 characters, letters/digits/underscore. Password: 8–128 characters.
- `:id` must be a positive integer; `completed` must be a boolean.
- The front end renders all user text with `textContent`, never `innerHTML`.
- All SQL uses prepared statements with bound parameters.

## Security

- `user_id` always comes from the session, never from the request body or URL.
- Every task query includes `AND user_id = ?`.
- Session cookie is `HttpOnly`, `SameSite=Strict`; a `Secure` flag is added when `NODE_ENV=production`. Sessions expire after 7 days.
- Login errors do not reveal whether the username exists.
- Request bodies are limited to 10 KB. A simple in-memory rate limit applies to the auth endpoints.
- No secrets are stored in source. The database file lives under `data/` and is git-ignored.

## Error handling

- Validation failures return 400 with a clear message.
- Missing or expired session returns 401.
- A task that is missing or not owned returns 404.
- Database or unexpected errors return 500 with a generic message and are logged server-side; a failed write is never reported as success.

## Traceability

| Requirement / AC | Components | DEC |
|---|---|---|
| FR-1, AC-1 Create | `POST /api/tasks`, `taskService.create`, `validation.js`, form in `public/` | DEC-1, 2, 4 |
| FR-2, AC-2 View | `GET /api/tasks`, `taskService.list`, task list in `public/` | DEC-3 |
| FR-3, AC-3 Edit | `PUT /api/tasks/:id`, `taskService.update` | DEC-5 |
| FR-4, AC-4 Delete | `DELETE /api/tasks/:id`, confirm dialog in `public/` | DEC-6 |
| FR-5, AC-5 Complete/pending | `PATCH /api/tasks/:id/status` | DEC-5 |
| FR-6, NFR-1, AC-6 Persistence | SQLite file via `db.js`; list reloads from server on page load | DEC-7 |
| "Registered user" | `/api/auth/*`, `sessions`, `requireAuth` | DEC-9 |

No requirement is unmapped.

## Design decisions

| Decision | Rationale |
|---|---|
| Single-page front end with a JSON API | Simple, testable endpoints; each acceptance criterion maps to one call |
| Local SQLite file | Satisfies refresh/restart persistence with no external service |
| Minimal built-in auth (DEC-9) | The story requires a registered user but defines no auth; this is simple, secure and replaceable |
| Hashed, expiring session tokens | A database leak does not expose usable sessions |
| 404 for other users' tasks | Prevents task-ID enumeration |

## Risks and constraints

- `node:sqlite` is marked experimental in Node 24 and prints a warning; the API used is stable enough for this scope. Mitigation: the dependency is isolated in `db.js`.
- Single-process, single-file database: not intended for multi-instance deployment; this is out of scope for the story.
- The in-memory rate limit resets on restart.
- DEC-1..DEC-9 are assumptions pending your approval; changing them later affects validation, UI and tests.

## Decision record

- **Status:** **Approved** (also accepts DEC-1..DEC-9)
- **Approver:** User (explicit approval in conversation)
- **Rationale:** Concrete architecture prepared from approved requirements and proposed defaults.
- **Evidence:** User message: “Approve KAN-143 architecture” (2026-10-27T20:40:39.683+05:30); `docs/KAN-143/01-requirements.md`; `.cache/KAN-143.github-context.json`.
- **Decision recorded at:** 2026-10-27T20:40:39.683+05:30

## Next action

Review and reply "Approve KAN-143 architecture" (this also accepts DEC-1..DEC-9). Stage 03 then re-runs against this design.

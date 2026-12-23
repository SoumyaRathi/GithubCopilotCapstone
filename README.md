# KAN-143 — Manage ToDo Tasks

A small web app to create, view, edit, delete and complete ToDo tasks. Tasks are saved on the server, so they remain after a page refresh or server restart.

## Prerequisites

- Node.js 24 or newer (uses the built-in `node:sqlite` module, which prints an experimental warning)

## Run

```
npm install
npm start
```

Open http://localhost:3000. Register an account, log in, then manage your tasks.

| Variable | Default | Purpose |
|---|---|---|
| `PORT` | `3000` | HTTP port |
| `DB_FILE` | `data/todo.db` | SQLite database file (the `data/` folder is git-ignored) |
| `NODE_ENV` | — | Set to `production` to mark the session cookie `Secure` (requires HTTPS) |

## Test

```
npm test
```

Tests use `node:test`, each with its own isolated database; the restart test uses a temporary file-backed database.

## Behavior

- Title: required, 1–100 characters. Description: optional, up to 1000 characters.
- Priority: `P1` (highest), `P2` or `P3` (lowest). Tasks created without one get `P3`.
- New tasks start as pending. By default tasks are listed newest first, completed and pending together.
- Due date: optional, a calendar date without a time (`YYYY-MM-DD`, years 1000–9999). Past dates are allowed.
- The list can be filtered by priority and by due date, and sorted by priority: `P1`, then `P2`, then `P3`, newest first within the same priority. The choices reset on logout or page reload.
- **Overdue** is a due date before today. **Due soon** is today through 7 days from today, inclusive. "Today" is the browser's local date. Tasks without a due date appear in neither.
- Completed tasks are included in the due filters, so a completed task with a past date appears under Overdue.
- Editing changes title, description, priority and due date. On update, the title is required; an omitted `description`, `priority` or `dueDate` keeps the stored value, an empty `description` clears it, and an empty or `null` `dueDate` clears it.
- A saved task that does not match the selected filters is hidden until they change.
- Deleting is permanent and asks for confirmation.
- Each user sees only their own tasks. Another user's task returns 404.
- Databases created before priorities existed are upgraded at startup; existing tasks get `P3`. Back up the database file first.
- Databases created before due dates existed are upgraded the same way; existing tasks have no due date.

## API

| Method & path | Notes |
|---|---|
| `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me` | Session cookie (`HttpOnly`, `SameSite=Strict`, 7 days) |
| `GET /api/tasks`, `POST /api/tasks` | List / create. `POST` accepts optional `priority` and `dueDate` |
| `GET /api/tasks?priority=P1&sort=priority` | Both parameters are optional. `priority` is `P1`, `P2` or `P3` (omit for all); `sort` is `priority`. Other values return 400 |
| `GET /api/tasks?due=soon&today=2026-05-01` | `due` is `soon` or `overdue`; `today` (the caller's local date) is required with it. Combines with `priority` and `sort`. Invalid values return 400 |
| `PUT /api/tasks/:id` | Edit title/description/priority/dueDate |
| `PATCH /api/tasks/:id/status` | Body `{ "completed": true\|false }` |
| `DELETE /api/tasks/:id` | Permanent delete |

## Operational limits

- Single process with a single local SQLite file; not intended for multiple server instances.
- The authentication rate limiter is in memory and resets when the server restarts.
- `node:sqlite` is experimental in Node 24; database access is isolated in `src/db.js`.

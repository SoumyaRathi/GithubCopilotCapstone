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
- The list can be filtered by priority and sorted by priority: `P1`, then `P2`, then `P3`, newest first within the same priority. The choice resets on logout or page reload.
- Editing changes title, description and priority. On update, the title is required; an omitted `description` or `priority` keeps the stored value, and an empty `description` clears it.
- A saved task that does not match the selected filter is hidden until the filter changes.
- Deleting is permanent and asks for confirmation.
- Each user sees only their own tasks. Another user's task returns 404.
- Databases created before priorities existed are upgraded at startup; existing tasks get `P3`. Back up the database file first.

## API

| Method & path | Notes |
|---|---|
| `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me` | Session cookie (`HttpOnly`, `SameSite=Strict`, 7 days) |
| `GET /api/tasks`, `POST /api/tasks` | List / create. `POST` accepts an optional `priority` |
| `GET /api/tasks?priority=P1&sort=priority` | Both parameters are optional. `priority` is `P1`, `P2` or `P3` (omit for all); `sort` is `priority`. Other values return 400 |
| `PUT /api/tasks/:id` | Edit title/description/priority |
| `PATCH /api/tasks/:id/status` | Body `{ "completed": true\|false }` |
| `DELETE /api/tasks/:id` | Permanent delete |

## Operational limits

- Single process with a single local SQLite file; not intended for multiple server instances.
- The authentication rate limiter is in memory and resets when the server restarts.
- `node:sqlite` is experimental in Node 24; database access is isolated in `src/db.js`.

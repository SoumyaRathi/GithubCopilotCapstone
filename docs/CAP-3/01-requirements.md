# CAP-3 — Requirements

**Status:** Approved

## Metadata

| Field | Value |
|---|---|
| Key | [CAP-3](https://soumyarathi57.atlassian.net/browse/CAP-3) |
| Title | Add todo priorities (P1/P2/P3) with filter and sort |
| Type | Story |
| Status | To Do |
| Priority | Jira field: Medium; description: High (see OQ-5) |
| Estimate | 3 SP |
| Project | CAP (CapstoneCodemie) |
| Reporter / Assignee | Soumya Rathi / Unassigned |
| Updated | 2026-12-01 15:11:54 IST |

## User story

Derived from the Jira business context (the story has no "As a…" statement):
as a todo user, I want to give todos a priority and filter and sort by it, so that I can find and act on the most important ones.

## Context

The existing app (Express, `node:sqlite`, vanilla JS UI) supports per-user task create, list, edit, complete and delete. Tasks have no priority. The list is ordered newest first. The baseline `npm test` run passes 22/22.

## Functional requirements

| ID | Requirement | Source |
|---|---|---|
| FR-1 | A todo has a priority with allowed values `P1`, `P2`, `P3`. It is stored and returned by the API. | FR 1, DoD 1 |
| FR-2 | The UI captures priority on create and lets the user change it on edit. | FR 2 |
| FR-3 | The todo list displays each todo's priority. | DoD 2 |
| FR-4 | The list UI filters by All, P1, P2 or P3. | FR 3 |
| FR-5 | The list UI sorts by priority. | FR 4 |
| FR-6 | The list API returns todos filtered by priority. | FR 5 |
| FR-7 | The list API returns todos sorted by priority. | FR 6 |
| FR-8 | The API validates priority values and filter and sort parameters. | Constraint 1, DoD 4 |
| FR-9 | Sort order is deterministic and documented: P1, then P2, then P3. | Constraint 2 |

## Acceptance criteria

Jira has no separate acceptance criteria section. AC-1 to AC-5 come from the Definition of Done. The detail in brackets depends on the proposed answers below.

| ID | Criterion |
|---|---|
| AC-1 | Priority is stored and returned for todos (including after a restart). |
| AC-2 | The UI lets the user select priority on create and edit, and shows it in the list. |
| AC-3 | The UI filters and sorts by priority (filter and sort can be combined). |
| AC-4 | The API supports filter and sort parameters with validation (invalid values return 400 and change nothing). |
| AC-5 | Automated tests cover the new behavior (and existing tests still pass). |

## Non-functional constraints

These follow the existing app and project security standards; they are not stated in CAP-3.

- Keep per-user isolation: filter and sort only the signed-in user's todos.
- Use parameterized queries. Never interpolate request values into SQL.
- Render values without `innerHTML`; new controls must be labelled and keyboard accessible.
- Existing data must survive the schema change.

## Scope

- **In:** priority storage, API accept/return/filter/sort, UI set/display/filter/sort, tests, README.
- **Out:** recurring todos, bulk actions, undo delete, account management, session persistence, pagination.

## Open questions

Approving these requirements accepts the proposed answers, which are not Jira facts.

| ID | Question | Proposed answer |
|---|---|---|
| OQ-1 | DoD mentions "the scenarios below", but none are listed. What are they? | Derive them from AC-1 to AC-5: default, create/update, invalid value, filter, sort, combined, migration, user isolation. |
| OQ-2 | The "Phase 1 impacted files list" was not provided. Which files may change? | Only those needed for this story: `src/db.js`, `src/validation.js`, `src/services/taskService.js`, `src/routes/tasks.js`, `public/*`, `tests/*`, `README.md`. |
| OQ-3 | What priority applies to existing todos, and to new ones when omitted? | `P3`, so no todo is raised in importance without the user choosing it. |
| OQ-4 | "Rejected/ignored": which applies? | Reject with HTTP 400, matching current validation. |
| OQ-5 | Jira priority is Medium but the description says High. | Delivery metadata only; no effect on behavior. |
| OQ-6 | Sort direction, tie-break and default order? | P1 to P3 only, ties newest first. Without a sort request, keep newest first. |
| OQ-7 | What if an edit request omits priority? | Keep the stored value, as for description. |

## Assumptions

- A-1: CAP-3 extends the to-do app in this workspace (built under KAN-143).
- A-2: Filter and sort selections need not persist across page reloads.

## Dependencies

- A migration that adds priority to existing databases. `CREATE TABLE IF NOT EXISTS` alone will not add the column.
- Jira returned no comments or remote links.

## Risks

- R-1: A faulty or non-repeatable migration could stop startup on an existing database.
- R-2: The intended test scenarios and file list may differ from the proposed answers.
- R-3: This workspace is not a Git repository. The target repository and branch must be confirmed before stage 08.

## Evidence

- Jira MCP retrieval of CAP-3 on 2026-12-23; cached in `.cache/CAP-3.atlassian-issue.json` (reporter contact details omitted).
- Code inspected: `src/db.js`, `src/services/taskService.js`, `src/routes/tasks.js`, `src/validation.js`, `public/app.js`, `public/index.html`.
- `npm test`: 22 passed, 0 failed.

## Approval

| Field | Value |
|---|---|
| Decision | approved |
| Approver | User (explicit approval in conversation) |
| Rationale | User approved the requirements, accepting the proposed answers to OQ-1 to OQ-7. |
| Evidence | User message: "Approve CAP-3 requirements". |
| Timestamp | 2026-12-23T18:28:30+05:30 |
| Next agent | `02-architecture.agent.md` (after `approved`) |

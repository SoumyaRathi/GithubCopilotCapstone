# CAP-17 — Requirements

**Status:** Approved

## Metadata

| Field | Value |
|---|---|
| Key | [CAP-17](https://soumyarathi57.atlassian.net/browse/CAP-17) |
| Title | Add todo due date field and “Due soon/Overdue” filters |
| Type | Story |
| Status | To Do |
| Priority | Medium |
| Estimate | 5 SP (from description) |
| Project | CAP (CapstoneCodemie) |
| Reporter / Assignee | Soumya Rathi / Unassigned |
| Updated | 2026-12-14 21:31:26 IST |

## User story

Derived from the Jira business context (the story has no "As a…" statement):
as a todo user, I want to set a due date and filter for due-soon and overdue todos, so that I can plan and follow up on time-sensitive work.

## Context

The existing app (Express, `node:sqlite`, vanilla JS UI) supports per-user task create, list, edit, complete and delete, plus priority filter and sort (CAP-3). Tasks have no due date. No due-soon window is configured. The list and the priority filter include completed tasks. The baseline `npm test` run passes 28/28.

## Functional requirements

| ID | Requirement | Source |
|---|---|---|
| FR-1 | A todo has an optional due date with day precision. It is stored and returned by the API. | FR 1, Scope, Constraint 1, DoD 1 |
| FR-2 | The UI lets the user set the due date on create, and set, change or clear it on edit. | FR 1, DoD 2 |
| FR-3 | The todo list displays the due date. | Scope ("surface it in the UI") |
| FR-4 | The UI and list API provide a "Due soon" filter: due date from today through today + 7 days, inclusive. | FR 2 |
| FR-5 | The UI and list API provide an "Overdue" filter: due date strictly before today. | FR 2 |
| FR-6 | "Today" is the user's local date. | FR 2, Constraint 1 |
| FR-7 | Todos without a due date never appear in either due filter. | FR 1 |
| FR-8 | Completed todos follow the existing list-filter behavior (see OQ-1). | FR 2 |

## Acceptance criteria

Jira has no separate acceptance criteria section. AC-1 to AC-5 come from the Definition of Done. The detail in brackets depends on the proposed answers below.

| ID | Criterion |
|---|---|
| AC-1 | A todo supports an optional due date that persists (including after a restart) and is returned by the API. |
| AC-2 | The UI sets and clears the due date on create and edit (an invalid date returns 400 and changes nothing). |
| AC-3 | "Due soon" and "Overdue" filter correctly: yesterday is overdue only; today and today + 7 are due soon only; today + 8 and no due date appear in neither. |
| AC-4 | Automated tests cover the scenarios (see OQ-2). |
| AC-5 | Existing todo CRUD, priority filter and sort do not regress. |

## Non-functional constraints

The first is from CAP-17. The rest follow the existing app and project security standards.

- No unrelated features.
- Keep per-user isolation on filtered lists.
- Use parameterized queries and validate all request values.
- Render values without `innerHTML`; new controls must be labelled and keyboard accessible.
- Existing data must survive the schema change.

## Scope

- **In:** due date storage, API accept/return/filter, UI set/clear/display/filter, tests, README.
- **Out:** sort by due date, time of day, reminders or notifications, recurrence, configurable window setting.

## Open questions

Approving these requirements accepts the proposed answers, which are not Jira facts.

| ID | Question | Proposed answer |
|---|---|---|
| OQ-1 | Do completed todos appear in "Due soon" and "Overdue"? | **Yes.** Current list filters include completed tasks, so the story's consistency rule applies. A completed task with a past date will show under "Overdue", marked "Completed". |
| OQ-2 | DoD mentions "scenarios below", but none are listed. What are they? | Derive them: create/set/change/clear, no date, date boundaries (AC-3), completed, invalid date, combined with priority, migration, user isolation, regression. |
| OQ-3 | The "Phase 1 impacted files list" was not provided. Which files may change? | Only those needed: `src/db.js`, `src/validation.js`, `src/services/taskService.js`, `src/routes/tasks.js`, `public/*`, `tests/*`, `README.md`. |
| OQ-4 | How do the due filters interact with priority filter and sort? | One due filter control (All / Due soon / Overdue) that combines with priority filter and sort. |
| OQ-5 | Are past due dates allowed on create or edit? | Yes. They are immediately overdue. |
| OQ-6 | What if an edit request omits the due date? | Keep the stored value, as for description and priority. An explicit empty value clears it. |
| OQ-7 | Is N = 7 correct? | Yes. The app has no configured default. |

## Assumptions

- A-1: CAP-17 extends the to-do app in this workspace.
- A-2: Filter selections need not persist across page reloads, as today.

## Dependencies

- Jira lists none. A migration is needed to add the due date to existing databases.
- Jira returned no comments or remote links.

## Risks

- R-1: The server's date can differ from the user's local date, which would misclassify todos near midnight. Stage 02 must address this.
- R-2: A faulty migration could stop startup on an existing database.
- R-3: The intended test scenarios and file list may differ from the proposed answers.
- R-4: `.cache/*.json` is not git-ignored, so stage 08 must keep it out of the commit.

## Evidence

- Jira MCP retrieval of CAP-17 on 2026-12-23; cached in `.cache/CAP-17.atlassian-issue.json` (reporter contact details omitted).
- Code inspected: `src/db.js`, `src/services/taskService.js`, `src/routes/tasks.js`, `src/validation.js`, `public/app.js`, `public/index.html`, `README.md`.
- `npm test`: 28 passed, 0 failed.

## Approval

| Field | Value |
|---|---|
| Decision | approved |
| Approver | User (explicit approval in conversation) |
| Rationale | User approved the requirements, accepting the proposed answers to OQ-1 to OQ-7. |
| Evidence | User message: "Approve CAP-17 requirements". |
| Timestamp | 2026-12-23T20:04:52+05:30 |
| Next agent | `02-architecture.agent.md` (after `approved`) |

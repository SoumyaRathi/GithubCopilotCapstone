# CAP-17 — Design Review

**Status:** Approved

**Inputs:** [02-architecture.md](./02-architecture.md) (approved), [01-requirements.md](./01-requirements.md)

**Outcome:** Ready for implementation planning. No High findings.

## Requirements coverage

| Requirement | Design coverage | Result |
|---|---|---|
| FR-1 | Data model, Task JSON, AD-8 | Covered |
| FR-2 | UI form, POST/PUT, AD-5 | Covered (DR-1, DR-3) |
| FR-3 | UI list | Covered |
| FR-4, FR-5 | AD-4, AD-6, AD-9, filter rules | Covered (DR-4) |
| FR-6 | AD-7 | Covered |
| FR-7 | Filter rules | Covered |
| FR-8 | AD-1 | Covered (DR-7) |

## Findings

| ID | Severity | Finding | Recommendation | Evidence |
|---|---|---|---|---|
| DR-1 | Medium | The service keeps an omitted priority with `??`. Copying that for `dueDate` would turn an explicit clear (`null`) back into the old date. | Normalize `""` to `null`, keep omitted as `undefined`, and fall back only when `undefined`. Test omit, `null` and `""`. | `src/services/taskService.js` update |
| DR-2 | Medium | A regular expression test converts its input to text, so `["2026-01-01"]` would pass a format check alone. | Require `typeof value === 'string'` first. Test array, number and object values. | `src/validation.js` pattern checks |
| DR-3 | Medium | A button without `type="button"` submits the form, and a button inside the date `<label>` confuses its accessible name. | Make "Clear date" a `type="button"` outside the label, and reset the date only. | `public/index.html` task form |
| DR-4 | Low | `toISOString` returns a six-digit year past 9999, which breaks string comparison. | Apply the `9999-12-31` cap on the computed date before formatting. Test `today=9999-12-31`. | Architecture filter rules |
| DR-5 | Medium | The only migration test starts from the pre-priority schema, not the current CAP-3 schema. | Add a test that upgrades a database with `priority` but no `due_date`, opened twice. | `tests/tasks.test.js` |
| DR-6 | Low | The browser date input allows years outside the accepted range, and reports a partly typed date as empty. | Set `min="1000-01-01"` and `max="9999-12-31"`, and keep native form validation (no `novalidate`) so partial input blocks saving. Check manually. | HTML date input behavior |
| DR-7 | Low | Completed tasks with past dates show under "Overdue", which users may not expect. This is the approved behavior (AD-1). | State it in the README. | OQ-1 |
| DR-8 | Low | The empty-list message and logout reset only know about the priority filter. | Include the due filter in both. | `public/app.js` |
| DR-9 | Low | "Repeated parameters return 400" and "`today` is ignored without `due`" overlap. | Validate `today` only when `due` is present; reject `due=` as `priority=` is rejected today. | Architecture interfaces |

## Other checks

| Area | Result |
|---|---|
| Security | Queries stay scoped to the session user with bound parameters. `today` cannot widen access. Rendering stays `textContent`. |
| Accessibility | Native labelled controls; due state is not color-only (see DR-3). |
| Runtime | The UI is served by Express, not `file://`. No new dependencies; Node 24 as today. |
| Compatibility | Existing tests do not depend on the exact task shape in a way `dueDate` breaks. Routes need no change. |
| Pipeline and docs | `npm test` picks up `tests/*.test.js`. README needs behavior, API and upgrade notes. |

## Carry forward to stage 04

DR-1 to DR-9.

## Evidence

Inspected `tests/tasks.test.js`, `tests/helpers/setup.js`, `package.json`, `src/app.js`, `src/db.js`, `src/validation.js`, `src/services/taskService.js`, `public/*`. Review only; no code changed and no tests run in this stage.

## Approval

| Field | Value |
|---|---|
| Decision | approved |
| Approver | User (explicit approval in conversation) |
| Rationale | User approved the design review; DR-1 to DR-9 carry forward. |
| Evidence | User message: "Approve CAP-17 design review". |
| Timestamp | 2026-12-23T20:09:34+05:30 |
| Next agent | `04-implementation-planner.agent.md` (after `approved`) |

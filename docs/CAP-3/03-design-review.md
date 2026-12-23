# CAP-3 — Design Review

**Status:** Approved
**Input:** [02-architecture.md](./02-architecture.md) (approved 2026-12-23T18:32:43+05:30)

## Verdict

Ready for implementation planning. No High findings.

## Requirements coverage

| Requirement | Design | Covered |
|---|---|---|
| FR-1 | AD-1, AD-2, AD-6 | Yes |
| FR-2 | UI selector, AD-6 | Yes |
| FR-3 | UI label | Yes (see DR-4) |
| FR-4 | AD-3, AD-9, AD-10 | Yes (see DR-2, DR-3) |
| FR-5 | AD-3, UI selector | Yes |
| FR-6 | AD-4, AD-8 | Yes (see DR-1) |
| FR-7 | AD-4, AD-7 | Yes |
| FR-8 | AD-5, AD-6 | Yes |
| FR-9 | AD-7 | Yes (see DR-5) |

## Findings

| ID | Severity | Finding | Recommendation | Evidence |
|---|---|---|---|---|
| DR-1 | Medium | Absent query parameters are `undefined`, which `node:sqlite` cannot bind, so an unfiltered list would fail. | Pass `null` to the statement when there is no filter, and test the unfiltered list. | Probe: "Provided value cannot be bound to SQLite parameter 1." |
| DR-2 | Medium | AD-10 resets selections on logout, but session expiry calls `showLoggedOut` without the logout handler, so the next user in the same page could inherit them. | Reset filter and sort inside `showLoggedOut`, and invalidate in-flight list requests there (AD-9). | `public/app.js`: `api` calls `showLoggedOut` on 401. |
| DR-3 | Low | The empty message is fixed as "No tasks yet.", which is wrong for an empty filter result. | Set the message text from the active filter on every render. | `public/index.html`: `#empty`. |
| DR-4 | Low | A bare "P1" label can be unclear to screen reader users. | Render "Priority: P1". | Accessibility check. |
| DR-5 | Low | The README says editing changes title and description only, and it documents no query parameters. | Update the Behavior and API sections. | `README.md`. |
| DR-6 | Low | The migration is only proven if tested against the old schema. | Create a file database with the old `tasks` table and rows, open it twice with `openDb`, then check `P3` and the constraint. | Test helpers only create current-schema databases. |

## Checks

| Area | Result |
|---|---|
| Migration | Pass. `ALTER TABLE` with `NOT NULL DEFAULT` and `CHECK` keeps rows as `P3` and rejects `P4`. |
| Query parsing | Pass. Repeated and bracket parameters arrive as arrays or objects, so AD-5 must accept exact strings only. |
| Security | Pass. Per-user scoping, bound parameters and `textContent` are kept; no new cross-site request surface on `GET`. |
| Accessibility | Pass with DR-4. |
| Runtime | Pass. Node `node:sqlite`, served over HTTP; no new dependencies. |
| Pipeline consistency | Pass. `npm test` picks up `tests/*.test.js`. |

## Carry forward to stage 04

DR-1 to DR-6.

## Accepted behavior

AD-10: a saved task that does not match the active filter is hidden until the filter changes.

## Evidence

A Node probe on 2026-12-23 against in-memory SQLite and a temporary local Express server confirmed the migration, constraint, `undefined` binding and query parsing behavior.

## Approval

| Field | Value |
|---|---|
| Decision | approved |
| Approver | User (explicit approval in conversation) |
| Rationale | User approved the design review; DR-1 to DR-6 carried into the plan. |
| Evidence | User message: "Approve CAP-3 design review". |
| Timestamp | 2026-12-23T18:37:25+05:30 |
| Next agent | `04-implementation-planner.agent.md` (after `approved`) |

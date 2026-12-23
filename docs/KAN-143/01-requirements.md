# KAN-143 — Requirements

## Jira summary

| Field | Jira value |
|---|---|
| Key | KAN-143 |
| Summary | Manage ToDo Tasks |
| Issue type | Story |
| Status | To Do |
| Priority | Medium |
| Assignee | Unassigned |
| Updated | 2026-10-27 19:36:21 India Standard Time |
| Description | As a registered user, I want to create, view, update, and delete my ToDo tasks so that I can organize and track my daily activities efficiently. |

**Dependencies / issue links:** Jira MCP's full issue response did not include an `issuelinks` field. A follow-up `jira_get_issue` request for `issuelinks,updated` returned the key and updated value but did not expose `issuelinks`. A Jira search using `issue in linkedIssues("KAN-143")` returned no issues. Therefore, no linked dependencies were found by the available Jira checks; the omitted `issuelinks` field limits confirmation that all Jira link data was exposed.

## Functional requirements

- **FR-1 — Create a task:** A registered user can create a ToDo task by supplying a title and description. Source: Jira user story and acceptance criterion 1.
- **FR-2 — View tasks:** A registered user can view a list of their ToDo tasks. Source: Jira acceptance criterion 2 and “my ToDo tasks” in the user story.
- **FR-3 — Edit a task:** A registered user can edit an existing ToDo task. Source: Jira user story and acceptance criterion 3.
- **FR-4 — Delete a task:** A registered user can delete a ToDo task. Source: Jira user story and acceptance criterion 4.
- **FR-5 — Change completion state:** A registered user can mark a task completed or pending. Source: Jira acceptance criterion 5.
- **FR-6 — Preserve tasks across refresh:** Tasks remain available after the application is refreshed. Source: Jira acceptance criterion 6.

## Non-functional requirements

- **NFR-1 — Persistence across refresh:** Task data must remain available after an application refresh, as explicitly required by Jira acceptance criterion 6. This requirement specifies the observable outcome only; Jira does not specify persistence technology, duration, or other durability guarantees.
- **No other non-functional requirements were specified in the Jira story.**

## Acceptance criteria

- **AC-1:** Given a registered user, when they provide a task title and description and submit task creation, then a task is created with those values.
- **AC-2:** Given a registered user with tasks, when they view their tasks, then a list of all their tasks is shown.
- **AC-3:** Given an existing task, when the user edits and saves it, then the task reflects the edited information.
- **AC-4:** Given an existing task, when the user deletes it, then it is no longer included in their tasks.
- **AC-5:** Given an existing task, when the user marks it completed or pending, then the task has the selected completion state.
- **AC-6:** Given saved tasks, when the application is refreshed, then those tasks remain available.

## Assumptions

- The user story's “registered user” is the actor for the task operations in this story.
- “Their tasks” means tasks associated with that user; exact identity, account, and access rules are not defined by the story.
- “After refreshing the application” is the persistence boundary stated by Jira; broader durability expectations are not assumed.

## Out of scope

- Any solution design, architecture, technology, data model, or repository-specific behavior.
- Authentication, registration, account recovery, and authorization details beyond the story's named actor and “their tasks.”
- Task fields or behaviors beyond those stated (title, description, edit, delete, completion state, list, and persistence across refresh).
- Collaboration, sharing, task assignment, reminders, scheduling, search, sorting, filtering, and task limits.
- Persistence guarantees beyond availability after a refresh.

## Open questions

1. What are the validation rules for title and description (requiredness, length limits, and allowed content)?
2. Is an empty description valid, and what should happen when a required value is missing?
3. Does “all their tasks” mean all tasks regardless of completion state, and are any ordering, filtering, or pagination expectations intended?
4. What is the initial completion state for a newly created task?
5. What does “edit an existing task” allow the user to change—only title and description, or also completion state?
6. Should deletion be permanent, or should deleted tasks be recoverable?
7. Does refresh persistence imply any requirements beyond surviving a page/application refresh (for example, duration or behavior across sessions/devices)?
8. The issue response omitted `issuelinks` despite an explicit field request. Are there dependencies or related issues maintained in Jira that should be added or confirmed?

## Proposed default decisions (accepted when this artifact or the architecture built on it is approved)

Each default is derived only from the story's intent and answers the matching open question.

- **DEC-1 (Q1):** Title is required, trimmed, 1–100 characters. Description is optional, up to 1000 characters. Both are treated as plain text.
- **DEC-2 (Q2):** An empty description is valid. A missing or blank title is rejected with a validation error.
- **DEC-3 (Q3):** The list shows all of the user's tasks regardless of state, newest first, with no filtering or pagination.
- **DEC-4 (Q4):** A new task starts as `pending`.
- **DEC-5 (Q5):** Edit changes title and description only; completion state changes through the separate mark action.
- **DEC-6 (Q6):** Deletion is permanent, with a confirmation step in the UI.
- **DEC-7 (Q7):** Persistence means tasks survive refresh and browser/server restarts, using server-side storage.
- **DEC-8 (Q8):** No Jira dependencies are assumed beyond the linked-issue search result.
- **DEC-9 (identity):** "Registered user" is met by a minimal register/login using a username and a hashed password, with a session token. Tasks are scoped to the logged-in user.

## Risks

- The issue does not define input validation, initial task state, deletion recovery, or task-list behavior; these ambiguities could lead to inconsistent acceptance decisions.
- The Jira MCP response did not expose the `issuelinks` field. The `linkedIssues` search returned no matches, but the omitted field leaves some uncertainty in link-data visibility.
- The repository context is unresolved. No repository structure, implementation details, or design assumptions are included in this artifact.
- No additional non-functional requirements are present in the story, so quality expectations beyond refresh persistence remain unspecified.

## Decision record

- **Status:** Approved.
- **Approver:** User (explicit approval in conversation).
- **Approval timestamp:** 2026-10-27T20:10:40.597+05:30
- **Rationale:** The user explicitly approved the KAN-143 requirements.
- **Evidence:** User message: “Approve KAN-143 requirements”. Jira issue KAN-143 was retrieved via Jira MCP; cached response at `.cache/KAN-143.atlassian-issue.json`; Jira `linkedIssues("KAN-143")` search returned no issues.
- **Decision recorded at:** 2026-10-27T20:10:40.597+05:30

## Next action

Proceed to architecture using this approved artifact. Carry the open questions and unresolved repository context forward as explicit risks; do not treat them as answered.

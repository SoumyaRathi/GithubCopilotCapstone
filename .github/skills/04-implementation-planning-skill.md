# Skill: Implementation Planning

Reusable capability for turning design findings into ordered, verifiable tasks.

## When to use
`04-implementation-planner`, after stage 03 is approved.

## Steps
1. Define the file layout.
2. Convert components and accepted recommendations into small tasks (`T-n`) with target files and done conditions.
3. Order tasks by dependency and identify prerequisites.
4. Map each task to requirement and acceptance criteria IDs.
5. Define validation per task: test, command, or manual check.
6. Record risks, mitigations, and out-of-scope items.
7. Write `docs/<story-id>/04-impl-plan.md` and record the decision.

## Failure handling
If a design finding has no task, or a task has no requirement or finding, fix the plan before requesting approval.
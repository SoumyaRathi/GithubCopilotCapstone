# Skill: Design Review

Reusable capability for assessing whether an architecture is ready to implement.

## When to use
`03-design-review`, after stage 02 is approved.

## Steps
1. Confirm the architecture artifact is `approved`.
2. Build a coverage table: each requirement against the component that satisfies it.
3. Review interfaces, data flow, error handling, security, performance, testability, and maintainability.
4. Record each finding with ID (`DR-n`), severity (`blocker`, `major`, `minor`, `suggestion`), evidence, and recommendation.
6. Summarize the recommendations stage 04 must carry forward.

## Failure handling
An unresolved High finding blocks approval; report it with the required change.
# Skill: Release Verification

Reusable capability for proving traceability and release readiness before a PR. Also serves as the PR validation guard that `08-pr-creator` re-runs.

## When to use
`07-verification` (to produce `docs/<story-id>/07-verification-report.md`), after stage 06 is approved, and `08-pr-creator` (as a final guard before calling the `github` MCP server).

## Steps
1. Confirm the code review is `approved`.
2. Build a traceability matrix: requirement -> architecture -> task -> change -> evidence.
3. Run project tests and checks; record commands and results.
4. Confirm every acceptance criterion has passing evidence.
5. Confirm no open `blocker` or `major` findings in stages 03 and 06.
6. Build the approval chain table for stages 01-06 from the artifacts and `pipeline-state.json`.
7. State readiness: Ready, Conditionally ready, or Not ready, with the reason.

## Failure handling
Any failing or unexecuted required check prevents "Ready"; list it explicitly and do not proceed to stage 08. On any failure, `08-pr-creator` must not open a PR; route back to the stage 07 report for the user to action.
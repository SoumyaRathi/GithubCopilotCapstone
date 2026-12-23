---
description: "Stage 07: verify completeness, traceability, and release readiness."
agent: "Verification Agent"
---
Run stage 07 for Jira story `${input:storyId:Jira key, e.g. CAP-17}`.

- Follow `.github/instructions/07-verification.instructions.md` and `.github/skills/07-release-verification-skill.md`.
- Proceed only if `docs/<story-id>/06-code-review.md` is approved.
- Confirm the stage 01-06 artifacts and approvals, and run the project tests (`npm test`).
- Write `docs/<story-id>/07-verification-report.md` with evidence, traceability, open items, risks, and a readiness statement.
- Leave the release-readiness decision `pending` until I reply.
---
name: brain-verification
description: Prove that an engineering outcome meets its acceptance criteria with risk-proportional checks. Use after changes, during debugging, before completion, or whenever evidence quality needs assessment.
---

# Brain Verification

Verification connects the contract to observable evidence.

## Choose checks

Start narrow and expand by risk:

1. inspect the diff and affected artifacts;
2. run the closest unit or regression test;
3. run typecheck, lint, build, or integration checks relevant to changed boundaries;
4. exercise failure paths, platform differences, and data compatibility when material;
5. use an end-to-end path for cross-component behavior.

## Evaluate evidence

- Confirm the check exercised the intended path.
- Record exact commands, pass/fail state, and meaningful output.
- Treat skipped, unavailable, flaky, or pre-existing failures distinctly.
- Do not weaken a test merely to make it pass.
- Keep a mutation task active or blocked while required checks are missing or failing.

Use `brain task checkpoint --check "..." --result pass|fail --evidence "..."` when task state is active. Complete only when every required item passes.

Read [references/evidence.md](references/evidence.md) for evidence quality levels.

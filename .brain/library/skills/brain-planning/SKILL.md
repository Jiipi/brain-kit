---
name: brain-planning
description: Turn an engineering goal into a scoped, verifiable sequence. Use for multi-file changes, migrations, risky fixes, cross-component work, or when implementation order and acceptance evidence need to be explicit.
---

# Brain Planning

Plan from repository evidence, not from the request alone.

## Build the plan

1. State the outcome and non-goals.
2. Identify affected boundaries and compatibility constraints.
3. Convert acceptance criteria into executable or inspectable checks.
4. Order steps so uncertain or high-risk assumptions are tested early.
5. Include rollback or preservation measures for destructive or format-sensitive work.
6. Keep steps outcome-oriented and small enough to verify independently.

## Decide whether to ask

Ask only when an answer changes architecture, public behavior, data handling, security posture, or a costly implementation choice. Make a documented, reversible assumption for low-impact gaps.

## Maintain the plan

Keep at most one step in progress. Update the plan when evidence invalidates a step; do not silently continue under stale assumptions. A plan ends in verification and a comparison against the contract, not merely in editing.

Read [references/risk-matrix.md](references/risk-matrix.md) when deciding verification depth.

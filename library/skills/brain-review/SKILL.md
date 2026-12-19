---
name: brain-review
description: Review code or a change set for concrete correctness, security, compatibility, and test risks. Use for diffs, pull requests, implementation audits, or pre-release review; prioritize actionable findings over summaries.
---

# Brain Review

Review behavior, not style preferences.

## Establish scope

Read applicable instructions, the change set, affected call paths, public contracts, and nearby tests. Distinguish pre-existing issues from regressions introduced by the change.

## Search for findings

Prioritize:

1. incorrect results, crashes, or data loss;
2. security or permission boundary failures;
3. concurrency, lifecycle, cleanup, and retry errors;
4. compatibility and migration breaks;
5. missing tests for realistic regressions;
6. material maintainability issues that create likely defects.

For each finding, give a tight location, triggering scenario, impact, and repair direction. Avoid speculative findings without a plausible execution path. If no actionable finding remains, say so and state verification gaps.

Read [references/severity.md](references/severity.md) for consistent prioritization.

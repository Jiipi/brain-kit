---
name: brain-implementation
description: Implement repository changes with minimal scope, preserved user work, and evidence-driven iteration. Use after the behavior contract and relevant code path are understood.
---

# Brain Implementation

Make the smallest coherent change that satisfies the contract.

## Work safely

- Read the exact files and neighboring conventions before editing.
- Preserve unrelated user changes and avoid broad rewrites.
- Keep public behavior compatible unless the contract explicitly changes it.
- Validate paths and targets before destructive or recursive operations.
- Do not hide real commands behind a generic wrapper; host approval must see the actual action.
- Never bypass sandbox, approval, hook trust, or repository policy.

## Implement in testable slices

1. Add or identify a failing check when practical.
2. Change one behavior boundary at a time.
3. Run the nearest check and inspect the actual diff.
4. Handle errors at the layer that owns the recovery decision.
5. Update documentation and configuration when the public contract changes.

Avoid speculative abstractions, unrelated cleanup, silent fallback behavior, and compatibility shims without a demonstrated need.

Use `brain-verification` before completion and `brain-simplification` after behavior is proven.

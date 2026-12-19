---
name: brain-simplification
description: Reduce accidental complexity while preserving proven behavior. Use after verification, during focused refactors, or when duplicated control flow and unnecessary abstractions make maintenance risky.
---

# Brain Simplification

Simplify only with a stable behavior oracle.

## Find accidental complexity

Look for duplicated branches, needless indirection, dead compatibility layers, premature generalization, hidden state, and error handling at the wrong layer. Distinguish domain complexity from implementation complexity.

## Simplify safely

1. Identify the behavior and tests that must remain unchanged.
2. Remove one source of complexity at a time.
3. Prefer explicit data flow and standard language/platform facilities.
4. Keep public interfaces stable unless change is authorized.
5. Re-run the behavior oracle after each meaningful reduction.

Do not mix broad cleanup into an unrelated fix. Stop when further reduction would obscure intent, weaken diagnostics, or require speculative architecture.

Read [references/simplification-review.md](references/simplification-review.md) for the final pass.

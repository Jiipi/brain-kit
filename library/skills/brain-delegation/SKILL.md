---
name: brain-delegation
description: Split independent work into bounded contracts when the host and user permit delegation. Use for parallel research, independent test areas, or separable implementation modules; do not delegate coupled edits or use delegation to broaden authority.
---

# Brain Delegation

Delegate only when concurrency reduces latency without increasing merge or context risk.

## Decide whether to delegate

Delegate when subtasks are independent, have clear inputs and outputs, and do not edit overlapping files. Work locally when the next step depends on one result, the task is small, or shared state makes parallel edits risky.

## Write a subtask contract

Include:

- exact outcome and boundaries;
- files or systems in scope;
- read-only versus mutation authority;
- required evidence and return format;
- prohibited overlap or side effects.

## Integrate results

The primary agent remains responsible for validating findings, reconciling conflicts, running combined verification, and reporting limitations. Delegation never bypasses host sandboxing, approval, trust, or user scope.

Read [references/delegation-contract.md](references/delegation-contract.md) for a reusable contract.

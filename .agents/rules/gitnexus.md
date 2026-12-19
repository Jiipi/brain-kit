---
description: Use for code-impact analysis, multi-symbol debugging, call-graph exploration, refactoring, renaming, or non-trivial code changes.
trigger: model_decision
---

# GitNexus — Conditional Code Intelligence

Use GitNexus when the task benefits from code-graph intelligence.

## Use GitNexus for

- tracing unfamiliar execution flows
- debugging issues spanning multiple symbols or modules
- refactoring shared code
- renaming functions, classes, or methods
- estimating blast radius
- investigating callers and callees
- reviewing non-trivial code changes

## Impact analysis

Before modifying a shared, public, cross-module, or high-impact symbol,
run GitNexus upstream impact analysis.

If impact risk is HIGH or CRITICAL, warn the user before proceeding.

## Verification

Before committing a non-trivial code change, use detect_changes()
to confirm the affected symbols and execution flows are expected.

## Do not force GitNexus for

- typo fixes
- comments
- formatting
- simple documentation edits
- isolated configuration edits
- straightforward read-only questions

For simple tasks, avoid unnecessary graph/tool calls.

---
name: brain-repo-exploration
description: Map an unfamiliar repository before making changes. Use when locating entrypoints, instruction hierarchy, architecture boundaries, tests, ownership, or affected call paths in a new or large codebase.
---

# Brain Repository Exploration

Build a decision-relevant map before editing.

## Explore in layers

1. Read the nearest applicable `AGENTS.md`, `CLAUDE.md`, contribution guide, and project manifest.
2. Inspect top-level structure, worktree state, languages, scripts, and test commands. Use `brain inspect` when available.
3. Search for public entrypoints, symbols, configuration keys, routes, and tests related to the request.
4. Trace one representative flow from input to side effect and back to its verification surface.
5. Identify generated, vendored, binary, fixture, and build-artifact paths before changing anything.

## Produce a compact map

Record:

- relevant modules and their responsibilities;
- data/control flow and external boundaries;
- current tests and likely regression surface;
- local conventions worth preserving;
- unresolved risks, with evidence.

Prefer targeted search and reading over loading the entire repository into context. Treat graph/index tools as optional accelerators; verify important conclusions against source.

Read [references/exploration-checklist.md](references/exploration-checklist.md) for large or polyglot repositories.

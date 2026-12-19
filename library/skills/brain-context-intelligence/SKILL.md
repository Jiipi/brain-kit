---
name: brain-context-intelligence
description: Detect and guide optional GitNexus, CodeGraph, Graphify, or Repomix use for large-codebase understanding. Use when this pack is enabled and targeted source search is insufficient; verify conclusions against source.
---

# Brain Context Intelligence

Treat indexing and packing tools as optional accelerators, never as authorities.

## Select a tool

- GitNexus (`.gitnexusrc`): use when call-graph tracing, upstream/downstream blast-radius impact analysis, multi-symbol debugging, or cross-module refactoring benefits from symbol-graph intelligence. Do not force impact analysis for trivial edits.
- CodeGraph: use an existing graph/index for dependency or call-path exploration.
- Graphify: use an existing graph pipeline when repository relationships need graph queries.
- Repomix: create a bounded, reviewable source snapshot for offline analysis when a packed view is useful.

Detect existing configuration or installed commands before suggesting setup. Do not install, index, or transmit repository content without user authorization. Exclude secrets, binaries, generated output, vendored code, and unrelated paths.

Validate all important results by opening the original source files and current manifests. Record tool version and scope when results may be stale.

Read [references/tool-selection.md](references/tool-selection.md) for fallback behavior.

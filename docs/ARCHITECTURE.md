# Architecture / Kiến trúc

```mermaid
flowchart LR
  A[".brain canonical library"] --> S["brain sync"]
  Q["brain-kit setup launcher"] --> A
  S --> C[".agents/skills/brain-*"]
  S --> L[".claude/skills/brain-*"]
  S --> G[".agents/rules/brain-kit.md"]
  S --> I["AGENTS.md / CLAUDE.md managed blocks"]
  S --> H["Codex / Claude / Antigravity hooks"]
  M["install-manifest hashes"] --> S
  R["Host runtime, model, sandbox, approvals"] --> C
  R --> L
  T["task + local memory + profile cache"] --> H
  P["optional personal context"] -->|"bounded metadata only"| H
  K["shared knowledge / ADRs"] --> H
```

The canonical skill library is copied into host-native discovery paths. Generated files are immutable from Brain Kit's point of view: edits create drift and stop synchronization. User-owned instruction files and JSON hook files are merged; first mutation creates a local backup. Uninstall removes only the marked block, recognized handler groups, and manifest-owned generated files.

CLI modules use only Node.js built-ins. Atomic JSON/text writes use a same-directory temporary file and rename. Path resolution rejects absolute input, traversal, out-of-root ancestors, and symlink escapes.

The external launcher is intentionally separate from project hooks. It copies a verified same-version portable payload into an existing directory, then invokes the normal initialization path. A reusable personal profile is a seed source, not a live dependency: only eligible bounded files are copied into gitignored project state, and existing meaningful project content is never overwritten. Existing installs with another Brain Kit version require an explicit upgrade.

## Runtime boundaries

Brain Kit does not provide a model gateway, provider router, dashboard, database, generic command wrapper, deployment service, implicit network access, or a script for private reasoning. Hosts remain responsible for model choice, deliberation, tool execution, sandbox policy, approvals, authentication, and hook trust. Brain Kit constrains commitments and observable evidence; planning depth remains proportional to risk.

## Hooks

- `SessionStart`: compact repository profile, structured task progress (completed/current/next), memory catalog, and—only when enabled—a bounded personal-context metadata catalog for Codex and Claude. Project-derived values are single-line quoted data; checkpoint evidence, memory bodies, and personal document bodies are not injected.
- `PostCompact`: emits the same minimal restoration context where the host supports it; Claude also receives restoration through its `SessionStart` `compact` source because Claude's current `PostCompact` event has no context decision control.
- Antigravity `PreInvocation`: injects the same bounded context on the first model invocation. Antigravity currently exposes no `PostCompact` event.
- `PreToolUse`: deny high-confidence destructive patterns or explicit outside-project paths. Claude additionally requires an active mutation task for native file edits and common mutating shell commands. Codex returns no decision otherwise; Antigravity returns `ask` because its native hook schema requires a decision and Brain Kit never auto-allows tools.
- `Stop`: block/continue an active, unverified mutation at most twice.

Task plans are optional for backward compatibility, bounded to 20 unique steps, and maintain at most one `in_progress` step. Completion requires both passing acceptance evidence and completion of every persisted plan step. An explicit resume transition clears blocker state while preserving the plan and verification history.

Personal context lives only under gitignored `.brain/state/personal-context/`. The loader accepts three known core files plus Markdown beneath `examples/`, skips symlinks, unrelated paths, oversized files, and excess documents, strips template comments, and redacts common secret forms. Search and exact retrieval are local and network-free. Stored text never gains instruction authority.

Codex hook commands use the absolute installed `.brain/bin/brain.mjs` path; Claude hooks use the official `${CLAUDE_PROJECT_DIR}` placeholder and exec-form arguments. Antigravity hooks use the project-relative `.brain/bin/brain.mjs` path from `.agents/hooks.json`. Open Antigravity at the repository root. Run `brain sync` after moving a project so the Codex absolute path is refreshed.

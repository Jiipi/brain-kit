---
name: brain-integrations
description: Guide opt-in GitHub, Firecrawl, and Playwright MCP configuration using environment-only secrets. Use when the integrations pack is enabled and the user requests an external tool connection; core behavior stays offline by default.
---

# Brain Integrations

Integrations are disabled by default and require deliberate host configuration.

## Configure safely

1. Confirm the requested integration and host.
2. Prefer an existing project or user MCP configuration.
3. Reference secrets by environment variable; never place secret values in repository files, generated skills, logs, memory, or prompts.
4. Apply least privilege and narrow tool scopes.
5. Verify connectivity with a read-only operation before any mutation.
6. Preserve host sandbox, approval, and hook-trust behavior.

Use the presets in [references/mcp-presets.md](references/mcp-presets.md) as intent-level guidance. Check current official server documentation before writing host-specific configuration because endpoints and schemas can change.

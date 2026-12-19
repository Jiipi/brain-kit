# Host compatibility / Tương thích host

## Codex

- Skills are generated into `.agents/skills/brain-*`.
- Always-on routing is a marker block in `AGENTS.md`.
- Hooks merge into `.codex/hooks.json`.
- Project-local hooks require review/trust. Inspect them through the host before use.

References: [Codex skills](https://learn.chatgpt.com/docs/build-skills), [Codex hooks](https://learn.chatgpt.com/docs/hooks).

## Claude Code

- Skills are generated into `.claude/skills/brain-*`.
- Always-on routing is a marker block in `CLAUDE.md`.
- Hooks merge into `.claude/settings.json`.
- Project settings and hooks are local executable configuration; review them before trust.

References: [Claude skills](https://code.claude.com/docs/en/slash-commands), [Claude hooks](https://code.claude.com/docs/en/hooks).

## Google Antigravity

- Skills share `.agents/skills/brain-*` with Codex; the path follows the Agent Skills open standard used by Antigravity.
- Always-on routing is generated as the owned workspace rule `.agents/rules/brain-kit.md`.
- Hooks merge as the owned `brain-kit` namespace inside `.agents/hooks.json`; unrelated hook definitions are preserved.
- `PreInvocation` injects the bounded repository/task/memory catalog only on the first model invocation.
- `PreToolUse` returns `deny` for high-confidence policy blocks and `ask` otherwise. It never returns `allow` or overrides Antigravity permissions.
- `Stop` returns `continue` for at most two active, unverified mutation continuations.
- Antigravity does not currently expose a `PostCompact` hook, so Brain Kit makes no unsupported restoration claim.
- Open the repository root as the Antigravity workspace, start a new conversation after sync, and review/trust the workspace rule and hooks. No `/brain` command is required; mention a `brain-*` skill by name only when explicit routing is useful.

References: [Antigravity skills](https://antigravity.google/docs/skills?app=antigravity-ide), [rules](https://antigravity.google/docs/ide/rules), [hooks](https://antigravity.google/docs/hooks).

## Compatibility policy

Host schemas can change. Brain Kit's golden tests pin the generated shape, while official documentation remains authoritative. `doctor` reports CLI availability (`codex`, `claude`, and `agy`); it does not install, detect the Antigravity IDE application, or sign in to any host.

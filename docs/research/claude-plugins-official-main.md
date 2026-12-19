# claude-plugins-official-main

- Role: Skill/plugin and cross-host adapter
- Purpose: Official directory of Claude Code plugin examples and integrations.
- Architecture: Marketplace metadata with plugin-local commands, skills, agents, hooks, and MCP descriptors.
- Inferred version: snapshot (no release version detected) (content inspection)
- License: Apache-2.0
- Snapshot SHA-256: `4c432597a56b9f8a008e2c6e22c10a1b3bf82c62e854775ab9f80397095d0507`
- Inventory: 443 files/symlinks, 5,666,034 bytes
- Unique semantic review set: 382 source/script/hook/template/data/patch/test/config/document files
- Decision: **adapt** — Adapt trust and modular packaging concepts; Brain Kit remains standalone.

## Entrypoints

- `.claude-plugin/marketplace.json` — a2da62456df91f0316227e6aeae8bccd360a5043d1b4f6be9269f202f26b510f
- `plugins` — 92391d726e504750c844904072c127c0da08b7e5a4f88d7f7c36339b2a3da31e

## Patterns worth using

- plugin trust boundary
- local manifests
- opt-in integrations

## Limits

- Claude-specific
- third-party plugin dependencies need separate trust review

## License evidence

- `external_plugins/discord/LICENSE` — dfd016a63459229ceb791be757c3bede084fb22303c36b61342db1b8f58cc450
- `external_plugins/fakechat/LICENSE` — dfd016a63459229ceb791be757c3bede084fb22303c36b61342db1b8f58cc450
- `external_plugins/imessage/LICENSE` — dfd016a63459229ceb791be757c3bede084fb22303c36b61342db1b8f58cc450
- `external_plugins/telegram/LICENSE` — dfd016a63459229ceb791be757c3bede084fb22303c36b61342db1b8f58cc450
- `LICENSE` — cfc7749b96f63bd31c3c42b5c471bf756814053e847c10f3eb003417bc523d30
- `plugins/agent-sdk-dev/LICENSE` — cfc7749b96f63bd31c3c42b5c471bf756814053e847c10f3eb003417bc523d30
- `plugins/clangd-lsp/LICENSE` — cfc7749b96f63bd31c3c42b5c471bf756814053e847c10f3eb003417bc523d30
- `plugins/claude-code-setup/LICENSE` — cfc7749b96f63bd31c3c42b5c471bf756814053e847c10f3eb003417bc523d30
- `plugins/claude-md-management/LICENSE` — cfc7749b96f63bd31c3c42b5c471bf756814053e847c10f3eb003417bc523d30
- `plugins/claude-security/LICENSE` — 15d46b21bd3c8ead21dd4fe0f4b82a8d934b698cf6367b09c06211058fc4332d
- `plugins/code-modernization/LICENSE` — cfc7749b96f63bd31c3c42b5c471bf756814053e847c10f3eb003417bc523d30
- `plugins/code-review/LICENSE` — cfc7749b96f63bd31c3c42b5c471bf756814053e847c10f3eb003417bc523d30
- `plugins/code-simplifier/LICENSE` — cfc7749b96f63bd31c3c42b5c471bf756814053e847c10f3eb003417bc523d30
- `plugins/commit-commands/LICENSE` — cfc7749b96f63bd31c3c42b5c471bf756814053e847c10f3eb003417bc523d30
- `plugins/csharp-lsp/LICENSE` — cfc7749b96f63bd31c3c42b5c471bf756814053e847c10f3eb003417bc523d30
- `plugins/cwc-makers/LICENSE` — cfc7749b96f63bd31c3c42b5c471bf756814053e847c10f3eb003417bc523d30
- `plugins/example-plugin/LICENSE` — cfc7749b96f63bd31c3c42b5c471bf756814053e847c10f3eb003417bc523d30
- `plugins/explanatory-output-style/LICENSE` — cfc7749b96f63bd31c3c42b5c471bf756814053e847c10f3eb003417bc523d30
- `plugins/feature-dev/LICENSE` — cfc7749b96f63bd31c3c42b5c471bf756814053e847c10f3eb003417bc523d30
- `plugins/frontend-design/LICENSE` — cfc7749b96f63bd31c3c42b5c471bf756814053e847c10f3eb003417bc523d30
- `plugins/frontend-design/skills/frontend-design/LICENSE.txt` — 0d542e0c8804e39aa7f37eb00da5a762149dc682d7829451287e11b938e94594
- `plugins/gopls-lsp/LICENSE` — cfc7749b96f63bd31c3c42b5c471bf756814053e847c10f3eb003417bc523d30
- `plugins/hookify/LICENSE` — cfc7749b96f63bd31c3c42b5c471bf756814053e847c10f3eb003417bc523d30
- `plugins/jdtls-lsp/LICENSE` — cfc7749b96f63bd31c3c42b5c471bf756814053e847c10f3eb003417bc523d30
- `plugins/kotlin-lsp/LICENSE` — cfc7749b96f63bd31c3c42b5c471bf756814053e847c10f3eb003417bc523d30
- `plugins/learning-output-style/LICENSE` — cfc7749b96f63bd31c3c42b5c471bf756814053e847c10f3eb003417bc523d30
- `plugins/lua-lsp/LICENSE` — cfc7749b96f63bd31c3c42b5c471bf756814053e847c10f3eb003417bc523d30
- `plugins/math-olympiad/LICENSE` — cfc7749b96f63bd31c3c42b5c471bf756814053e847c10f3eb003417bc523d30
- `plugins/mcp-server-dev/LICENSE` — cfc7749b96f63bd31c3c42b5c471bf756814053e847c10f3eb003417bc523d30
- `plugins/mcp-tunnels/LICENSE` — cfc7749b96f63bd31c3c42b5c471bf756814053e847c10f3eb003417bc523d30
- `plugins/php-lsp/LICENSE` — cfc7749b96f63bd31c3c42b5c471bf756814053e847c10f3eb003417bc523d30
- `plugins/playground/LICENSE` — cfc7749b96f63bd31c3c42b5c471bf756814053e847c10f3eb003417bc523d30
- `plugins/plugin-dev/LICENSE` — cfc7749b96f63bd31c3c42b5c471bf756814053e847c10f3eb003417bc523d30
- `plugins/pr-review-toolkit/LICENSE` — cfc7749b96f63bd31c3c42b5c471bf756814053e847c10f3eb003417bc523d30
- `plugins/project-artifact/LICENSE` — cfc7749b96f63bd31c3c42b5c471bf756814053e847c10f3eb003417bc523d30
- `plugins/pyright-lsp/LICENSE` — cfc7749b96f63bd31c3c42b5c471bf756814053e847c10f3eb003417bc523d30
- `plugins/ralph-loop/LICENSE` — cfc7749b96f63bd31c3c42b5c471bf756814053e847c10f3eb003417bc523d30
- `plugins/receipts/LICENSE` — cfc7749b96f63bd31c3c42b5c471bf756814053e847c10f3eb003417bc523d30
- `plugins/ruby-lsp/LICENSE` — cfc7749b96f63bd31c3c42b5c471bf756814053e847c10f3eb003417bc523d30
- `plugins/rust-analyzer-lsp/LICENSE` — cfc7749b96f63bd31c3c42b5c471bf756814053e847c10f3eb003417bc523d30
- `plugins/security-guidance/LICENSE` — cfc7749b96f63bd31c3c42b5c471bf756814053e847c10f3eb003417bc523d30
- `plugins/session-report/LICENSE` — cfc7749b96f63bd31c3c42b5c471bf756814053e847c10f3eb003417bc523d30
- `plugins/skill-creator/LICENSE` — cfc7749b96f63bd31c3c42b5c471bf756814053e847c10f3eb003417bc523d30
- `plugins/skill-creator/skills/skill-creator/LICENSE.txt` — 58d1e17ffe5109a7ae296caafcadfdbe6a7d176f0bc4ab01e12a689b0499d8bd
- `plugins/swift-lsp/LICENSE` — cfc7749b96f63bd31c3c42b5c471bf756814053e847c10f3eb003417bc523d30
- `plugins/typescript-lsp/LICENSE` — cfc7749b96f63bd31c3c42b5c471bf756814053e847c10f3eb003417bc523d30

## Review classification

- binary-or-media: 5
- duplicate-content: 52
- generated-lockfile: 4
- unique-source-test-config-or-doc: 382

The complete per-file SHA-256 inventory is in `research/inventory/claude-plugins-official-main.json`. Binary/media, generated artifacts, translated variants, fixtures, and duplicate content were inventoried and hashed but excluded from repeated semantic review.

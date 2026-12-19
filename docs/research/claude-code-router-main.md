# claude-code-router-main

- Role: Tool/MCP/integration
- Purpose: Route Claude Code model requests across providers and transformations.
- Architecture: TypeScript monorepo with CLI, proxy server, provider adapters, transformers, and UI.
- Inferred version: 3.0.20 (package.json)
- License: MIT
- Snapshot SHA-256: `0e0c3775a055424f3030a81a22749fe009e9eeafede279c7902dd2d2b3602671`
- Inventory: 761 files/symlinks, 44,763,937 bytes
- Unique semantic review set: 610 source/script/hook/template/data/patch/test/config/document files
- Decision: **reject** — Brain Kit deliberately uses the host runtime/model path and builds no gateway.

## Entrypoints

- `packages/cli` — 20e078455c0d684ded1ed410cbc48c59b9b1da14a3a72ba9ec6301db1fdc9bb4
- `packages/core` — 4754c392b7cc3a39deca06dd67504cdd191edb385a661e18c44cebbc24f0fc3b
- `packages/web` — directory/pattern or not present in this snapshot

## Patterns worth using

- provider adapter isolation
- configuration validation
- routing observability

## Limits

- model gateway is explicitly outside Brain Kit scope
- credential and provider complexity

## License evidence

- `LICENSE` — 20e078455c0d684ded1ed410cbc48c59b9b1da14a3a72ba9ec6301db1fdc9bb4
- `packages/cli/LICENSE` — 20e078455c0d684ded1ed410cbc48c59b9b1da14a3a72ba9ec6301db1fdc9bb4

## Review classification

- binary-or-media: 56
- duplicate-content: 39
- fixture-or-snapshot: 1
- generated-lockfile: 2
- oversized-data: 1
- translated-variant: 52
- unique-source-test-config-or-doc: 610

The complete per-file SHA-256 inventory is in `research/inventory/claude-code-router-main.json`. Binary/media, generated artifacts, translated variants, fixtures, and duplicate content were inventoried and hashed but excluded from repeated semantic review.

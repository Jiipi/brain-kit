# claude-hud-main

- Role: Tool/MCP/integration
- Purpose: Claude Code status line showing context, tools, agents, and task progress.
- Architecture: TypeScript plugin reading host session state and rendering a terminal HUD.
- Inferred version: 0.7.1 (package.json)
- License: MIT
- Snapshot SHA-256: `72adf452b655238f7ecca2d8e8c4bed524d37a86ff1ba8c383dbd77ca4917ca1`
- Inventory: 373 files/symlinks, 2,219,885 bytes
- Unique semantic review set: 123 source/script/hook/template/data/patch/test/config/document files
- Decision: **reject** — Keep CLI status textual and avoid building a dashboard.

## Entrypoints

- `src/index.ts` — cb00554833b9ba2b16a1f60a6f3522ab4a0ebdd7bea86206c77bbe42caad0871
- `src/cli.ts` — directory/pattern or not present in this snapshot
- `plugin` — directory/pattern or not present in this snapshot

## Patterns worth using

- compact state summary
- non-invasive observability

## Limits

- Claude-specific UI
- dashboard/statusline outside core scope

## License evidence

- `LICENSE` — 510e16f7421025e2a661e93604c06d82048182b7ad4f30bfc793eda68b3686ff

## Review classification

- binary-or-media: 2
- build-or-vendored-artifact: 240
- fixture-or-snapshot: 4
- generated-lockfile: 1
- translated-variant: 3
- unique-source-test-config-or-doc: 123

The complete per-file SHA-256 inventory is in `research/inventory/claude-hud-main.json`. Binary/media, generated artifacts, translated variants, fixtures, and duplicate content were inventoried and hashed but excluded from repeated semantic review.

# playwright-mcp-main

- Role: Tool/MCP/integration
- Purpose: Browser automation through MCP using structured accessibility snapshots.
- Architecture: Node MCP server wrapping Playwright browser tools and configuration.
- Inferred version: 0.0.79 (package.json)
- License: Apache-2.0
- Snapshot SHA-256: `9632244f4dcf3e74e7299814c603f646925b3c6e064a0ec8d7bb9ff5a6348012`
- Inventory: 34 files/symlinks, 200,930 bytes
- Unique semantic review set: 31 source/script/hook/template/data/patch/test/config/document files
- Decision: **adapt** — Guide optional browser QA; core stays browser-free.

## Entrypoints

- `cli.js` — 70dab09ab9a5bc1943fb78e2655f00af7349f9931073833919f19c5d7d786ad6
- `index.js` — 28c639173fb79f5cae1ed44519995cea0dd2aee2f4a48a2511f06f153802b946
- `package.json` — f42e3f730da45db21bd2edfb01679a6a33a56126514dae09444d2ca88123ef8b

## Patterns worth using

- accessibility-first browser state
- structured browser actions
- local QA

## Limits

- browser install and runtime required
- state-changing web actions need approval

## License evidence

- `LICENSE` — 9a7110fc2d2f964038e5dc49128f908f29f47a574c961cba16085914e879cbda

## Review classification

- cryptographic-artifact: 2
- generated-lockfile: 1
- unique-source-test-config-or-doc: 31

The complete per-file SHA-256 inventory is in `research/inventory/playwright-mcp-main.json`. Binary/media, generated artifacts, translated variants, fixtures, and duplicate content were inventoried and hashed but excluded from repeated semantic review.

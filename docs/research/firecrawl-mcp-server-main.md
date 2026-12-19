# firecrawl-mcp-server-main

- Role: Tool/MCP/integration
- Purpose: MCP server for web search, scraping, extraction, and research workflows.
- Architecture: TypeScript MCP server with tool registrations, clients, schemas, and tests.
- Inferred version: 3.24.0 (package.json)
- License: MIT
- Snapshot SHA-256: `400c26020bffc79438667bdd70941a21ae16d8b84212fac843cbad9fe230d285`
- Inventory: 86 files/symlinks, 6,793,117 bytes
- Unique semantic review set: 40 source/script/hook/template/data/patch/test/config/document files
- Decision: **adapt** — Disabled preset guidance; no dependency or credential storage.

## Entrypoints

- `src/index.ts` — 4f4caa7743ca04e915df8ef890ee049da232271f2fb86f68953b08698472226e
- `src/tools` — directory/pattern or not present in this snapshot
- `src/lib` — directory/pattern or not present in this snapshot

## Patterns worth using

- tool schemas
- environment-only credentials
- cloud/self-hosted separation

## Limits

- network/API service required
- external data handling and cost

## License evidence

- `LICENSE` — 9c12811442b47e27f690be7cf0252f6bf93ddee18476f13e0fc6b4badb09c22c

## Review classification

- binary-or-media: 3
- duplicate-content: 42
- generated-lockfile: 1
- unique-source-test-config-or-doc: 40

The complete per-file SHA-256 inventory is in `research/inventory/firecrawl-mcp-server-main.json`. Binary/media, generated artifacts, translated variants, fixtures, and duplicate content were inventoried and hashed but excluded from repeated semantic review.

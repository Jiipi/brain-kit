# codegraph-main

- Role: Context and codebase understanding
- Purpose: Local semantic code graph and agent-facing code intelligence.
- Architecture: TypeScript CLI/indexer with language parsing, graph storage, queries, and integrations.
- Inferred version: 1.5.0 (package.json)
- License: MIT
- Snapshot SHA-256: `638c4e6fe5cd506c525c495b2959b206a61c1b9121df8d8e4954ccdc26b4f019`
- Inventory: 809 files/symlinks, 144,014,194 bytes
- Unique semantic review set: 607 source/script/hook/template/data/patch/test/config/document files
- Decision: **adapt** — Detect and guide existing CodeGraph usage only; do not embed it.

## Entrypoints

- `src/cli` — directory/pattern or not present in this snapshot
- `src/index.ts` — 4e51ba2bb4e166f58dc32ad7ba30253034d4c282b1e36cfde389c02bb6f384a2
- `src/mcp` — e0c099e762b65e97754e0162db1358205ad06dd72dba02bbc5ba7f8cbaa69884

## Patterns worth using

- query-before-loading
- local index
- symbol and dependency graph

## Limits

- index setup and freshness
- runtime dependencies
- language coverage varies

## License evidence

- `codegraph-kernel/grammars/dart/LICENSE` — d270cb3a4985d75033bd77d875ccebff1d66e32788a3f727891e28d76132dd46
- `codegraph-kernel/grammars/lua/LICENSE` — 9a32b02e4c917b1ce6b5e79d8ea81e25cefd7f27d89c7235f2afb262c06cf32e
- `codegraph-kernel/grammars/scala/LICENSE` — 1f95ed26e1f4074074c9c7083e61c0a9e4c3b9f435745044995f3beb4ed28575
- `LICENSE` — e6d98f98c666bebe065ac2492a0a19232cc318d4d67bac3ca42ffb77bacc8809

## Review classification

- binary-or-media: 68
- duplicate-content: 7
- fixture-or-snapshot: 119
- generated-lockfile: 5
- oversized-data: 3
- unique-source-test-config-or-doc: 607

The complete per-file SHA-256 inventory is in `research/inventory/codegraph-main.json`. Binary/media, generated artifacts, translated variants, fixtures, and duplicate content were inventoried and hashed but excluded from repeated semantic review.

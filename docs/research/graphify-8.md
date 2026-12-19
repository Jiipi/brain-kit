# graphify-8

- Role: Context and codebase understanding
- Purpose: Build and query knowledge graphs from source repositories.
- Architecture: Python package with parsers, graph backends, CLI, MCP surface, and tests.
- Inferred version: 0.9.42 (pyproject.toml)
- License: Apache-2.0 and MIT components
- Snapshot SHA-256: `471e2c1afa6ba01fca9f8bc8e0e2999803414fafa446d0f5eba4cc6715a1b053`
- Inventory: 800 files/symlinks, 15,633,041 bytes
- Unique semantic review set: 410 source/script/hook/template/data/patch/test/config/document files
- Decision: **adapt** — Optional detection and guidance only.

## Entrypoints

- `graphify` — 5afcd670aa65337ae49735582a9bc482a721abdfbfc063fcad1d0ccc90b0838a
- `pyproject.toml` — e8ee84a98d0320a66ac42af39398051535c6b3e909612c2413af4e630fdf3bfc
- `tests` — e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855

## Patterns worth using

- graph-backed exploration
- incremental indexing
- MCP query boundary

## Limits

- external graph/runtime setup
- too heavy for dependency-free core

## License evidence

- `LICENSE` — cfc7749b96f63bd31c3c42b5c471bf756814053e847c10f3eb003417bc523d30
- `LICENSE-MIT` — 36ecff6bbb97aca1be64e95f42538cf796adde5864edac583e620643c096931a
- `NOTICE` — 3448ea175bba09f6fed8a743000139fb4c7112de83f164355b5540b158576621

## Review classification

- binary-or-media: 5
- duplicate-content: 264
- fixture-or-snapshot: 109
- generated-lockfile: 1
- translated-variant: 11
- unique-source-test-config-or-doc: 410

The complete per-file SHA-256 inventory is in `research/inventory/graphify-8.json`. Binary/media, generated artifacts, translated variants, fixtures, and duplicate content were inventoried and hashed but excluded from repeated semantic review.

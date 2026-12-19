# agents-main

- Role: Skill/plugin and cross-host adapter
- Purpose: Large agentic plugin marketplace generated for multiple coding hosts.
- Architecture: Canonical Markdown skills/agents plus adapter and validation scripts for many host layouts.
- Inferred version: snapshot (no release version detected) (content inspection)
- License: MIT
- Snapshot SHA-256: `466cd92bc4396dfd2d72da86275e541efae0049e5746bf00d26f8e4d8b243638`
- Inventory: 1,160 files/symlinks, 7,737,550 bytes
- Unique semantic review set: 1,143 source/script/hook/template/data/patch/test/config/document files
- Decision: **adapt** — Adapt canonical-source and generated-host-output architecture.

## Entrypoints

- `plugins` — e0679371ae4a343f2354c0671f951e4a6eb012f5c6410e0649c016bd30d1c524
- `scripts` — directory/pattern or not present in this snapshot
- `.claude-plugin/marketplace.json` — 945d733a7e4a9c099c194f73381dc716b17b7f303f0f82aca689dfcdd72b15ec

## Patterns worth using

- canonical content with generated adapters
- catalog validation
- progressive skill loading

## Limits

- very large catalog
- host behavior differs despite shared Markdown

## License evidence

- `LICENSE` — f89abb55d9f073f38f1703e4518f0613c788c6174be7f13b8dfe48a1c076c746

## Review classification

- duplicate-content: 9
- fixture-or-snapshot: 6
- generated-lockfile: 2
- unique-source-test-config-or-doc: 1143

The complete per-file SHA-256 inventory is in `research/inventory/agents-main.json`. Binary/media, generated artifacts, translated variants, fixtures, and duplicate content were inventoried and hashed but excluded from repeated semantic review.

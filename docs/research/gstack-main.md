# gstack-main

- Role: Agent loop, workflow, memory
- Purpose: End-to-end product engineering workflow skills plus a browser utility.
- Architecture: Skill suite, installer, and a compiled browser/QA service.
- Inferred version: 1.62.0.0 (package.json)
- License: MIT
- Snapshot SHA-256: `e4f35fbd2f2b261454f68b09653de14630b3aeeb46ace7b223325f58a1239af5`
- Inventory: 1,183 files/symlinks, 56,070,730 bytes
- Unique semantic review set: 1,095 source/script/hook/template/data/patch/test/config/document files
- Decision: **adapt** — Use selected workflow and browser-QA concepts in optional packs.

## Entrypoints

- `bin/gstack` — directory/pattern or not present in this snapshot
- `skills` — directory/pattern or not present in this snapshot
- `src` — directory/pattern or not present in this snapshot

## Patterns worth using

- role-specific review passes
- browser evidence
- release readiness checks
- durable decision lifecycle
- session artifact recovery

## Limits

- large opinionated suite
- bundled browser runtime is outside core scope

## License evidence

- `LICENSE` — e56fbb5b3d95756f3fa1cfefa24732ec79f18ece1ad08a4e79e00df57e8b198c

## Review classification

- binary-or-media: 11
- build-or-vendored-artifact: 3
- duplicate-content: 8
- fixture-or-snapshot: 64
- generated-lockfile: 2
- unique-source-test-config-or-doc: 1095

The complete per-file SHA-256 inventory is in `research/inventory/gstack-main.json`. Binary/media, generated artifacts, translated variants, fixtures, and duplicate content were inventoried and hashed but excluded from repeated semantic review.

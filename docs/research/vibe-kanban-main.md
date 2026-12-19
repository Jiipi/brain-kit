# vibe-kanban-main

- Role: Orchestration/UI/domain packs
- Purpose: Kanban-style orchestration and workspace UI for coding-agent tasks.
- Architecture: Rust backend/workspace with TypeScript web packages, remote components, and integrations.
- Inferred version: 0.1.44 (package.json)
- License: Apache-2.0
- Snapshot SHA-256: `262be3e2fb86ba2386218f8f9fd22c70034a1ceae798c709ac49e988aecd98f7`
- Inventory: 2,203 files/symlinks, 81,347,885 bytes
- Unique semantic review set: 1,816 source/script/hook/template/data/patch/test/config/document files
- Decision: **adapt** — Adapt explicit task-state concepts without UI or server.

## Entrypoints

- `crates/server` — c1152c23ca7757c9ff7f4142361dc29a1ba91b9d63edec7035526e26e3c2afd2
- `packages/local-web` — 6abc51e0104f06f7a658c9dca148ed48f88aa1da0679fc36a7e4e2f15c1f8078
- `packages` — 6abc51e0104f06f7a658c9dca148ed48f88aa1da0679fc36a7e4e2f15c1f8078

## Patterns worth using

- task lifecycle visibility
- workspace isolation
- reviewable state transitions

## Limits

- UI/orchestration platform outside scope
- substantial runtime and database surface

## License evidence

- `LICENSE` — c71d239df91726fc519c6eb72d318ec65820627232b2f796219e87dcf35d0ab4

## Review classification

- binary-or-media: 324
- duplicate-content: 34
- generated-lockfile: 5
- translated-variant: 24
- unique-source-test-config-or-doc: 1816

The complete per-file SHA-256 inventory is in `research/inventory/vibe-kanban-main.json`. Binary/media, generated artifacts, translated variants, fixtures, and duplicate content were inventoried and hashed but excluded from repeated semantic review.

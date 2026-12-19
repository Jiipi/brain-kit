# multica-main

- Role: Orchestration/UI/domain packs
- Purpose: Platform for running and managing coding agents, skills, workspaces, and remote workflows.
- Architecture: Large TypeScript monorepo with server, web/mobile apps, agent runtimes, database, and integrations.
- Inferred version: 0.2.0 (package.json)
- License: Custom Apache-2.0-derived license with additional conditions
- Snapshot SHA-256: `b8ac6b99b7a07bff500c1ee399a4b3badf0f6fea439ff13e16cb46e9b0daf484`
- Inventory: 4,619 files/symlinks, 62,034,449 bytes
- Unique semantic review set: 4,295 source/script/hook/template/data/patch/test/config/document files
- Decision: **reject-code** — Conceptual comparison only; no Multica code or text copied.

## Entrypoints

- `apps` — 84ebfc5cce4793e97e8f9b0981b6b831574f92b0d3809fcf5de0372e528311e7
- `packages` — 3be118b11be4320b13eb72b5ec5d1a7c89edcabfba50e25e7fe9c4dbcc57a8d3
- `package.json` — a0826c2d01295874d3f65c323eaa01801cbba164b681e72051c46bfafdce1f6e

## Patterns worth using

- workspace lifecycle
- skill registry
- agent task state

## Limits

- platform/dashboard far beyond scope
- custom Apache-derived license adds conditions

## License evidence

- `LICENSE` — 0e42d37bb02dc61f270c5a0528d489da76e5a578b209856f2e95ee4d60aacdbe
- `NOTICE` — 763619b43ae4f18c43bef5284c04a5739f84cd9f935c0123cf67834541ec3d9a

## Review classification

- binary-or-media: 86
- build-or-vendored-artifact: 1
- cryptographic-artifact: 2
- duplicate-content: 9
- fixture-or-snapshot: 6
- generated-lockfile: 2
- translated-variant: 218
- unique-source-test-config-or-doc: 4295

The complete per-file SHA-256 inventory is in `research/inventory/multica-main.json`. Binary/media, generated artifacts, translated variants, fixtures, and duplicate content were inventoried and hashed but excluded from repeated semantic review.

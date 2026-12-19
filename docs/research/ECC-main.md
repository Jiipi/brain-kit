# ECC-main

- Role: Agent loop, workflow, memory
- Purpose: Cross-harness agent operating conventions, skills, hooks, rules, and installers.
- Architecture: Large catalog with shared source and host-specific adapters, scripts, tests, and translated docs.
- Inferred version: 2.2.0 (package.json)
- License: MIT
- Snapshot SHA-256: `223c7434da228220d262a0f1da79c199bc12af813ea38d183da3bd897e10394a`
- Inventory: 3,466 files/symlinks, 51,203,062 bytes
- Unique semantic review set: 1,983 source/script/hook/template/data/patch/test/config/document files
- Decision: **adapt** — Adapt source-of-truth and adapter validation ideas while keeping a much smaller core.

## Entrypoints

- `skills` — d8578fe750e7321658450386e2112a46ea1aedca0235fbf97f3db2457e599b3a
- `hooks` — 2f968ba27878092dfbcbc866a8355953e10b72792de6613a3d37e086270ee3ea
- `scripts` — 60394dd36e2f603b467f221304cf7f52fd9df5bf8e1b0c24a77e839126260967
- `adapters` — directory/pattern or not present in this snapshot

## Patterns worth using

- cross-host canonical source
- validation
- modular domain packs
- event-specific hook catalog

## Limits

- very broad context surface
- many translated/duplicated documents

## License evidence

- `LICENSE` — 326146379f01bb137c0a5d3c54770c1aa31076705c8b88a7f6b26a460f6221b2

## Review classification

- binary-or-media: 51
- duplicate-content: 24
- fixture-or-snapshot: 6
- generated-lockfile: 4
- translated-variant: 1398
- unique-source-test-config-or-doc: 1983

The complete per-file SHA-256 inventory is in `research/inventory/ECC-main.json`. Binary/media, generated artifacts, translated variants, fixtures, and duplicate content were inventoried and hashed but excluded from repeated semantic review.

# ponytail-main

- Role: Agent loop, workflow, memory
- Purpose: A minimalism-oriented agent plugin and skills package.
- Architecture: TypeScript plugin plus workflow skills for planning, review, and simplification.
- Inferred version: 4.9.0 (package.json)
- License: MIT
- Snapshot SHA-256: `ee6f8fd124f9730b8756e333d54bd3932617c36808ee7c2d070952421328f7a5`
- Inventory: 159 files/symlinks, 1,636,232 bytes
- Unique semantic review set: 142 source/script/hook/template/data/patch/test/config/document files
- Decision: **adapt** — Adapt minimal-change and simplification heuristics.

## Entrypoints

- `src/index.ts` — directory/pattern or not present in this snapshot
- `skills` — 1316a2f3f95741d2300b116fe0c2d81ce4a9568656ed0a62643f54aaf09957f2

## Patterns worth using

- delete-first simplification
- small-change bias
- senior review heuristics

## Limits

- OpenCode and plugin assumptions
- style is intentionally opinionated

## License evidence

- `LICENSE` — fb1bc6909ac3ef82d5c22106e32ef682b0cff66788fa915fb9b53b15c9d2f3ab

## Review classification

- binary-or-media: 11
- duplicate-content: 4
- translated-variant: 2
- unique-source-test-config-or-doc: 142

The complete per-file SHA-256 inventory is in `research/inventory/ponytail-main.json`. Binary/media, generated artifacts, translated variants, fixtures, and duplicate content were inventoried and hashed but excluded from repeated semantic review.

# cc-switch-main

- Role: Tool/MCP/integration
- Purpose: Desktop manager for coding-agent providers, MCP servers, prompts, and configuration.
- Architecture: Tauri/Rust desktop backend with a TypeScript frontend and provider adapters.
- Inferred version: 3.19.2 (package.json)
- License: MIT
- Snapshot SHA-256: `cc903eba4ae635bd0cec8ece19ed218ba60e720e3b904f25f550272ca19a03de`
- Inventory: 1,175 files/symlinks, 44,074,850 bytes
- Unique semantic review set: 784 source/script/hook/template/data/patch/test/config/document files
- Decision: **adapt** — Adapt backup/preservation discipline only; reject dashboard and provider switching.

## Entrypoints

- `src` — 9895c648fc9ba3912e5183292533cf116e4fd2cb479208ea190e0b2392930d7a
- `src-tauri/src/main.rs` — ef98bc2f6a0c8844631bcd8b33d362252748b89c848cdf051943d73d0a7a2f5a
- `src-tauri/src/lib.rs` — 7bf233c272edbf0f7443146cd9d250fae5871223b7d27b42d754a00ec5280dd1

## Patterns worth using

- multi-host config awareness
- backup before config mutation
- provider profile management

## Limits

- desktop dashboard outside scope
- manages credentials and global config

## License evidence

- `LICENSE` — 912b6a597d10c43b40a0909349ed95b052b17efb6502b4898e1b35dafb896755

## Review classification

- binary-or-media: 253
- duplicate-content: 11
- generated-lockfile: 2
- translated-variant: 125
- unique-source-test-config-or-doc: 784

The complete per-file SHA-256 inventory is in `research/inventory/cc-switch-main.json`. Binary/media, generated artifacts, translated variants, fixtures, and duplicate content were inventoried and hashed but excluded from repeated semantic review.

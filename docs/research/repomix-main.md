# repomix-main

- Role: Context and codebase understanding
- Purpose: Pack selected repository content into an AI-consumable artifact.
- Architecture: TypeScript CLI and library with file selection, security checks, formatters, and tests.
- Inferred version: 1.18.0 (package.json)
- License: MIT
- Snapshot SHA-256: `0296ef2133eb391f52d7a45f5b4b682d6d114b9c4354e1b02f812e38b4b7ec61`
- Inventory: 1,182 files/symlinks, 9,170,732 bytes
- Unique semantic review set: 816 source/script/hook/template/data/patch/test/config/document files
- Decision: **adapt** — Guide opt-in use in context-intelligence; never pack automatically.

## Entrypoints

- `src/cli/cliRun.ts` — 93a93c792b7c99f870fe1557b664ed0a9849c14cd46e30440d6a9cecb1c78191
- `src/index.ts` — 61c4d5ecdcbc16c619734bcc40f9ba1a983c2ade63898a8ee76bda4eb22b26e7
- `src/core` — b39242d3edb8d47b74fd1339737adada3ad602898d947680e7d3e6410730b6d1

## Patterns worth using

- bounded repository packing
- ignore/security filters
- deterministic output

## Limits

- packed context can be large or stale
- content transmission needs explicit review

## License evidence

- `LICENSE` — 7a2200260d2e6a8d1137dfc85877d44029055863013123743ef56d625b4fb095

## Review classification

- binary-or-media: 23
- build-or-vendored-artifact: 1
- duplicate-content: 31
- fixture-or-snapshot: 19
- generated-lockfile: 6
- translated-variant: 286
- unique-source-test-config-or-doc: 816

The complete per-file SHA-256 inventory is in `research/inventory/repomix-main.json`. Binary/media, generated artifacts, translated variants, fixtures, and duplicate content were inventoried and hashed but excluded from repeated semantic review.

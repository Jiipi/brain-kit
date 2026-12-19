# claude-mem-main

- Role: Agent loop, workflow, memory
- Purpose: Persistent memory and context compression for Claude Code sessions.
- Architecture: Plugin hooks feed a TypeScript service, searchable storage, worker processes, and a local viewer.
- Inferred version: 13.15.0 (package.json)
- License: Apache-2.0
- Snapshot SHA-256: `1ff969277411991de8a2ad21f1640868838edc1d11e5fd2f7dbee8478b53b16b`
- Inventory: 951 files/symlinks, 22,443,525 bytes
- Unique semantic review set: 879 source/script/hook/template/data/patch/test/config/document files
- Decision: **adapt** — Adapt catalog and retrieval ideas; reject transcript capture and runtime dependencies.

## Entrypoints

- `src/cli.ts` — directory/pattern or not present in this snapshot
- `src/services` — 3ec0935683e2c50167ad0765d94fee4cc10ee7e642c93576b0bc7164cb90844f
- `plugin/hooks` — e827a7ec42e1f87dd5e926a07187710345fa107435dc9fc27de2eb285d19159e

## Patterns worth using

- lifecycle capture
- compact catalog before retrieval
- session restoration

## Limits

- large runtime and storage stack
- Claude-oriented
- raw session capture conflicts with Brain Kit privacy goals

## License evidence

- `docs/license.md` — bdcd2f4a5ea68a4ec8689af743ea412df004308a6d05a316ae780a2f8968d160
- `LICENSE` — cfc7749b96f63bd31c3c42b5c471bf756814053e847c10f3eb003417bc523d30
- `NOTICE` — 35003c303ee484c77872fd45eb5d590ce679d1ae7ac5bb672d33069cca66685b
- `ragtime/LICENSE` — cfc7749b96f63bd31c3c42b5c471bf756814053e847c10f3eb003417bc523d30

## Review classification

- binary-or-media: 27
- build-or-vendored-artifact: 1
- duplicate-content: 17
- fixture-or-snapshot: 2
- generated-lockfile: 2
- oversized-data: 2
- translated-variant: 21
- unique-source-test-config-or-doc: 879

The complete per-file SHA-256 inventory is in `research/inventory/claude-mem-main.json`. Binary/media, generated artifacts, translated variants, fixtures, and duplicate content were inventoried and hashed but excluded from repeated semantic review.

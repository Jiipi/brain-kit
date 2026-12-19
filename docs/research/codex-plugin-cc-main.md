# codex-plugin-cc-main

- Role: Skill/plugin and cross-host adapter
- Purpose: Invoke Codex workflows from Claude Code through a plugin.
- Architecture: Claude plugin metadata, commands, hooks, and TypeScript bridge scripts.
- Inferred version: 1.0.6 (package.json)
- License: Apache-2.0
- Snapshot SHA-256: `1b66125069336374492ee617178f4a903f375e35638620ca68ffaca600feba22`
- Inventory: 63 files/symlinks, 383,220 bytes
- Unique semantic review set: 60 source/script/hook/template/data/patch/test/config/document files
- Decision: **adapt** — Use compatibility lessons; do not make Brain Kit a host router.

## Entrypoints

- `.claude-plugin/plugin.json` — directory/pattern or not present in this snapshot
- `src` — directory/pattern or not present in this snapshot
- `hooks` — directory/pattern or not present in this snapshot

## Patterns worth using

- cross-host boundary
- explicit delegation contracts
- host capability checks

## Limits

- solves host-to-host invocation rather than shared local instructions
- requires installed Codex

## License evidence

- `LICENSE` — e591c02a0b2ea7717d99e15bd51ea05d879bbf5a4452d66d15b51a7107d3821a
- `NOTICE` — 6728b3dff175efe673c1d6a402f5d9f548127a20960a6efdf9047dae1e36ecfb
- `plugins/codex/LICENSE` — e591c02a0b2ea7717d99e15bd51ea05d879bbf5a4452d66d15b51a7107d3821a
- `plugins/codex/NOTICE` — 6728b3dff175efe673c1d6a402f5d9f548127a20960a6efdf9047dae1e36ecfb

## Review classification

- duplicate-content: 2
- generated-lockfile: 1
- unique-source-test-config-or-doc: 60

The complete per-file SHA-256 inventory is in `research/inventory/codex-plugin-cc-main.json`. Binary/media, generated artifacts, translated variants, fixtures, and duplicate content were inventoried and hashed but excluded from repeated semantic review.

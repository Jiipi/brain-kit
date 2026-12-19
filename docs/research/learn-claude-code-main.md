# learn-claude-code-main

- Role: Agent loop, workflow, memory
- Purpose: Educational progression from a minimal tool loop to planning, subagents, context compaction, skills, and task tracking.
- Architecture: Small Python agents organized as numbered stages, each adding one harness capability.
- Inferred version: snapshot (no release version detected) (content inspection)
- License: MIT
- Snapshot SHA-256: `ee5fa0ad72a5f6ad1bde06f12e397c1f263e7d1df2a845615fc782f50b270a4d`
- Inventory: 411 files/symlinks, 4,242,489 bytes
- Unique semantic review set: 194 source/script/hook/template/data/patch/test/config/document files
- Decision: **adapt** — Adapt the loop and reliability concepts in new TypeScript; copy no implementation.

## Entrypoints

- `agents/s01_agent_loop.py` — 784e5364f8ce5a807acf4390c76c7fa74407d42343bb63204a5889ca67831994
- `agents/s15_reliable_agent.py` — directory/pattern or not present in this snapshot
- `agents/s17_code_search.py` — directory/pattern or not present in this snapshot

## Patterns worth using

- minimal inspect-act-observe loop
- explicit tool contracts
- bounded context recovery
- single-active-step task tracking

## Limits

- teaching implementation, not a portable host adapter
- Python-specific examples

## License evidence

- `LICENSE` — 204ff5ee216c8f895268a23b66d959f82aa4d868e871e0690fbf2844eff8a26b

## Review classification

- binary-or-media: 80
- duplicate-content: 74
- generated-lockfile: 1
- translated-variant: 62
- unique-source-test-config-or-doc: 194

The complete per-file SHA-256 inventory is in `research/inventory/learn-claude-code-main.json`. Binary/media, generated artifacts, translated variants, fixtures, and duplicate content were inventoried and hashed but excluded from repeated semantic review.

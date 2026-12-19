# planning-with-files-master

- Role: Agent loop, workflow, memory
- Purpose: Persist plans, findings, and progress in repository files for long tasks.
- Architecture: A skill, hooks, templates, and helper scripts centered on three working files.
- Inferred version: snapshot (no release version detected) (content inspection)
- License: MIT
- Snapshot SHA-256: `680ef3f4e8405cfe4ec2d30b1bee1e7e517c345ed7894887338d1e4a7aac9d85`
- Inventory: 606 files/symlinks, 14,175,617 bytes
- Unique semantic review set: 266 source/script/hook/template/data/patch/test/config/document files
- Decision: **adapt** — Use durable task state and bounded recovery without forcing three files.

## Entrypoints

- `skills/planning-with-files/SKILL.md` — e489570affc62409010bc22988150e9dffa20d91e0eaa1899b380e110ea6d6b4
- `hooks` — directory/pattern or not present in this snapshot
- `scripts` — ae62b8186364d1466fcbe7ade54888d3dc440867cda0acc8c85a8e8682aa8ab2

## Patterns worth using

- durable task checkpoints
- plan/findings/progress separation
- post-compaction recovery
- structured progress summaries
- untrusted plan-data framing

## Limits

- file ceremony is heavy for small tasks
- Claude-specific packaging

## License evidence

- `LICENSE` — 4f2e5ecfaa4e0833621cfe54c0bdc2f60f086c0925540d7bdc713517eafb3c84

## Review classification

- binary-or-media: 9
- duplicate-content: 300
- generated-lockfile: 1
- translated-variant: 30
- unique-source-test-config-or-doc: 266

The complete per-file SHA-256 inventory is in `research/inventory/planning-with-files-master.json`. Binary/media, generated artifacts, translated variants, fixtures, and duplicate content were inventoried and hashed but excluded from repeated semantic review.

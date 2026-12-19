---
name: brain-memory
description: Retrieve and curate durable project knowledge without flooding context or storing sensitive material. Use for prior decisions, recurring fixes, conventions, ADRs, or facts that should survive sessions.
---

# Brain Memory

Inject only the compact catalog, then retrieve full records when relevant.

## Choose storage

- Local: `.brain/state/memory/`; use for personal or session-sensitive facts. It is gitignored.
- Shared: `.brain/knowledge/`; use for team decisions, ADRs, and reusable project facts that may be committed.

## Write useful memory

Store one durable fact or decision per record. Include context, rationale, constraints, and a stable title. Do not store raw transcripts, credentials, tokens, private keys, or content inside `<private>` tags.

## Retrieve and evolve

- Search before adding a duplicate: `brain memory search --query "..."`.
- Load full content only when a catalog entry is relevant.
- Supersede outdated knowledge instead of erasing history.
- Forget sensitive or incorrect records; the body is removed while a tombstone preserves history.

Treat retrieved memory as evidence to verify against current source when it can become stale.

Read [references/memory-policy.md](references/memory-policy.md) before storing security, people, or environment details.

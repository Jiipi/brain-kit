# caveman-main

- Role: Context and codebase understanding
- Purpose: Agent runtime platform with memory, browsing, proxying, evaluation, and multi-language SDKs.
- Architecture: Large Go/TypeScript/Python monorepo with engine services, CLI, UI, SDKs, MCP, and plugins.
- Inferred version: 2.0.0 (package.json)
- License: Mixed MIT and BSL-1.1
- Snapshot SHA-256: `b9267f7ca65335b44d1b0fabb6951bed4fd62791bb1b5fb1dbb6cfe9715f9225`
- Inventory: 1,329 files/symlinks, 15,136,055 bytes
- Unique semantic review set: 1,115 source/script/hook/template/data/patch/test/config/document files
- Decision: **reject-code** — Conceptual comparison only; no Caveman code or BSL implementation is copied.

## Entrypoints

- `cmd` — directory/pattern or not present in this snapshot
- `engine` — ca965e543b9793342f3b184f32101657fe40a3d998f33c3962cf2b73ee9ea2d9
- `packages/cli` — 58aea3d6b4b0f8799c1e00c3b023898516997f6369ee8e13d8d4b4215f70a62b
- `packages/sdk` — 99f7c72e36ab03f537fa5f296d4788155fb6296f1a47d954e05dbd41fb8e937e

## Patterns worth using

- provider boundaries
- memory lifecycle
- portable kit concepts

## Limits

- large platform outside scope
- engine-linked directories use BSL-1.1

## License evidence

- `browse/LICENSE` — 48cc925520f1a961cfa77010fcf2440493732d63f287fe8b53bab2a4ce7c80fd
- `browse/NOTICE` — 4f3d65844171b7116d2d40bd204c8a55c432f3aa109e6f67869b211acbe5ef0e
- `cacheengine/LICENSE` — 48cc925520f1a961cfa77010fcf2440493732d63f287fe8b53bab2a4ce7c80fd
- `engine/LICENSE` — 48cc925520f1a961cfa77010fcf2440493732d63f287fe8b53bab2a4ce7c80fd
- `engine/pixel/NOTICE` — bb4dec62bfc539d7f7edf66d4fac1edfb84eeb705733f8f63611e0aa87171378
- `extension/LICENSE` — 5eb826cd03151bcc7cce3f80d40e87733237fedfc6c36d6908aca5fd650a0bdb
- `LICENSE` — f0abc56b6f49ab2e285bb6e6723f028abb7ebd4fe0e242bbdc2b4dded0ace8b9
- `LICENSE.BSL` — 48cc925520f1a961cfa77010fcf2440493732d63f287fe8b53bab2a4ce7c80fd
- `mcp/LICENSE` — 48cc925520f1a961cfa77010fcf2440493732d63f287fe8b53bab2a4ce7c80fd
- `mcp/LICENSE.launcher` — 5eb826cd03151bcc7cce3f80d40e87733237fedfc6c36d6908aca5fd650a0bdb
- `mem/js/LICENSE` — 5eb826cd03151bcc7cce3f80d40e87733237fedfc6c36d6908aca5fd650a0bdb
- `mem/LICENSE` — 48cc925520f1a961cfa77010fcf2440493732d63f287fe8b53bab2a4ce7c80fd
- `mem/py/LICENSE` — 5eb826cd03151bcc7cce3f80d40e87733237fedfc6c36d6908aca5fd650a0bdb
- `packages/agent/LICENSE` — 5eb826cd03151bcc7cce3f80d40e87733237fedfc6c36d6908aca5fd650a0bdb
- `packages/cli/LICENSE` — 5eb826cd03151bcc7cce3f80d40e87733237fedfc6c36d6908aca5fd650a0bdb
- `packages/create-caveman-agent/LICENSE` — 5eb826cd03151bcc7cce3f80d40e87733237fedfc6c36d6908aca5fd650a0bdb
- `packages/graders/LICENSE` — 5eb826cd03151bcc7cce3f80d40e87733237fedfc6c36d6908aca5fd650a0bdb
- `packages/kit/LICENSE` — 5eb826cd03151bcc7cce3f80d40e87733237fedfc6c36d6908aca5fd650a0bdb
- `packages/sdk/python/LICENSE` — 5eb826cd03151bcc7cce3f80d40e87733237fedfc6c36d6908aca5fd650a0bdb
- `packages/sdk/typescript/LICENSE` — 5eb826cd03151bcc7cce3f80d40e87733237fedfc6c36d6908aca5fd650a0bdb
- `packages/shared/binary-installer/LICENSE` — 5eb826cd03151bcc7cce3f80d40e87733237fedfc6c36d6908aca5fd650a0bdb
- `packages/shared/contracts/LICENSE` — 5eb826cd03151bcc7cce3f80d40e87733237fedfc6c36d6908aca5fd650a0bdb
- `proxy/LICENSE` — 48cc925520f1a961cfa77010fcf2440493732d63f287fe8b53bab2a4ce7c80fd
- `rewriter/LICENSE` — 48cc925520f1a961cfa77010fcf2440493732d63f287fe8b53bab2a4ce7c80fd
- `shared/platform/LICENSE` — 48cc925520f1a961cfa77010fcf2440493732d63f287fe8b53bab2a4ce7c80fd
- `shared/provider-catalog/LICENSE` — 5eb826cd03151bcc7cce3f80d40e87733237fedfc6c36d6908aca5fd650a0bdb
- `shrink/LICENSE` — 48cc925520f1a961cfa77010fcf2440493732d63f287fe8b53bab2a4ce7c80fd
- `shrink/LICENSE.launcher` — 5eb826cd03151bcc7cce3f80d40e87733237fedfc6c36d6908aca5fd650a0bdb

## Review classification

- binary-or-media: 66
- build-or-vendored-artifact: 3
- duplicate-content: 66
- fixture-or-snapshot: 72
- generated-lockfile: 7
- unique-source-test-config-or-doc: 1115

The complete per-file SHA-256 inventory is in `research/inventory/caveman-main.json`. Binary/media, generated artifacts, translated variants, fixtures, and duplicate content were inventoried and hashed but excluded from repeated semantic review.

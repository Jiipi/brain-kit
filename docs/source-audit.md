# Source Snapshot Audit

This clean-room audit covers all 30 external source snapshots across 31 local repositories; `brain-kit` is the implementation repository and is excluded from its own source comparison. Every file and symlink target was read as bytes and SHA-256 inventoried. Semantic review scope includes each unique source, text script with or without an extension, hook, template, manifest, structured reference dataset, patch, test, configuration, and primary document. Translations, duplicate content, binary/media (including SVG assets), cryptographic artifacts, generated locks, fixtures/snapshots, and build/vendor artifacts remain in the inventories but are not counted as repeated semantic review.

| Repository | Role | Inferred version | License | Decision | Files | Semantic | Snapshot hash |
|---|---|---:|---|---|---:|---:|---|
| agents-main | Skill/plugin and cross-host adapter | snapshot (no release version detected) | MIT | adapt | 1160 | 1143 | `466cd92bc4396dfd…` |
| andrej-karpathy-skills-main | Skill/plugin and cross-host adapter | snapshot (no release version detected) | No license detected | reject-code | 9 | 8 | `383cedf9095bfecd…` |
| awesome-claude-skills-master | Skill/plugin and cross-host adapter | snapshot (no release version detected) | No repository-wide license detected | reject-code | 1142 | 1028 | `1353c67901ccb9f5…` |
| awesome-mcp-servers-main | Tool/MCP/integration | snapshot (no release version detected) | MIT | adapt | 11 | 5 | `8760cef33ef3877e…` |
| caveman-main | Context and codebase understanding | 2.0.0 | Mixed MIT and BSL-1.1 | reject-code | 1329 | 1115 | `b9267f7ca65335b4…` |
| cc-switch-main | Tool/MCP/integration | 3.19.2 | MIT | adapt | 1175 | 784 | `cc903eba4ae635bd…` |
| claude-code-best-practice-main | Agent loop, workflow, memory | snapshot (no release version detected) | MIT | adapt | 454 | 140 | `0960ef54a7038f17…` |
| claude-code-router-main | Tool/MCP/integration | 3.0.20 | MIT | reject | 761 | 610 | `0e0c3775a055424f…` |
| claude-hud-main | Tool/MCP/integration | 0.7.1 | MIT | reject | 373 | 123 | `72adf452b655238f…` |
| claude-mem-main | Agent loop, workflow, memory | 13.15.0 | Apache-2.0 | adapt | 951 | 879 | `1ff969277411991d…` |
| claude-plugins-official-main | Skill/plugin and cross-host adapter | snapshot (no release version detected) | Apache-2.0 | adapt | 443 | 382 | `4c432597a56b9f8a…` |
| codegraph-main | Context and codebase understanding | 1.5.0 | MIT | adapt | 809 | 607 | `638c4e6fe5cd506c…` |
| codex-plugin-cc-main | Skill/plugin and cross-host adapter | 1.0.6 | Apache-2.0 | adapt | 63 | 60 | `1b66125069336374…` |
| ECC-main | Agent loop, workflow, memory | 2.2.0 | MIT | adapt | 3466 | 1983 | `223c7434da228220…` |
| firecrawl-mcp-server-main | Tool/MCP/integration | 3.24.0 | MIT | adapt | 86 | 40 | `400c26020bffc794…` |
| github-mcp-server-main | Tool/MCP/integration | snapshot (no release version detected) | MIT | adapt | 541 | 352 | `2a7fa4d85b7d5826…` |
| graphify-8 | Context and codebase understanding | 0.9.42 | Apache-2.0 and MIT components | adapt | 800 | 410 | `471e2c1afa6ba01f…` |
| gstack-main | Agent loop, workflow, memory | 1.62.0.0 | MIT | adapt | 1183 | 1095 | `e4f35fbd2f2b2614…` |
| learn-claude-code-main | Agent loop, workflow, memory | snapshot (no release version detected) | MIT | adapt | 411 | 194 | `ee5fa0ad72a5f6ad…` |
| multica-main | Orchestration/UI/domain packs | 0.2.0 | Custom Apache-2.0-derived license with additional conditions | reject-code | 4619 | 4295 | `b8ac6b99b7a07bff…` |
| planning-with-files-master | Agent loop, workflow, memory | snapshot (no release version detected) | MIT | adapt | 606 | 266 | `680ef3f4e8405cfe…` |
| playwright-mcp-main | Tool/MCP/integration | 0.0.79 | Apache-2.0 | adapt | 34 | 31 | `9632244f4dcf3e74…` |
| ponytail-main | Agent loop, workflow, memory | 4.9.0 | MIT | adapt | 159 | 142 | `ee6f8fd124f9730b…` |
| repomix-main | Context and codebase understanding | 1.18.0 | MIT | adapt | 1182 | 816 | `0296ef2133eb391f…` |
| skills-main | Skill/plugin and cross-host adapter | snapshot (no release version detected) | No repository-wide license detected | reject-code | 412 | 121 | `ecb341c1e876ec77…` |
| superpowers-main | Agent loop, workflow, memory | 6.3.0 | MIT | adapt | 195 | 191 | `86c64d2bec9ff78e…` |
| system-prompts-and-models-of-ai-tools-main | Orchestration/UI/domain packs | snapshot (no release version detected) | GPL-3.0 | reject-code | 111 | 107 | `a77308eb122151f6…` |
| taste-skill-main | Orchestration/UI/domain packs | snapshot (no release version detected) | MIT | adapt | 58 | 39 | `3b93769e9b149728…` |
| ui-ux-pro-max-skill-main | Orchestration/UI/domain packs | snapshot (no release version detected) | MIT | adapt | 662 | 289 | `12b592e75170fcd1…` |
| vibe-kanban-main | Orchestration/UI/domain packs | 0.1.44 | Apache-2.0 | adapt | 2203 | 1816 | `262be3e2fb86ba23…` |

Detailed reports are in [docs/research](research/). Machine-readable inventories are in [research/inventory](../research/inventory/). The audit is content-local: no upstream update, network fetch, or Git history was assumed.

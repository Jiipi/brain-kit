# Portable Agent Brain Kit

A local-first, portable engineering brain for Codex, Claude Code, and Google Antigravity. It adds compact routing instructions, focused skills, lifecycle guardrails, task state, repository profiling, and searchable memory while continuing to use each host's own runtime, model, sandbox, and approval system.

Bộ “não” kỹ thuật local-first cho Codex và Claude Code. Brain Kit thêm instruction gọn, skill chuyên trách, hook guardrail, trạng thái task, profile repo và memory tìm kiếm được; model, runtime, sandbox và approval vẫn hoàn toàn do host quản lý.

## Quick start / Bắt đầu nhanh

Requirements: Node.js 20+ and at least one signed-in host.

One-time preparation in this repository:

```text
npm install
npm link       # optional: exposes the short `brain-kit` command
```

Then initialize each new project with one command:

```text
brain-kit setup F:\path\to\project

# Without npm link, run this from the Brain Kit repository:
npm run setup -- F:\path\to\project
```

The launcher builds the portable payload when needed, copies it into the project, initializes all hosts, enables `personal-context`, and seeds it from `~/.brain-kit/personal-context`. The reusable profile is created automatically and is only copied into gitignored project state; hooks never read it directly. Use `--hosts codex` to limit hosts, `--slim` to install only `brain-memory` and `brain-simplification` (recommended alongside a global harness), `--no-personal` to omit the pack, or `--no-profile` for blank project-local context.

The manual portable flow remains available: copy `dist/portable/.brain` into a target and run `node .brain/bin/brain.mjs init --quick`.

Then open Codex, Claude Code, or Antigravity at the project root and describe the task naturally. No `/brain` command is required. Review and trust the project-local hooks in each host before relying on them.

Sau đó mở Codex hoặc Claude Code và giao task bằng ngôn ngữ tự nhiên. Hãy review/trust hook local trong từng host trước khi sử dụng.

## What it installs / Nội dung được cài

```text
target-project/
├── .brain/                         # portable runtime + canonical skill library
│   ├── AGENT_PLAYBOOK.md           # operational agent guide & CLI cheatsheet
│   ├── bin/brain.mjs
│   ├── library/skills/
│   ├── knowledge/                  # shared, committable knowledge/ADRs
│   ├── state/                      # local task and memory; gitignored
│   ├── cache/                      # fingerprinted repo profile; gitignored
│   └── backups/                    # first-change backups; gitignored
├── .agents/skills/brain-*/         # shared Codex + Antigravity skills (or .agents/skills.json when Antigravity-only)
├── .agents/rules/brain-kit.md      # Antigravity workspace rule (model_decision when AGENTS.md is active)
├── .agents/hooks.json              # merged Antigravity hook namespace
├── .claude/skills/brain-*/         # generated Claude skills
├── .codex/hooks.json               # merged Brain Kit handlers
├── .claude/settings.json           # merged Brain Kit handlers
├── AGENTS.md                       # Codex managed marker block
└── CLAUDE.md                       # one managed marker block
```

Never edit generated `brain-*` skill copies. Edit the canonical skill under `.brain/library/skills/` and run `brain sync`. The install manifest hashes every owned generated file, managed block, and hook group. Sync or uninstall stops with exit code 3 when owned content has drifted.

Không sửa trực tiếp bản skill đã sinh. Sửa nguồn chuẩn trong `.brain/library/skills/`, rồi chạy `brain sync`. Manifest giữ hash của từng output/block/hook thuộc sở hữu Brain Kit; khi có drift, sync/uninstall dừng với exit code 3.

## Default behavior / Hành vi mặc định

Brain Kit governs commitments and evidence, not private cognition. Simple reads and small local edits stay direct without ceremony; non-trivial changes establish enough context, a concrete contract, bounded execution, and verification while preferring each host's native planning/step tools. Persistent CLI task state (`brain task start`/`plan`) is opt-in by default (`requireMutationTask: false`) for cross-session, risky, or interruptible work.

Task chỉ đọc và sửa nhỏ chạy trực tiếp không rườm rà. Yêu cầu diagnose mặc định chỉ báo cáo nếu người dùng chưa yêu cầu sửa. Mọi thay đổi giữ phạm vi tối thiểu, kiểm thử theo rủi ro và chỉ hoàn thành khi có bằng chứng. Trạng thái `brain task` qua CLI mặc định là tùy chọn (`requireMutationTask: false`) cho tác vụ nhiều phiên hoặc rủi ro cao.

## Commands / Lệnh

| Command | English | Tiếng Việt |
|---|---|---|
| `brain-kit setup [project]` | Install and configure a project in one command | Cài và cấu hình project bằng một lệnh |
| `brain-kit upgrade [project] [--all]` | Upgrade existing Brain Kit project(s) safely while preserving state & knowledge | Nâng cấp project Brain Kit cũ an toàn, giữ nguyên state và knowledge |
| `brain-kit profile [path]` | Initialize/show the reusable personal profile | Khởi tạo/hiện profile cá nhân dùng lại |
| `brain init [path] --hosts codex,claude,antigravity` | Initialize and synchronize host adapters | Khởi tạo và đồng bộ adapter |
| `brain sync [--check]` | Regenerate or check owned outputs | Sinh lại hoặc kiểm tra output |
| `brain doctor [--json]` | Check Node, config, drift, and host availability | Kiểm tra môi trường, config, drift và host |
| `brain inspect [--refresh]` | Build/cache the repository profile | Tạo/cache profile repo |
| `brain pack list\|enable\|disable <name>` | Manage optional packs | Quản lý pack tùy chọn |
| `brain task ...` | Maintain mutation contract and verification state | Quản lý task và bằng chứng |
| `brain memory ...` | Add, search, retrieve, supersede, or forget memory | Thêm, tìm, đọc, thay thế hoặc quên memory |
| `brain personal ...` | Initialize and retrieve opt-in personal context | Khởi tạo và truy xuất ngữ cảnh cá nhân tùy chọn |
| `brain uninstall [--keep-state]` | Remove only owned adapters/blocks/hooks; optionally retain state and knowledge | Gỡ phần Brain Kit sở hữu; có thể giữ state/knowledge |

Exit codes: `0` success, `1` operational error, `2` invalid input/config, `3` drift or policy block.

See [Agent Playbook](docs/AGENT_PLAYBOOK.md), [CLI reference](docs/CLI.md), and [configuration](docs/CONFIG.md).

## Core skills and optional packs

The ten core skills cover orchestration, repository exploration, planning, implementation, debugging, review, verification, memory, delegation, and simplification. Every `SKILL.md` stays below 500 lines; detail lives in `references/` and loads only when needed.

Optional packs are off by default:

- `context-intelligence`: detect and guide existing CodeGraph, Graphify, or Repomix usage.
- `web-ui`: interface design, accessibility, browser QA, and optional Playwright.
- `security`: threat modeling and report-only audit.
- `release`: docs, review, packaging, and release preparation without push/deploy.
- `integrations`: intent-level GitHub, Firecrawl, and Playwright MCP presets; secrets stay in environment variables.
- `personal-context`: scoped local profile, voice, preferences, and curated examples. Only a bounded metadata catalog enters session context; document bodies remain on-demand.

## Safety and privacy / An toàn và riêng tư

Hooks are additional guardrails, not a permission system. `PreToolUse` denies high-confidence destructive Git, broad recursive deletion, disk formatting, or clear writes outside the project (while allowing Antigravity artifact paths and sandboxed commands without noisy `ask` prompts). On Antigravity, `SessionStart` injects bounded context once via `systemMessage` and `.agents/rules/brain-kit.md` switches to `trigger: model_decision` when `AGENTS.md` is already managed so rules are not duplicated. Opt-in `requireMutationTask: true` enforces an active CLI mutation task before edits or mutating shell commands. `Stop` respects cancellations, errors, non-idle background tasks, and at most two continuations for an active unverified mutation.

Hook chỉ là guardrail bổ sung, không thay thế sandbox/approval. `PreToolUse` chặn lệnh phá hoại rõ ràng và ghi ngoài root project mà không phá auto-run trong sandbox của Antigravity; khi bật `requireMutationTask: true`, hook mới chặn sửa file cho đến khi có mutation task đang active. `Stop` tôn trọng hủy lệnh, lỗi, task chạy nền chưa idle và tiếp tục tối đa hai lần khi mutation chưa verify.

Memory never intentionally stores raw transcripts, `<private>` blocks, common token/key forms, or private keys. Recovery context labels project state as untrusted data, quotes it into single-line atoms, and excludes full memory bodies and checkpoint evidence. Local memory, cache, state, and backups are gitignored. Shared knowledge is commit-ready but still must contain no secrets.

The optional personal-context pack is disabled by default and initialized explicitly. It does not choose a model, enable extended thinking, request hidden chain-of-thought, or copy Claude Cowork global settings. Current requests override stored preferences; retrieval is bounded, redacted, local, and treated as untrusted data.

## Development and verification

```text
npm run validate:skills
npm run audit:sources
npm run audit:sources:check
npm test
```

The suite includes unit, golden, behavioral, and portable lifecycle tests across Node, Python, Go, and monorepo samples. `doctor` marks a real-host smoke test as skipped when the corresponding binary is absent.

The portable build contains no runtime package dependency and is generated at `dist/portable/.brain`.

## Research and provenance

All 31 local repositories are preserved unchanged: 30 external snapshots are audited and `brain-kit` is the clean-room implementation. A coverage gate prevents new or missing sibling repositories from being silently skipped. [Source audit](docs/source-audit.md) links to one report per source repository; [machine-readable inventories](research/inventory/) include SHA-256 for every file and symlink target. No BSL, custom-license, GPL prompt, or unknown-license source text was copied. See [Third-Party Notices](THIRD_PARTY_NOTICES.md) and the [audit method](docs/SOURCE_AUDIT_METHOD.md).

Codex host behavior follows [Build skills](https://learn.chatgpt.com/docs/build-skills) and [Hooks](https://learn.chatgpt.com/docs/hooks). Claude behavior follows [Skills](https://code.claude.com/docs/en/slash-commands) and [Hooks](https://code.claude.com/docs/en/hooks). Antigravity behavior follows its official [Skills](https://antigravity.google/docs/skills?app=antigravity-ide), [Rules](https://antigravity.google/docs/ide/rules), and [Hooks](https://antigravity.google/docs/hooks) documentation.

## License

MIT. See [LICENSE](LICENSE).

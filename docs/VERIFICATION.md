# Verification record / Biên bản kiểm chứng

Local verification on Windows:

- Node.js: `22.18.0`
- `npm test`: 48/48 product tests passing, plus 4/4 source-audit classifier tests
- Skill validation: 16/16 library skills passed; `brain-personal-context` also passed the official `skill-creator` quick validator
- Coverage groups: unit, golden host output, behavioral contracts, and end-to-end portable lifecycle
- E2E samples: Node, Python, Go, and mixed monorepo
- Format preservation: existing `AGENTS.md`, `CLAUDE.md`, Codex/Claude/Antigravity hook JSON, `.gitignore`, UTF-8 BOM, and CRLF
- Safety: traversal, symlink escape, unowned collision, hash drift, destructive command deny, bounded Stop gate
- Task recovery: bounded 20-step plans, single active step, plan-aware completion, explicit block/resume, and portable CLI lifecycle
- Memory/context: BM25 ranking, redaction, catalog-only session injection, single-line untrusted-data framing, no checkpoint evidence injection, supersede/history, forget tombstone
- Personal context: explicit opt-in and initialization, idempotent scaffold, metadata-only session injection, exact-ID retrieval, bounded redacted excerpts, symlink/path/file-size limits, and state retention when the pack is disabled
- One-command setup: actual launcher smoke, quick initialization, reusable-profile seeding, preservation of meaningful project context, idempotent same-version reuse, and refusal of unrecognized/different-version payloads
- Antigravity coverage: native skill/rule/hook golden output, first-invocation context, ask/deny permission decisions, bounded Stop continuation, unowned namespace collision, and Codex+Claude install upgrade
- Source audit: 30/30 external repositories covered; 25,408 files/symlinks hashed, 19,071 unique semantic files classified, and `audit:sources:check` passed without drift
- Reproducible build: two consecutive portable tree hashes matched at `eac0deec46e14f34eb557040fbdd4973e60263d187a3d1c86543e082ccca04be` (74 files)
- Actual portable entrypoint: init → sync check → doctor → uninstall passed
- Detected host binaries: `codex-cli 0.146.0`, `Claude Code 2.1.228`, `agy 1.1.12`
- Real Codex smoke: previously passed in a read-only sandbox; v0.5.0 behavior is covered locally by golden, behavioral, launcher, and portable lifecycle tests and does not mandate a reasoning sequence
- Real Claude smoke: skipped after launch because the authenticated account returned `402 Insufficient balance`; no tools were enabled and no project mutation occurred
- Real Antigravity cloud smoke: not executed because the external-agent call was not authorized to receive workspace customization content. Local hook execution, native schemas, CLI detection, and target-project `doctor` passed.
- Existing `F:\phs-iptv-main` install upgraded in place from 0.1.0 to 0.2.0 while retaining state/config ownership; `doctor` returned `ok: true` for all three hosts.
- Brain Kit 0.5.0 build verified locally with one-command project setup, safe reusable-profile seeding, quick init, adaptive reasoning guidance, backward-compatible config merging, and the existing v1 task record format.

The repository includes a GitHub Actions matrix for Windows, macOS, and Linux on Node.js 20 and 22. This local record does not claim those remote jobs ran; the matrix enforces the acceptance checks when CI is connected.

Kiểm chứng local trên Windows đã đạt toàn bộ test. Matrix CI được cấu hình cho Windows/macOS/Linux với Node 20 và 22; tài liệu này không tuyên bố job remote đã chạy khi repo chưa được kết nối CI.

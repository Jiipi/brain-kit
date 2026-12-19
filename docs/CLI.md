# CLI reference / Tham chiếu CLI

Run the portable CLI as `node .brain/bin/brain.mjs ...`. Examples below omit the prefix and use `brain` for readability.

## One-command project setup

After one optional `npm link` in the Brain Kit repository, run from anywhere:

```text
brain-kit setup F:\path\to\project
```

Without the link, run `npm run setup -- F:\path\to\project` from the Brain Kit repository. The launcher builds a missing/stale portable payload, copies it into a new project, initializes Codex, Claude, and Antigravity, enables personal context, and seeds it from the reusable profile at `~/.brain-kit/personal-context`.

Options:

- `--hosts codex,claude`: install only selected host adapters.
- `--slim`: install only `brain-memory` and `brain-simplification` core skills (ideal when coexisting with a global harness).
- `--profile <dir>`: use another reusable profile directory.
- `--no-profile`: enable personal context with blank local templates.
- `--no-personal`: leave personal context disabled.

`brain-kit profile [path]` creates or displays the reusable profile without overwriting existing content. Setup copies from this source into gitignored project state. It replaces only untouched generated core templates; project customizations and existing examples remain intact. Later master-profile changes are not live-synchronized into customized projects. An existing project must use the same Brain Kit version; use `brain-kit upgrade` for deliberate version upgrades so canonical skill customizations and project state are preserved.

## Upgrading existing projects

```text
brain-kit upgrade F:\path\to\project
brain-kit upgrade F:\workspace --all
brain-kit upgrade F:\path\to\project --force-owned --slim
```

`brain-kit upgrade` updates `.brain/` runtime files, canonical skills, `.brain/AGENT_PLAYBOOK.md`, and host hook schemas while preserving `.brain/state/`, `.brain/knowledge/`, `.brain/backups/`, custom user skills in `.brain/library/skills/`, and user content outside Brain Kit marker blocks. It stops with exit code 3 if owned outputs drifted unless `--force-owned` is passed (which backs up drifted files first). `--all` upgrades every direct child directory containing an initialized `.brain/` payload.

## Initialization and synchronization

`brain init [path] --hosts codex,claude,antigravity [--slim]` creates config v1, local directories, first-change backups, host skills, instruction blocks/rules, and hook groups. It is idempotent. The portable `.brain` must already be at the target root. When both `codex` and `antigravity` are enabled, `.agents/rules/brain-kit.md` uses `trigger: model_decision` to avoid duplicating `AGENTS.md` in Antigravity's always-on rule budget. When `antigravity` is enabled without `codex`, `.agents/skills.json` references `.brain/library/skills` directly without copying skill files into `.agents/skills/`.

`brain init --quick [--personal-from <dir>]` also enables `personal-context`, initializes its local state, and optionally seeds it from a reusable profile. This is the one-command path after `.brain` has already been copied.

`brain sync` regenerates host outputs from the canonical library. It stops on owned drift or an unowned path collision. `brain sync --check` performs no mutation and exits 3 when synchronization is needed.

## Doctor and inspect

`brain doctor [--json]` checks Node 20+, config, canonical library, generated hashes, hooks, and host binaries. Missing Codex, Claude, or Antigravity CLI (`agy`) binaries are warnings/skips, not core failures. Antigravity IDE installation cannot be detected reliably from PATH.

`brain inspect [--refresh] [--json]` reports manifests, language counts, package scripts, suggested checks, instruction hierarchy, and Git state. `.brain/cache/repo-profile.json` is reused only while its fingerprint matches.

## Packs

```text
brain pack list
brain pack enable security
brain pack disable security
```

Pack changes update config and synchronize outputs atomically with drift protection.

`personal-context` remains disabled until explicitly enabled. Enabling it installs the skill but does not create personal files:

```text
brain pack enable personal-context
brain personal init
```

## Task state

```text
brain task start --goal "Fix parser" --scope "src/parser.ts|tests/parser.test.ts" --accept "regression passes|build passes"
brain task plan --steps "Inspect|Implement|Verify"
brain task step --step "Inspect" --status in_progress
brain task status
brain task checkpoint --check "regression passes" --result pass --evidence "node --test tests/parser.test.ts"
brain task complete
brain task blocked --reason "Requires production fixture"
brain task resume
brain task clear
```

Plans accept 1–20 unique steps of at most 200 characters. `task step` accepts `pending`, `in_progress`, or `completed`; setting a step to `in_progress` demotes any other active step so recovery always has at most one current step. A task with a plan cannot complete until every plan step is completed. `task resume` clears a blocker and bounded stop-continuation count without discarding progress.

Use `--read-only` on `task start` only when explicitly tracking non-mutating work. Mutation completion requires at least one verification item and every item must pass. Session restoration receives only a bounded structured task summary—never checkpoint evidence—and treats project-derived values as untrusted data.

## Memory

```text
brain memory add --scope local --title "Local test command" --body "npm run test:unit" --tags "testing,local"
brain memory add --scope shared --title "ADR: event format" --body "Use versioned envelopes" --tags "architecture"
brain memory search --query "event envelope"
brain memory get mem-123
brain memory supersede mem-123 --body "Use version 2 envelopes"
brain memory forget mem-123
```

Search uses an in-process BM25 implementation. Supersede preserves forward/back history. Forget replaces the body with a tombstone.

## Personal context

```text
brain personal init
brain personal status
brain personal search --query "Vietnamese launch announcement"
brain personal get voice
brain personal get examples/launch-note
```

These commands require the `personal-context` pack. `init` creates missing `profile.md`, `voice.md`, `preferences.md`, and `examples/` under `.brain/state/personal-context/` without overwriting existing files. Search returns a configured number of redacted excerpts; get accepts only an exact catalog ID and returns one bounded redacted document. The session hook receives metadata only. Disabling the pack removes generated skill copies but preserves local personal files.

## Uninstall

`brain uninstall` removes generated skills, managed instruction blocks, owned hook groups, and the portable `.brain` after verifying ownership hashes. `brain uninstall --keep-state` retains `.brain/state`, `.brain/knowledge`, and backups while removing the runtime/config payload. Existing user content and unrelated hook handlers are preserved.

## Exit codes

- `0`: success / thành công
- `1`: operational error / lỗi vận hành
- `2`: invalid command or config / input hoặc config không hợp lệ
- `3`: drift or policy block / drift hoặc policy block

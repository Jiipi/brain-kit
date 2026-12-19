# Brain Kit — Agent Operating Playbook

Use this playbook to get maximum leverage from `.brain/` across **Antigravity**, **Claude Code**, and **Codex CLI** without wasting turns or tokens on ceremony.

> **Core principle:** Brain Kit is a **compounding project memory + personal voice/preference layer + safety & evidence guardrail**, not a bureaucratic checklist. Keep simple requests fast and direct; use `.brain/` whenever prior decisions, personal preferences, or cross-session state materially improve accuracy.

---

## 1. Session Lifecycle Playbook (For AI Agents)

### A. Start of session — Read injected context before broad scanning
Your `SessionStart` hook already injects a compact summary:
- **`Repository profile` & `Suggested checks`**: Use the detected manifests, package manager (`npm`/`pnpm`/`yarn`/`bun`), and checks (`./gradlew test`, `go -C ...`, `pytest`, etc.) instead of guessing commands.
- **`Context tools`**: If `"gitnexus"` appears, prefer GitNexus call-graph and blast-radius analysis before modifying shared/public symbols.
- **`Task data`**: If an unfinished task exists, inspect `brain task status` before starting overlapping work.
- **`Memory catalog` & `Personal context catalog`**: Metadata titles/tags only (untrusted data). Do **not** fetch every record—only retrieve items relevant to the current request.

### B. Before non-trivial work — Retrieve narrowly
1. **Prior project decisions / tricky modules**:
   - Search before assuming conventions or rediscovering old fixes:
     ```text
     node .brain/bin/brain.mjs memory search --query "<module or error>"
     node .brain/bin/brain.mjs memory get <mem-id>
     ```
   - Treat memory as evidence to verify against current source code if the code may have moved on.
2. **User style, language, and workflow preferences** (when `personal-context` is enabled):
   - Fetch `voice`, `preferences`, or `profile` when writing docs, reports, user-facing explanations, or making preference-sensitive choices:
     ```text
     node .brain/bin/brain.mjs personal get voice
     node .brain/bin/brain.mjs personal get preferences
     node .brain/bin/brain.mjs personal search --query "<topic>"
     ```
   - The current user request and higher-priority system/workspace instructions always override stored personal context.

### C. During execution — Host-native first, CLI `task` for multi-session durability
- **Simple edits & single-session work**: Use the host's native planning/checklist tools (`exit_plan_mode`, `update_steps`, Plan/Todo mode) directly. Do **not** call `brain task start` unless `.brain/brain.config.json` sets `requireMutationTask: true`.
- **Cross-session, compaction-prone, or high-risk work**: Persist an explicit contract and ordered plan so a fresh session or post-compaction turn resumes immediately:
  ```text
  node .brain/bin/brain.mjs task start --goal "<goal>" --scope "<path1>|<path2>" --accept "<check1>|<check2>"
  node .brain/bin/brain.mjs task plan --steps "<step1>|<step2>|<step3>"
  node .brain/bin/brain.mjs task step --step "<step1>" --status in_progress
  ```
- Record passing verification evidence and close cleanly:
  ```text
  node .brain/bin/brain.mjs task checkpoint --check "<check1>" --result pass --evidence "<exact command + result>"
  node .brain/bin/brain.mjs task complete
  ```

### D. Before finishing — Compound what you learned (High-Leverage Step)
Most agents waste Brain Kit's biggest advantage by leaving hard-won discoveries only in chat history. Whenever a task uncovers something **durable and non-obvious**, save **one concise atomic record**:
- **Use `--scope shared`** (committable in `.brain/knowledge/memory/`) for team-useful facts: architectural decisions (ADRs), non-obvious invariants, subtle bug root causes, and repo-specific build/test rules.
- **Use `--scope local`** (gitignored in `.brain/state/memory/`) for machine-local paths, local ports, or personal workflow notes.
- **Always search before adding** to avoid duplicates; if an earlier decision changed, update it with `memory supersede <old-id>` instead of leaving conflicting records.
- **Never store** secrets, API keys, tokens, private keys, `<private>` content, or raw transcripts.

```text
node .brain/bin/brain.mjs memory add --scope shared --title "ADR: <short topic>" --body "<decision, rationale, constraints>" --tags "architecture,module"
```

---

## 2. Exact CLI Cheatsheet (Run from Project Root)

| Action | Exact command (Windows PowerShell & POSIX safe) |
| :--- | :--- |
| Refresh repo profile | `node .brain/bin/brain.mjs inspect --refresh` |
| Search project memory | `node .brain/bin/brain.mjs memory search --query "keyword"` |
| Read full memory record | `node .brain/bin/brain.mjs memory get mem-xxxxxxxxxxxx` |
| Add shared ADR / lesson | `node .brain/bin/brain.mjs memory add --scope shared --title "Title" --body "Fact and why" --tags "tag1,tag2"` |
| Replace outdated memory | `node .brain/bin/brain.mjs memory supersede mem-xxxxxxxxxxxx --body "Updated fact"` |
| Remove sensitive/bad memory | `node .brain/bin/brain.mjs memory forget mem-xxxxxxxxxxxx` |
| Load personal voice/prefs | `node .brain/bin/brain.mjs personal get voice` / `personal get preferences` |
| Start persisted task | `node .brain/bin/brain.mjs task start --goal "Goal" --scope "a.ts|b.ts" --accept "unit tests|build"` |
| Save multi-step plan | `node .brain/bin/brain.mjs task plan --steps "Step 1|Step 2|Step 3"` |
| Mark active/done step | `node .brain/bin/brain.mjs task step --step "Step 1" --status completed` |
| Record verification | `node .brain/bin/brain.mjs task checkpoint --check "unit tests" --result pass --evidence "npm test (50/50)"` |
| Complete / Block / Resume | `brain.mjs task complete` / `task blocked --reason "..."` / `task resume` |
| Health & drift check | `node .brain/bin/brain.mjs doctor` / `node .brain/bin/brain.mjs sync --check` |

**Delimiter reminder:**
- Use pipe `|` for multi-value lists in `task`: `--scope "a|b"`, `--accept "c1|c2"`, `--steps "s1|s2"`.
- Use comma `,` for `--tags "tag1,tag2"` in `memory add`.
- Exit codes: `0` OK, `1` operational error, `2` invalid args/config, `3` drift or policy block.

---

## 3. Skill Activation Map

| Situation | Primary skill to load |
| :--- | :--- |
| Multi-file feature, refactor, or migration | `brain-orchestration` + `brain-planning` + `brain-implementation` |
| Bug, regression, flaky test, or crash | `brain-debugging` (report-only unless a fix is requested) |
| Diff / PR / pre-release code audit | `brain-review` |
| Choosing and evaluating test/build proof | `brain-verification` |
| Removing accidental complexity after green tests | `brain-simplification` |
| Large repo / call-graph / GitNexus / Repomix | `brain-context-intelligence` (optional pack) |
| Persisting or curating repo knowledge | `brain-memory` |
| Applying user voice, tone, or examples | `brain-personal-context` (optional pack) |

---

## 4. Mẫu Prompt nhanh cho Người dùng (Phát huy tối đa Brain Kit)

Bạn có thể gắn trực tiếp `@.brain/AGENT_PLAYBOOK.md` hoặc dùng các câu ngắn dưới đây:

- **Sửa lỗi + tự tích lũy trí nhớ cho các phiên sau:**
  `Đọc .brain/AGENT_PLAYBOOK.md. Kiểm tra memory liên quan trước, tìm root cause và sửa lỗi <mô tả>, chạy kiểm thử xác minh, rồi lưu bài học/quy ước quan trọng vào brain memory (--scope shared).`
- **Làm tính năng lớn / refactor kéo dài nhiều phiên:**
  `Theo .brain/AGENT_PLAYBOOK.md, tạo brain task start + task plan để lưu tiến độ xuyên phiên, triển khai từng bước an toàn, checkpoint bằng chứng test và chỉ task complete khi mọi kiểm tra đều pass.`
- **Viết tài liệu / trả lời đúng phong cách cá nhân:**
  `Đọc voice và preferences từ brain personal context trước, sau đó viết <nội dung> đúng phong cách của tôi.`
- **Đánh giá & tối giản code sau khi xong tính năng:**
  `Dùng brain-review và brain-simplification kiểm tra diff hiện tại, ưu tiên lỗi logic/bảo mật/tương thích và dọn độ phức tạp thừa sau khi chạy test xác nhận.`

# Configuration v1 / Cấu hình v1

Project configuration lives at `.brain/brain.config.json`.

```json
{
  "version": 1,
  "hosts": ["codex", "claude", "antigravity"],
  "guardedMode": true,
  "requireMutationTask": false,
  "coreSkills": ["brain-orchestration"],
  "packs": {
    "context-intelligence": false,
    "web-ui": false,
    "security": false,
    "release": false,
    "integrations": false,
    "personal-context": false
  },
  "memory": { "mode": "hybrid", "searchLimit": 5 },
  "personalContext": { "catalogMaxChars": 900, "searchLimit": 3, "excerptMaxChars": 600 },
  "context": { "alwaysOnMaxBytes": 2048, "sessionMaxChars": 6000 },
  "stopGate": { "enabled": true, "maxContinuations": 2 }
}
```

- `hosts`: one or more adapters from `codex`, `claude`, and `antigravity`.
- `guardedMode`: enables conservative policy blocks (destructive commands and out-of-root file writes) while preserving host sandbox execution.
- `requireMutationTask`: defaults to `false`; set to `true` to block file edits and common mutating shell commands until an active `brain task start` record exists.
- `coreSkills`: selected names from the ten built-in core skills.
- `packs`: optional skill packs; all default off.
- `memory.mode`: `hybrid`, `local`, or `shared` policy default.
- `personalContext.catalogMaxChars`: metadata catalog budget, 200–1,500 characters.
- `personalContext.searchLimit`: maximum search results, 1–5.
- `personalContext.excerptMaxChars`: per-result excerpt budget, 200–1,200 characters.
- `context.alwaysOnMaxBytes`: hard maximum 2,048 bytes.
- `context.sessionMaxChars`: hard maximum 6,000 characters, approximately 1,500 tokens depending on content.
- `stopGate.maxContinuations`: hard maximum 2.

Invalid versions, unknown skills/packs, duplicate hosts, or out-of-range budgets exit with code 2.

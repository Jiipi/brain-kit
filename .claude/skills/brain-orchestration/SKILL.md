---
name: brain-orchestration
description: Coordinate non-trivial repository mutations with a clear contract, bounded execution, and verification evidence. Use for multi-file changes, builds, fixes, refactors, or migrations; keep simple edits and read-only questions direct.
---

# Brain Orchestration

Use the checkpoints below to protect outcomes and recoverability. They do not prescribe private reasoning, model choice, or a fixed amount of deliberation. Compress obvious work and expand complex or uncertain work.

## Route the request

- Answer, explain, or inspect: gather evidence and report; do not create mutation task state.
- Diagnose: identify the cause and evidence; do not edit unless the user also requests a fix.
- Small, obvious local edit: inspect the target, make the minimal change, and verify directly without extra CLI task ceremony.
- Non-trivial change or build: establish a clear contract, use the host's native planning/step tools for single-session work, and verify with passing evidence.
- Monitor: observe without broadening authority.

## Persist CLI task state when warranted

By default (`requireMutationTask: false`), persistent CLI task state is opt-in. Use it when work spans sessions/compaction, is high-risk or interruptible, or when `.brain/brain.config.json` enables `requireMutationTask: true`:

```text
node .brain/bin/brain.mjs task start --goal "<goal>" --scope "<scope>" --accept "<acceptance evidence>"
```

If an unfinished task already exists, inspect it and complete, block, or clear it deliberately before starting another. When `requireMutationTask: true` is active, never bypass the gate by switching from native edit tools to shell writes.

For multi-step, risky, or interruptible work that uses persisted task state, record the ordered plan and active step so session/compaction recovery remains accurate:

```text
node .brain/bin/brain.mjs task plan --steps "<step one>|<step two>|<step three>"
node .brain/bin/brain.mjs task step --step "<step one>" --status in_progress
```

## Use adaptive checkpoints

1. Ground: read the applicable instructions and enough repository state to avoid guessing.
2. Contract: capture the observable outcome, scope, evidence, and meaningful constraints. Ask only if an unresolved choice changes the result materially.
3. Plan when useful: use native host planning/step tracking (or persisted `task plan` for cross-session work) to order the smallest verifiable steps.
4. Execute: make minimal coherent edits, preserve user changes, and stay inside authorized scope.
5. Verify: choose checks proportional to the risk; when a persisted task is active, record results with `node .brain/bin/brain.mjs task checkpoint --check "<criterion>" --result pass|fail --evidence "<evidence>"`.
6. Close: compare evidence with the contract, report uncertainty honestly, and if a persisted task is active run `node .brain/bin/brain.mjs task complete` only when the required evidence passes.

## Enforce completion discipline

- Never mutate before establishing enough context and a concrete contract.
- Never treat code written as code proven.
- Never claim completion without evidence tied to the acceptance criteria.
- Never claim a check ran when it did not.
- If verification fails and a persisted task is active, keep it active or blocked with a concrete blocker.
- When a blocker clears, run `node .brain/bin/brain.mjs task resume`; do not discard the task's plan or evidence.
- If a host hook asks for continuation, perform the smallest missing verification step. After its bounded retries, return control with explicit incomplete status.

Read [references/task-contract.md](references/task-contract.md) when acceptance criteria or scope are ambiguous. Read `.brain/AGENT_PLAYBOOK.md` for exact CLI workflows to search/record durable project memory, load personal context, and recover multi-session tasks.

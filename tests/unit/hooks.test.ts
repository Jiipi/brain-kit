import assert from "node:assert/strict";
import path from "node:path";
import test from "node:test";
import { DEFAULT_CONFIG } from "../../src/constants.js";
import { saveConfig } from "../../src/config.js";
import { handleHook, mutationTaskBlockReason, policyBlockReason } from "../../src/hook-runtime.js";
import { brainHookFingerprint, hookConfigurationContains, mergeHostHooks, removeHostHooks } from "../../src/hook-config.js";
import { startTask } from "../../src/task.js";
import { temporaryProject } from "../helpers.js";

test("host hook merge is idempotent and preserves unrelated hooks", () => {
  const original = { hooks: { Stop: [{ hooks: [{ type: "command", command: "node custom.mjs", timeout: 2 }] }] }, custom: true };
  const brain = path.resolve("C:/sample/project/.brain");
  const once = mergeHostHooks(original, "codex", brain);
  const twice = mergeHostHooks(once, "codex", brain);
  assert.deepEqual(twice, once);
  assert.equal(hookConfigurationContains(once, "codex"), true);
  assert.ok(brainHookFingerprint(once, "codex"));
  const removed = removeHostHooks(once, "codex");
  assert.deepEqual(removed, original);
});

test("Antigravity hook merge owns one namespace and preserves unrelated definitions", () => {
  const original = { "custom-linter": { enabled: false, PostToolUse: [] } };
  const brain = path.resolve("C:/sample/project/.brain");
  const once = mergeHostHooks(original, "antigravity", brain);
  const twice = mergeHostHooks(once, "antigravity", brain);
  assert.deepEqual(twice, once);
  assert.equal(hookConfigurationContains(once, "antigravity"), true);
  assert.ok(brainHookFingerprint(once, "antigravity"));
  assert.deepEqual(removeHostHooks(once, "antigravity"), original);
});

test("PreToolUse denies only high-confidence destructive or out-of-root operations", () => {
  const root = path.resolve(path.sep, "work", "project");
  const outside = path.resolve(path.sep, "outside", "file.txt");
  const artifacts = path.resolve(path.sep, "appdata", "artifacts");
  const inside = path.join(root, "src", "a.ts");
  assert.match(policyBlockReason({ tool_input: { command: "git reset --hard HEAD" } }, root) ?? "", /destructive Git/);
  assert.match(policyBlockReason({ tool_input: { command: "rm -rf /" } }, root) ?? "", /recursive deletion/);
  assert.match(policyBlockReason({ tool_name: "Write", tool_input: { file_path: outside } }, root) ?? "", /outside the project/);
  assert.equal(policyBlockReason({ tool_name: "Read", tool_input: { file_path: outside } }, root), undefined);
  assert.equal(policyBlockReason({ tool_input: { command: "npm test" } }, root), undefined);
  assert.equal(policyBlockReason({ tool_name: "Write", tool_input: { file_path: inside } }, root), undefined);
  assert.match(policyBlockReason({ toolCall: { name: "run_command", args: { CommandLine: "git reset --hard HEAD" } } }, root) ?? "", /destructive Git/);
  assert.match(policyBlockReason({ toolCall: { name: "write_to_file", args: { TargetFile: outside } } }, root) ?? "", /outside the project/);
  assert.match(policyBlockReason({ toolCall: { name: "write_file", args: { Path: outside } } }, root) ?? "", /outside the project/);
  assert.match(policyBlockReason({ toolCall: { name: "edit_file", args: { Path: outside, Target: "a", Replacement: "b" } } }, root) ?? "", /outside the project/);
  assert.equal(policyBlockReason({
    cwd: path.dirname(root),
    toolCall: { name: "edit_file", args: { Path: inside, Target: outside, Replacement: "/tmp/safe" } },
  }, root), undefined);
  assert.equal(policyBlockReason({
    artifactDirectoryPath: artifacts,
    toolCall: { name: "write_file", args: { Path: path.join(artifacts, "walkthrough.md") } },
  }, root), undefined);
});

test("mutation task gate recognizes file edits and common mutating shell commands", () => {
  assert.match(mutationTaskBlockReason({ tool_name: "Write", tool_input: { file_path: "README.md" } }, undefined) ?? "", /active mutation task/);
  assert.match(mutationTaskBlockReason({ toolCall: { name: "write_file", args: { Path: "README.md" } } }, undefined) ?? "", /active mutation task/);
  assert.match(mutationTaskBlockReason({ toolCall: { name: "edit_file", args: { Path: "README.md" } } }, undefined) ?? "", /active mutation task/);
  assert.match(mutationTaskBlockReason({ tool_name: "Bash", tool_input: { command: "npm install left-pad" } }, undefined) ?? "", /active mutation task/);
  assert.match(mutationTaskBlockReason({ tool_name: "Bash", tool_input: { command: "Set-Content -Path a.txt -Value x" } }, undefined) ?? "", /active mutation task/);
  assert.equal(mutationTaskBlockReason({ tool_name: "Bash", tool_input: { command: "npm test" } }, undefined), undefined);
  assert.equal(mutationTaskBlockReason({ tool_name: "Read", tool_input: { file_path: "README.md" } }, undefined), undefined);
});

test("PreToolUse mutation task gate is opt-in via requireMutationTask", async () => {
  const root = await temporaryProject();
  const brain = path.join(root, ".brain");
  await saveConfig(brain, structuredClone(DEFAULT_CONFIG));
  const edit = { tool_name: "Write", tool_input: { file_path: path.join(root, "README.md") } };
  const shellMutation = { tool_name: "Bash", tool_input: { command: "npm install left-pad" } };
  const antigravityEdit = { toolCall: { name: "edit_file", args: { Path: path.join(root, "README.md") } } };

  // Default: requireMutationTask is false, so normal in-root edits pass while destructive ops stay blocked.
  assert.deepEqual(await handleHook("PreToolUse", "claude", root, brain, edit), {});
  assert.deepEqual(await handleHook("PreToolUse", "claude", root, brain, shellMutation), {});
  assert.deepEqual(await handleHook("PreToolUse", "antigravity", root, brain, antigravityEdit), {});
  const destructive = await handleHook("PreToolUse", "claude", root, brain, {
    tool_name: "Bash",
    tool_input: { command: "git reset --hard HEAD" },
  });
  assert.equal((destructive.hookSpecificOutput as Record<string, unknown>).permissionDecision, "deny");

  // Opt-in: requireMutationTask true enforces active mutation task across hosts.
  const strict = structuredClone(DEFAULT_CONFIG);
  strict.requireMutationTask = true;
  await saveConfig(brain, strict);
  const deniedEdit = await handleHook("PreToolUse", "claude", root, brain, edit);
  const deniedShell = await handleHook("PreToolUse", "claude", root, brain, shellMutation);
  const deniedAntigravity = await handleHook("PreToolUse", "antigravity", root, brain, antigravityEdit);
  assert.equal((deniedEdit.hookSpecificOutput as Record<string, unknown>).permissionDecision, "deny");
  assert.equal((deniedShell.hookSpecificOutput as Record<string, unknown>).permissionDecision, "deny");
  assert.equal(deniedAntigravity.decision, "deny");
  assert.deepEqual(await handleHook("PreToolUse", "claude", root, brain, {
    tool_name: "Bash",
    tool_input: { command: "npm test" },
  }), {});

  await startTask(brain, { goal: "Change behavior", acceptanceCriteria: ["tests pass"], mutation: true });
  assert.deepEqual(await handleHook("PreToolUse", "claude", root, brain, edit), {});
  assert.deepEqual(await handleHook("PreToolUse", "antigravity", root, brain, antigravityEdit), {});
});

test("Antigravity PreToolUse preserves sandbox auto-run, asks on BypassSandbox, and denies destructive ops", async () => {
  const root = await temporaryProject();
  const brain = path.join(root, ".brain");
  await saveConfig(brain, structuredClone(DEFAULT_CONFIG));
  const safe = await handleHook("PreToolUse", "antigravity", root, brain, {
    toolCall: { name: "run_command", args: { CommandLine: "npm test" } },
  });
  const unsandboxed = await handleHook("PreToolUse", "antigravity", root, brain, {
    toolCall: { name: "run_command", args: { CommandLine: "npm test", BypassSandbox: true } },
  });
  const dangerous = await handleHook("PreToolUse", "antigravity", root, brain, {
    toolCall: { name: "run_command", args: { CommandLine: "git reset --hard HEAD" } },
  });
  assert.deepEqual(safe, {});
  assert.equal(unsandboxed.decision, "ask");
  assert.equal(dangerous.decision, "deny");
});

test("Antigravity SessionStart and legacy PreInvocation inject systemMessage context within budget", async () => {
  const root = await temporaryProject();
  const brain = path.join(root, ".brain");
  await saveConfig(brain, structuredClone(DEFAULT_CONFIG));
  const session = await handleHook("SessionStart", "antigravity", root, brain, {}) as {
    injectSteps: Array<{ systemMessage?: { systemMessage?: string } }>;
  };
  assert.equal(session.injectSteps.length, 1);
  assert.equal(typeof session.injectSteps[0]?.systemMessage?.systemMessage, "string");
  assert.doesNotMatch(JSON.stringify(session), /ephemeralMessage/);
  assert.ok(JSON.stringify(session).length <= DEFAULT_CONFIG.context.sessionMaxChars + 250);
  assert.match(JSON.stringify(session), /Brain Kit routing/);

  const first = await handleHook("PreInvocation", "antigravity", root, brain, { invocationNum: 0 });
  const later = await handleHook("PreInvocation", "antigravity", root, brain, { invocationNum: 1 });
  assert.ok(Array.isArray(first.injectSteps));
  assert.doesNotMatch(JSON.stringify(first), /ephemeralMessage/);
  assert.deepEqual(later, {});
});

test("Stop gate continues an active unverified mutation at most twice and respects stop guards", async () => {
  const root = await temporaryProject();
  const brain = path.join(root, ".brain");
  await saveConfig(brain, structuredClone(DEFAULT_CONFIG));
  await startTask(brain, { goal: "Change behavior", acceptanceCriteria: ["tests pass"], mutation: true });
  assert.deepEqual(await handleHook("Stop", "codex", root, brain, { stop_hook_active: true }), {});
  const first = await handleHook("Stop", "codex", root, brain, {});
  const second = await handleHook("Stop", "codex", root, brain, {});
  const third = await handleHook("Stop", "codex", root, brain, {});
  assert.equal(first.decision, "block");
  assert.equal(second.decision, "block");
  assert.deepEqual(third, {});
});

test("Antigravity Stop gate respects non-idle/canceled states, uses continue, and releases control", async () => {
  const root = await temporaryProject();
  const brain = path.join(root, ".brain");
  await saveConfig(brain, structuredClone(DEFAULT_CONFIG));
  await startTask(brain, { goal: "Change behavior", acceptanceCriteria: ["tests pass"], mutation: true });
  assert.deepEqual(await handleHook("Stop", "antigravity", root, brain, { fullyIdle: false, terminationReason: "NO_TOOL_CALL" }), {});
  assert.deepEqual(await handleHook("Stop", "antigravity", root, brain, { fullyIdle: true, terminationReason: "USER_CANCELED" }), {});
  assert.deepEqual(await handleHook("Stop", "antigravity", root, brain, { fullyIdle: true, terminationReason: "TERMINAL_STEP_TYPE" }), {});
  assert.deepEqual(await handleHook("Stop", "antigravity", root, brain, { fullyIdle: true, terminationReason: "NO_TOOL_CALL", continuationActive: true }), {});
  assert.equal((await handleHook("Stop", "antigravity", root, brain, { fullyIdle: true, terminationReason: "NO_TOOL_CALL" })).decision, "continue");
  assert.equal((await handleHook("Stop", "antigravity", root, brain, { fullyIdle: true, terminationReason: "NO_TOOL_CALL" })).decision, "continue");
  assert.deepEqual(await handleHook("Stop", "antigravity", root, brain, { fullyIdle: true, terminationReason: "NO_TOOL_CALL" }), {});
});

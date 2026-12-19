import assert from "node:assert/strict";
import path from "node:path";
import test from "node:test";
import { ALWAYS_ON, ANTIGRAVITY_CONDITIONAL_RULE, ANTIGRAVITY_RULE } from "../../src/constants.js";
import { mergeHostHooks } from "../../src/hook-config.js";

test("always-on host block stays within 2 KB", () => {
  assert.ok(Buffer.byteLength(ALWAYS_ON, "utf8") <= 2048);
  assert.match(ALWAYS_ON, /outcome checkpoints, not a script for private reasoning/);
  assert.match(ALWAYS_ON, /task start/);
  assert.match(ALWAYS_ON, /task plan.*multi-step, risky, or likely to be interrupted/);
  assert.match(ALWAYS_ON, /\.brain\/AGENT_PLAYBOOK\.md/);
  assert.doesNotMatch(ALWAYS_ON, /Do not skip phases|provide.*hidden chain-of-thought/i);
});

test("Antigravity rules stay within the configured 2 KB budget", () => {
  assert.ok(Buffer.byteLength(ANTIGRAVITY_RULE, "utf8") <= 2048);
  assert.match(ANTIGRAVITY_RULE, /brain-\* skill/);
  assert.ok(Buffer.byteLength(ANTIGRAVITY_CONDITIONAL_RULE, "utf8") <= 2048);
  assert.match(ANTIGRAVITY_CONDITIONAL_RULE, /trigger:\s*model_decision/);
  assert.match(ANTIGRAVITY_CONDITIONAL_RULE, /Ground/);
  assert.match(ANTIGRAVITY_CONDITIONAL_RULE, /brain-\* skill/);
  assert.match(ANTIGRAVITY_CONDITIONAL_RULE, /\.brain\/AGENT_PLAYBOOK\.md/);
});

for (const host of ["codex", "claude"] as const) {
  test(`${host} golden hook output has four bounded handlers`, () => {
    const brain = path.resolve("/sample/project/.brain");
    const output = mergeHostHooks({}, host, brain) as { hooks: Record<string, Array<{ matcher?: string; hooks: Array<Record<string, unknown>> }>> };
    assert.deepEqual(Object.keys(output.hooks).sort(), ["PostCompact", "PreToolUse", "SessionStart", "Stop"]);
    for (const groups of Object.values(output.hooks)) {
      assert.equal(groups.length, 1);
      assert.equal(groups[0]?.hooks.length, 1);
      const handler = groups[0]?.hooks[0] ?? {};
      assert.match(`${String(handler.command)} ${JSON.stringify(handler.args ?? [])}`, /\.brain.*brain\.mjs/);
      assert.ok(Number(groups[0]?.hooks[0]?.timeout) <= 10);
    }
    assert.match(output.hooks.SessionStart?.[0]?.matcher ?? "", /startup/);
    const sessionHandler = output.hooks.SessionStart?.[0]?.hooks[0] ?? {};
    if (host === "claude") {
      assert.equal(sessionHandler.command, "node");
      assert.equal("commandWindows" in sessionHandler, false);
      assert.equal("additionalContextLimit" in sessionHandler, false);
    } else {
      assert.equal(sessionHandler.additionalContextLimit, 1500);
      assert.equal(sessionHandler.command, 'node ".brain/bin/brain.mjs" hook SessionStart --host codex');
      assert.equal(sessionHandler.commandWindows, 'node ".brain/bin/brain.mjs" hook SessionStart --host codex');
    }
  });
}

test("antigravity golden hook output uses its named native schema", () => {
  const output = mergeHostHooks({ "custom-hook": { enabled: false } }, "antigravity", path.resolve("/sample/project/.brain")) as Record<string, unknown>;
  assert.deepEqual(output["custom-hook"], { enabled: false });
  const brain = output["brain-kit"] as {
    enabled: boolean;
    SessionStart: Array<Record<string, unknown>>;
    PreToolUse: Array<{ matcher: string; hooks: Array<Record<string, unknown>> }>;
    Stop: Array<Record<string, unknown>>;
  };
  assert.equal(brain.enabled, true);
  assert.equal(brain.SessionStart.length, 1);
  assert.equal(brain.SessionStart[0]?.command, 'node "../.brain/bin/brain.mjs" hook SessionStart --host antigravity');
  assert.match(brain.PreToolUse[0]?.matcher ?? "", /run_command/);
  assert.match(brain.PreToolUse[0]?.matcher ?? "", /write_file/);
  assert.match(brain.PreToolUse[0]?.matcher ?? "", /edit_file/);
  assert.equal(brain.PreToolUse[0]?.hooks[0]?.command, 'node "../.brain/bin/brain.mjs" hook PreToolUse --host antigravity');
  assert.equal(brain.Stop[0]?.command, 'node "../.brain/bin/brain.mjs" hook Stop --host antigravity');
});

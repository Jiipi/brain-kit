import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { access, mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import test from "node:test";
import { main } from "../../src/cli.js";
import { createSample, installPortable, temporaryProject } from "../helpers.js";

async function run(args: string[], root: string, brain: string): Promise<{ code: number; out: string[]; err: string[] }> {
  const out: string[] = [];
  const err: string[] = [];
  const code = await main(args, { cwd: root, brainDir: brain, stdout: (line) => out.push(line), stderr: (line) => err.push(line) });
  return { code, out, err };
}

for (const kind of ["node", "python", "go", "monorepo"] as const) {
  test(`portable lifecycle is idempotent for ${kind} sample`, async () => {
    const root = await temporaryProject(`brain-kit-${kind}-`);
    await createSample(root, kind);
    const brain = await installPortable(root);
    const existingAgents = "\ufeff# Existing\r\n\r\nUser rule\r\n";
    await writeFile(path.join(root, "AGENTS.md"), existingAgents, "utf8");
    await writeFile(path.join(root, "CLAUDE.md"), "# Claude user rule\n", "utf8");
    await writeFile(path.join(root, ".gitignore"), "custom.log\n", "utf8");
    await mkdir(path.join(root, ".agents"), { recursive: true });
    await writeFile(path.join(root, ".agents", "hooks.json"), JSON.stringify({ "custom-hook": { enabled: false } }, null, 2), "utf8");

    assert.equal((await run(["init", "--hosts", "codex,claude,antigravity"], root, brain)).code, 0);
    assert.equal((await run(["sync"], root, brain)).code, 0);
    assert.equal((await run(["sync", "--check"], root, brain)).code, 0);
    const inspect = await run(["inspect", "--json"], root, brain);
    assert.equal(inspect.code, 0);
    assert.match(inspect.out.join("\n"), new RegExp(kind === "monorepo" ? "TypeScript|Python|Go|JavaScript" : kind, "i"));
    assert.equal((await run(["pack", "enable", "security"], root, brain)).code, 0);
    assert.equal((await run(["pack", "disable", "security"], root, brain)).code, 0);
    const doctor = await run(["doctor", "--json"], root, brain);
    assert.equal(doctor.code, 0);
    assert.match(doctor.out.join("\n"), /"ok": true/);

    const agents = await readFile(path.join(root, "AGENTS.md"));
    assert.deepEqual([...agents.subarray(0, 3)], [0xef, 0xbb, 0xbf]);
    assert.match(agents.toString("utf8"), /User rule/);
    assert.match(agents.toString("utf8"), /brain-kit:v1/);
    const antigravityRule = await readFile(path.join(root, ".agents", "rules", "brain-kit.md"), "utf8");
    assert.match(antigravityRule, /trigger:\s*model_decision/);
    assert.match(antigravityRule, /Ground/);
    const antigravityHooks = JSON.parse(await readFile(path.join(root, ".agents", "hooks.json"), "utf8")) as Record<string, unknown>;
    assert.ok(antigravityHooks["brain-kit"]);
    assert.deepEqual(antigravityHooks["custom-hook"], { enabled: false });

    assert.equal((await run(["uninstall", "--keep-state"], root, brain)).code, 0);
    assert.doesNotMatch(await readFile(path.join(root, "AGENTS.md"), "utf8"), /brain-kit:v1/);
    assert.match(await readFile(path.join(root, "AGENTS.md"), "utf8"), /User rule/);
    assert.match(await readFile(path.join(root, ".gitignore"), "utf8"), /custom\.log/);
    await assert.rejects(() => access(path.join(root, ".agents", "rules", "brain-kit.md")));
    const cleanedAntigravityHooks = JSON.parse(await readFile(path.join(root, ".agents", "hooks.json"), "utf8")) as Record<string, unknown>;
    assert.equal(cleanedAntigravityHooks["brain-kit"], undefined);
    assert.deepEqual(cleanedAntigravityHooks["custom-hook"], { enabled: false });
    await assert.rejects(() => access(path.join(brain, "bin", "brain.mjs")));
    await access(path.join(brain, "state"));
  });
}

test("drift blocks sync and preserves the modified generated file", async () => {
  const root = await temporaryProject("brain-kit-drift-");
  await createSample(root, "node");
  const brain = await installPortable(root);
  assert.equal((await run(["init", "--hosts", "codex"], root, brain)).code, 0);
  const generated = path.join(root, ".agents", "skills", "brain-orchestration", "SKILL.md");
  await writeFile(generated, "user modification\n", "utf8");
  const result = await run(["sync"], root, brain);
  assert.equal(result.code, 3);
  assert.match(result.err.join("\n"), /Drift detected/);
  assert.equal(await readFile(generated, "utf8"), "user modification\n");
});

test("an existing Codex and Claude install can add Antigravity idempotently", async () => {
  const root = await temporaryProject("brain-kit-host-upgrade-");
  await createSample(root, "node");
  const brain = await installPortable(root);
  assert.equal((await run(["init", "--hosts", "codex,claude"], root, brain)).code, 0);
  await assert.rejects(() => access(path.join(root, ".agents", "rules", "brain-kit.md")));

  assert.equal((await run(["init", "--hosts", "codex,claude,antigravity"], root, brain)).code, 0);
  assert.equal((await run(["sync", "--check"], root, brain)).code, 0);
  await access(path.join(root, ".agents", "rules", "brain-kit.md"));
  const hooks = JSON.parse(await readFile(path.join(root, ".agents", "hooks.json"), "utf8")) as Record<string, unknown>;
  assert.ok(hooks["brain-kit"]);
});

test("an unowned Antigravity hook namespace blocks init without overwriting it", async () => {
  const root = await temporaryProject("brain-kit-antigravity-hook-collision-");
  await createSample(root, "node");
  const brain = await installPortable(root);
  await mkdir(path.join(root, ".agents"), { recursive: true });
  const original = { "brain-kit": { enabled: false, custom: true } };
  await writeFile(path.join(root, ".agents", "hooks.json"), JSON.stringify(original, null, 2), "utf8");

  const result = await run(["init", "--hosts", "antigravity"], root, brain);
  assert.equal(result.code, 3);
  assert.match(result.err.join("\n"), /unowned Brain Kit hook namespace/);
  assert.deepEqual(JSON.parse(await readFile(path.join(root, ".agents", "hooks.json"), "utf8")), original);
});

test("portable CLI tracks plan steps and resumes a blocked task", async () => {
  const root = await temporaryProject("brain-kit-task-plan-");
  const brain = await installPortable(root);

  assert.equal((await run(["init", "--hosts", "codex"], root, brain)).code, 0);
  assert.equal((await run(["task", "start", "--goal", "Ship parser", "--accept", "tests pass"], root, brain)).code, 0);
  assert.equal((await run(["task", "plan", "--steps", "Inspect|Verify"], root, brain)).code, 0);
  assert.equal((await run(["task", "step", "--step", "Inspect"], root, brain)).code, 0);
  assert.equal((await run(["task", "blocked", "--reason", "Waiting for fixture"], root, brain)).code, 0);
  assert.equal((await run(["task", "resume"], root, brain)).code, 0);
  assert.equal((await run(["task", "step", "--step", "Inspect", "--status", "completed"], root, brain)).code, 0);
  assert.equal((await run(["task", "step", "--step", "Verify", "--status", "completed"], root, brain)).code, 0);
  assert.equal((await run(["task", "checkpoint", "--check", "tests pass", "--evidence", "node --test"], root, brain)).code, 0);
  assert.equal((await run(["task", "complete"], root, brain)).code, 0);

  const status = await run(["task", "status"], root, brain);
  const task = JSON.parse(status.out.join("\n")) as { status: string; plan: Array<{ status: string }> };
  assert.equal(task.status, "complete");
  assert.deepEqual(task.plan.map((item) => item.status), ["completed", "completed"]);
});

test("portable personal-context pack initializes, retrieves narrowly, and preserves local state when disabled", async () => {
  const root = await temporaryProject("brain-kit-personal-cli-");
  const brain = await installPortable(root);
  assert.equal((await run(["init", "--hosts", "codex"], root, brain)).code, 0);

  const disabled = await run(["personal", "status"], root, brain);
  assert.equal(disabled.code, 2);
  assert.match(disabled.err.join("\n"), /pack is disabled/);

  const enabled = await run(["pack", "enable", "personal-context"], root, brain);
  assert.equal(enabled.code, 0);
  assert.match(enabled.out.join("\n"), /personal init/);
  await access(path.join(root, ".agents", "skills", "brain-personal-context", "SKILL.md"));
  await assert.rejects(() => access(path.join(brain, "state", "personal-context", "profile.md")));

  assert.equal((await run(["personal", "init"], root, brain)).code, 0);
  const profile = path.join(brain, "state", "personal-context", "profile.md");
  await writeFile(profile, "# IPTV Operator\n\nCreates channel guides for Vietnamese viewers.\n\n## Domain\nStreaming television.\n", "utf8");
  const status = await run(["personal", "status"], root, brain);
  assert.equal(status.code, 0);
  assert.match(status.out.join("\n"), /"initialized": true/);
  const search = await run(["personal", "search", "--query", "channel guide"], root, brain);
  assert.equal(search.code, 0);
  assert.match(search.out.join("\n"), /"id": "profile"/);
  const fetched = await run(["personal", "get", "profile"], root, brain);
  assert.equal(fetched.code, 0);
  assert.match(fetched.out.join("\n"), /Vietnamese viewers/);

  assert.equal((await run(["pack", "disable", "personal-context"], root, brain)).code, 0);
  await assert.rejects(() => access(path.join(root, ".agents", "skills", "brain-personal-context", "SKILL.md")));
  await access(profile);
});

test("Antigravity hook runs from .agents CWD, uses zero-copy skills.json without Codex, and deduplicates rules with Codex", async () => {
  const root = await temporaryProject("brain-kit-ag-cwd-");
  await createSample(root, "node");
  const brain = await installPortable(root);

  assert.equal((await run(["init", "--hosts", "antigravity"], root, brain)).code, 0);
  const standaloneRule = await readFile(path.join(root, ".agents", "rules", "brain-kit.md"), "utf8");
  assert.doesNotMatch(standaloneRule, /trigger:\s*model_decision/);
  const skillsManifest = JSON.parse(await readFile(path.join(root, ".agents", "skills.json"), "utf8")) as {
    entries: Array<{ path: string; include_only: string[] }>;
  };
  assert.equal(skillsManifest.entries[0]?.path, ".brain/library/skills");
  assert.ok(skillsManifest.entries[0]?.include_only.includes("brain-memory"));
  await assert.rejects(() => access(path.join(root, ".agents", "skills", "brain-memory", "SKILL.md")));

  const hookResult = spawnSync(
    process.execPath,
    ["../.brain/bin/brain.mjs", "hook", "SessionStart", "--host", "antigravity"],
    {
      cwd: path.join(root, ".agents"),
      input: JSON.stringify({ conversationId: "ag-test", hookEventName: "SessionStart", cwd: root }),
      encoding: "utf8",
      windowsHide: true,
    },
  );
  assert.equal(hookResult.status, 0, hookResult.stderr);
  const parsed = JSON.parse(hookResult.stdout) as { injectSteps: Array<{ systemMessage?: { systemMessage?: string } }> };
  assert.match(parsed.injectSteps[0]?.systemMessage?.systemMessage ?? "", /Repository profile:/);

  // Adding Codex switches from .agents/skills.json to shared .agents/skills/brain-* and conditional rule
  assert.equal((await run(["init", "--hosts", "codex,antigravity"], root, brain)).code, 0);
  await assert.rejects(() => access(path.join(root, ".agents", "skills.json")));
  await access(path.join(root, ".agents", "skills", "brain-memory", "SKILL.md"));
  assert.match(await readFile(path.join(root, ".agents", "rules", "brain-kit.md"), "utf8"), /trigger:\s*model_decision/);

  // Switching back to Antigravity-only restores .agents/skills.json and uninstall cleans it up
  assert.equal((await run(["init", "--hosts", "antigravity"], root, brain)).code, 0);
  await access(path.join(root, ".agents", "skills.json"));
  assert.equal((await run(["uninstall"], root, brain)).code, 0);
  await assert.rejects(() => access(path.join(root, ".agents", "skills.json")));
});

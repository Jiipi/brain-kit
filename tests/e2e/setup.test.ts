import assert from "node:assert/strict";
import { access, mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import test from "node:test";
import { addMemory, loadMemories } from "../../src/memory.js";
import { initializePersonalContextTemplate } from "../../src/personal-context.js";
import { setupProject, upgradeProject, upgradeWorkspace } from "../../src/setup.js";
import { REPO_ROOT, temporaryProject } from "../helpers.js";

test("one-command setup installs, quick-initializes, and seeds a reusable profile", async () => {
  const sandbox = await temporaryProject("brain-kit-one-command-");
  const project = path.join(sandbox, "project");
  const profile = path.join(sandbox, "profile");
  await mkdir(project, { recursive: true });
  await initializePersonalContextTemplate(profile);
  await writeFile(path.join(profile, "voice.md"), "# Reusable voice\n\nWrite concise Vietnamese.\n", "utf8");

  const output: string[] = [];
  const errors: string[] = [];
  const result = await setupProject({
    sourceBrainDir: path.join(REPO_ROOT, "dist", "portable", ".brain"),
    targetRoot: project,
    hosts: ["codex"],
    profileRoot: profile,
    stdout: (value) => output.push(value),
    stderr: (value) => errors.push(value),
  });
  assert.equal(result.code, 0, errors.join("\n"));
  assert.equal(result.installed, true);
  assert.match(output.join("\n"), /Quick setup enabled personal-context/);
  const config = JSON.parse(await readFile(path.join(project, ".brain", "brain.config.json"), "utf8")) as {
    packs: Record<string, boolean>;
  };
  assert.equal(config.packs["personal-context"], true);
  assert.match(await readFile(path.join(project, ".brain", "state", "personal-context", "voice.md"), "utf8"), /concise Vietnamese/);
  assert.match(await readFile(path.join(project, ".brain", "AGENT_PLAYBOOK.md"), "utf8"), /Agent Operating Playbook/);
  assert.match(await readFile(path.join(project, ".agents", "skills", "brain-personal-context", "SKILL.md"), "utf8"), /Retrieve narrowly/);

  const again = await setupProject({
    sourceBrainDir: path.join(REPO_ROOT, "dist", "portable", ".brain"),
    targetRoot: project,
    hosts: ["codex"],
    profileRoot: profile,
    stdout: () => undefined,
    stderr: (value) => errors.push(value),
  });
  assert.equal(again.code, 0, errors.join("\n"));
  assert.equal(again.installed, false);
});

test("one-command setup refuses an unrecognized or different-version existing payload", async () => {
  const sandbox = await temporaryProject("brain-kit-setup-safety-");
  const sourceBrainDir = path.join(REPO_ROOT, "dist", "portable", ".brain");
  const collision = path.join(sandbox, "collision");
  await mkdir(path.join(collision, ".brain"), { recursive: true });
  await writeFile(path.join(collision, ".brain", "keep.txt"), "user-owned\n", "utf8");
  await assert.rejects(() => setupProject({ sourceBrainDir, targetRoot: collision }), /payload is incomplete/);
  assert.equal(await readFile(path.join(collision, ".brain", "keep.txt"), "utf8"), "user-owned\n");

  const versioned = path.join(sandbox, "versioned");
  await mkdir(versioned, { recursive: true });
  const installed = await setupProject({
    sourceBrainDir,
    targetRoot: versioned,
    hosts: ["codex"],
    personal: false,
    stdout: () => undefined,
    stderr: () => undefined,
  });
  assert.equal(installed.code, 0);
  await writeFile(path.join(versioned, ".brain", "VERSION"), "0.0.0\n", "utf8");
  await assert.rejects(() => setupProject({ sourceBrainDir, targetRoot: versioned }), /Upgrade it deliberately/);
});

test("one-command setup supports --slim to coexist with external harnesses", async () => {
  const sandbox = await temporaryProject("brain-kit-slim-setup-");
  const project = path.join(sandbox, "project");
  await mkdir(project, { recursive: true });
  const result = await setupProject({
    sourceBrainDir: path.join(REPO_ROOT, "dist", "portable", ".brain"),
    targetRoot: project,
    hosts: ["codex", "antigravity"],
    personal: true,
    slim: true,
    stdout: () => undefined,
    stderr: () => undefined,
  });
  assert.equal(result.code, 0);
  const config = JSON.parse(await readFile(path.join(project, ".brain", "brain.config.json"), "utf8")) as {
    coreSkills: string[];
    requireMutationTask: boolean;
  };
  assert.deepEqual(config.coreSkills, ["brain-memory", "brain-simplification"]);
  assert.equal(config.requireMutationTask, false);
  await access(path.join(project, ".agents", "skills", "brain-memory", "SKILL.md"));
  await access(path.join(project, ".agents", "skills", "brain-simplification", "SKILL.md"));
  await access(path.join(project, ".agents", "skills", "brain-personal-context", "SKILL.md"));
  await assert.rejects(() => access(path.join(project, ".agents", "skills", "brain-orchestration", "SKILL.md")));
});

test("upgrade migrates legacy 0.5.0 hooks, preserves state/user rules, handles drift with --force-owned, and supports workspace --all", async () => {
  const sandbox = await temporaryProject("brain-kit-upgrade-");
  const sourceBrainDir = path.join(REPO_ROOT, "dist", "portable", ".brain");
  const expectedVersion = (await readFile(path.join(sourceBrainDir, "VERSION"), "utf8")).trim();

  const projA = path.join(sandbox, "repo-a");
  const projB = path.join(sandbox, "repo-b");
  await mkdir(projA, { recursive: true });
  await mkdir(projB, { recursive: true });
  await writeFile(path.join(projA, "CLAUDE.md"), "# User Intelligence\n\nKeep this header.\n", "utf8");

  const initA = await setupProject({
    sourceBrainDir,
    targetRoot: projA,
    hosts: ["codex", "claude", "antigravity"],
    personal: true,
    stdout: () => undefined,
    stderr: () => undefined,
  });
  assert.equal(initA.code, 0);
  await addMemory(path.join(projA, ".brain"), {
    title: "Keep ADR",
    body: "Preserve shared decision across upgrade",
    scope: "shared",
    tags: ["adr"],
  });
  await writeFile(path.join(projA, ".brain", "state", "personal-context", "voice.md"), "# Voice\n\nVietnamese direct.\n", "utf8");
  await writeFile(path.join(projA, ".brain", "VERSION"), "0.5.0\n", "utf8");
  await writeFile(path.join(projA, ".agents", "hooks.json"), JSON.stringify({
    "custom-hook": { enabled: false },
    "brain-kit": {
      enabled: true,
      PreInvocation: [{ type: "command", command: 'node ".brain/bin/brain.mjs" hook PreInvocation --host antigravity', timeout: 5 }],
      PreToolUse: [{ matcher: "run_command", hooks: [{ type: "command", command: 'node ".brain/bin/brain.mjs" hook PreToolUse --host antigravity', timeout: 5 }] }],
      Stop: [{ type: "command", command: 'node ".brain/bin/brain.mjs" hook Stop --host antigravity', timeout: 10 }],
    },
  }, null, 2), "utf8");

  const upgradedA = await upgradeProject({
    sourceBrainDir,
    targetRoot: projA,
    stdout: () => undefined,
    stderr: () => undefined,
  });
  assert.equal(upgradedA.code, 0);
  assert.equal(upgradedA.previousVersion, "0.5.0");
  assert.equal(upgradedA.version, expectedVersion);
  assert.equal((await readFile(path.join(projA, ".brain", "VERSION"), "utf8")).trim(), expectedVersion);
  await access(path.join(projA, ".brain", "AGENT_PLAYBOOK.md"));
  const agHooks = JSON.parse(await readFile(path.join(projA, ".agents", "hooks.json"), "utf8")) as {
    "custom-hook": { enabled: boolean };
    "brain-kit": { SessionStart?: Array<{ command: string }>; PreInvocation?: unknown };
  };
  assert.deepEqual(agHooks["custom-hook"], { enabled: false });
  assert.equal(agHooks["brain-kit"].PreInvocation, undefined);
  assert.equal(agHooks["brain-kit"].SessionStart?.[0]?.command, 'node "../.brain/bin/brain.mjs" hook SessionStart --host antigravity');
  assert.match(await readFile(path.join(projA, "CLAUDE.md"), "utf8"), /Keep this header\./);
  assert.match(await readFile(path.join(projA, ".brain", "state", "personal-context", "voice.md"), "utf8"), /Vietnamese direct/);
  assert.equal((await loadMemories(path.join(projA, ".brain"))).length, 1);

  // Drift blocks normal upgrade, but --force-owned backs up and refreshes cleanly while keeping user content
  await writeFile(path.join(projA, "CLAUDE.md"), "# User Intelligence\n\nKeep this header.\n", "utf8");
  await assert.rejects(() => upgradeProject({ sourceBrainDir, targetRoot: projA }), /--force-owned/);
  const forcedA = await upgradeProject({ sourceBrainDir, targetRoot: projA, forceOwned: true });
  assert.equal(forcedA.code, 0);
  const claudeAfterForce = await readFile(path.join(projA, "CLAUDE.md"), "utf8");
  assert.match(claudeAfterForce, /Keep this header\./);
  assert.match(claudeAfterForce, /brain-kit:v1:start/);

  // Workspace --all upgrades multiple child projects
  const initB = await setupProject({
    sourceBrainDir,
    targetRoot: projB,
    hosts: ["antigravity"],
    personal: false,
    stdout: () => undefined,
    stderr: () => undefined,
  });
  assert.equal(initB.code, 0);
  await writeFile(path.join(projB, ".brain", "VERSION"), "0.6.0\n", "utf8");
  const ws = await upgradeWorkspace({ sourceBrainDir, workspaceRoot: sandbox });
  assert.equal(ws.code, 0);
  assert.equal(ws.failed.length, 0);
  assert.equal(ws.upgraded.length, 2);
  assert.equal((await readFile(path.join(projB, ".brain", "VERSION"), "utf8")).trim(), expectedVersion);
});

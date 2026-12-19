import assert from "node:assert/strict";
import { readFile, symlink, writeFile } from "node:fs/promises";
import path from "node:path";
import test from "node:test";
import { ALWAYS_ON, DEFAULT_CONFIG, END_MARKER, START_MARKER } from "../../src/constants.js";
import { mergeConfig, parseHosts } from "../../src/config.js";
import { safeResolve } from "../../src/fs-safe.js";
import { extractManagedBlock, removeManagedBlock, upsertManagedBlock, writeManagedBlock } from "../../src/managed.js";
import { temporaryProject } from "../helpers.js";

test("config merge preserves defaults and applies nested overrides", () => {
  const config = mergeConfig({
    packs: { ...DEFAULT_CONFIG.packs, security: true },
    memory: { mode: "local", searchLimit: 3 },
    personalContext: { ...DEFAULT_CONFIG.personalContext, searchLimit: 2 },
  });
  assert.equal(config.version, 1);
  assert.equal(config.requireMutationTask, false);
  assert.equal(config.packs.security, true);
  assert.equal(config.packs.release, false);
  assert.equal(config.memory.mode, "local");
  assert.equal(config.personalContext.searchLimit, 2);
  assert.equal(config.personalContext.catalogMaxChars, 900);
  assert.deepEqual(config.hosts, ["codex", "claude", "antigravity"]);
  assert.equal(mergeConfig({ requireMutationTask: true }).requireMutationTask, true);
});

test("host parsing accepts Antigravity and rejects unknown hosts", () => {
  assert.deepEqual(parseHosts("antigravity,codex,antigravity"), ["antigravity", "codex"]);
  assert.throws(() => parseHosts("codex,unknown"), /Invalid --hosts/);
});

test("config merge rejects unknown fields", () => {
  assert.throws(() => mergeConfig({ unexpected: true } as never), /Unknown config field/);
  assert.throws(() => mergeConfig({ memory: { mode: "local", searchLimit: 3, extra: true } } as never), /Unknown memory field/);
  assert.throws(() => mergeConfig({ personalContext: { ...DEFAULT_CONFIG.personalContext, extra: true } } as never), /Unknown personalContext field/);
});

test("marker update preserves user content and removal removes only owned block", () => {
  const original = "# User rules\n\nKeep me.\n";
  const installed = upsertManagedBlock(original, ALWAYS_ON);
  assert.match(installed, /Keep me/);
  assert.equal(extractManagedBlock(installed), ALWAYS_ON);
  const updated = upsertManagedBlock(installed, `${START_MARKER}\nreplacement\n${END_MARKER}`);
  assert.match(updated, /replacement/);
  assert.doesNotMatch(updated, /Ground → Contract/);
  assert.equal(removeManagedBlock(updated), original);
});

test("managed writer preserves UTF-8 BOM and CRLF and creates a backup", async () => {
  const root = await temporaryProject();
  const brain = path.join(root, ".brain");
  await writeFile(path.join(root, "AGENTS.md"), Buffer.from("\ufeff# Rules\r\n\r\nUser content\r\n"));
  const backups: Record<string, string> = {};
  await writeManagedBlock(root, brain, "AGENTS.md", ALWAYS_ON, backups);
  const output = await readFile(path.join(root, "AGENTS.md"));
  assert.deepEqual([...output.subarray(0, 3)], [0xef, 0xbb, 0xbf]);
  assert.match(output.toString("utf8"), /\r\n/);
  assert.ok(backups["AGENTS.md"]);
});

test("safeResolve blocks traversal and an out-of-root symlink", async (t) => {
  const root = await temporaryProject();
  await assert.rejects(() => safeResolve(root, "../escape.txt"), /leaves project root/);
  const outside = await temporaryProject("brain-kit-outside-");
  const link = path.join(root, "linked");
  try {
    await symlink(outside, link, process.platform === "win32" ? "junction" : "dir");
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "EPERM") return t.skip("Symlinks require elevated Windows permission");
    throw error;
  }
  await assert.rejects(() => safeResolve(root, "linked/file.txt"), /symlink outside project/);
});

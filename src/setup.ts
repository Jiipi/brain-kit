import { copyFile, cp, mkdir, readdir, readFile, rm, stat } from "node:fs/promises";
import path from "node:path";
import { main } from "./cli.js";
import { loadConfig, saveConfig } from "./config.js";
import { ALL_HOSTS, EXIT, SLIM_CORE_SKILLS } from "./constants.js";
import { BrainError } from "./errors.js";
import { exists, hashFile, readJson, readTextDocument, safeResolve, sha256, writeJson } from "./fs-safe.js";
import { HOST_HOOK_FILE, removeHostHooks } from "./hook-config.js";
import { backupOnce, extractManagedBlock } from "./managed.js";
import { initializePersonalContextTemplate } from "./personal-context.js";
import { loadManifest, syncProject } from "./sync.js";
import type { Host, InstallManifest } from "./types.js";

export interface ProjectSetupOptions {
  sourceBrainDir: string;
  targetRoot: string;
  hosts?: Host[];
  personal?: boolean;
  slim?: boolean;
  profileRoot?: string;
  stdout?: (value: string) => void;
  stderr?: (value: string) => void;
}

export interface ProjectSetupResult {
  code: number;
  installed: boolean;
  targetRoot: string;
  brainDir: string;
  profileRoot?: string;
}

export interface UpgradeProjectOptions {
  sourceBrainDir: string;
  targetRoot: string;
  hosts?: Host[];
  slim?: boolean;
  forceOwned?: boolean;
  stdout?: (value: string) => void;
  stderr?: (value: string) => void;
}

export interface UpgradeProjectResult {
  code: number;
  previousVersion: string;
  version: string;
  targetRoot: string;
  brainDir: string;
  outputs: number;
}

export interface UpgradeWorkspaceOptions {
  sourceBrainDir: string;
  workspaceRoot: string;
  hosts?: Host[];
  slim?: boolean;
  forceOwned?: boolean;
  stdout?: (value: string) => void;
  stderr?: (value: string) => void;
}

export interface UpgradeWorkspaceResult {
  code: number;
  upgraded: UpgradeProjectResult[];
  failed: Array<{ project: string; error: string }>;
}

const RUNTIME_FILES = [
  "VERSION",
  "package.json",
  "brain.config.example.json",
  "README.md",
  "AGENT_PLAYBOOK.md",
  "LICENSE",
  "THIRD_PARTY_NOTICES.md",
  ".gitignore",
] as const;

async function versionAt(brainDir: string): Promise<string | undefined> {
  if (!(await exists(path.join(brainDir, "VERSION")))) return undefined;
  return (await readFile(path.join(brainDir, "VERSION"), "utf8")).trim() || undefined;
}

async function assertPortable(brainDir: string): Promise<string> {
  const version = await versionAt(brainDir);
  if (!version
    || !(await exists(path.join(brainDir, "bin", "brain.mjs")))
    || !(await exists(path.join(brainDir, "library", "skills", "brain-orchestration", "SKILL.md")))) {
    throw new BrainError(`Portable Brain Kit payload is incomplete: ${brainDir}`, EXIT.OPERATIONAL);
  }
  return version;
}

export async function setupProject(options: ProjectSetupOptions): Promise<ProjectSetupResult> {
  const sourceBrainDir = path.resolve(options.sourceBrainDir);
  const targetRoot = path.resolve(options.targetRoot);
  const targetInfo = await stat(targetRoot).catch(() => undefined);
  if (!targetInfo?.isDirectory()) throw new BrainError(`Project directory does not exist: ${targetRoot}`, EXIT.INVALID);

  const hosts = options.hosts ?? [...ALL_HOSTS];
  if (hosts.length === 0 || hosts.some((host) => !ALL_HOSTS.includes(host))) {
    throw new BrainError("Setup hosts must contain codex, claude, and/or antigravity", EXIT.INVALID);
  }
  const sourceVersion = await assertPortable(sourceBrainDir);
  const brainDir = path.join(targetRoot, ".brain");
  let installed = false;
  if (path.resolve(brainDir) !== sourceBrainDir && !(await exists(brainDir))) {
    await cp(sourceBrainDir, brainDir, { recursive: true, errorOnExist: true, force: false });
    installed = true;
  } else {
    const targetVersion = await assertPortable(brainDir);
    if (targetVersion !== sourceVersion) {
      throw new BrainError(
        `Project has Brain Kit ${targetVersion}, but the launcher is ${sourceVersion}. Upgrade it deliberately with \`brain-kit upgrade <project>\` before quick setup.`,
        EXIT.POLICY,
      );
    }
  }

  const personal = options.personal ?? true;
  const profileRoot = personal && options.profileRoot ? path.resolve(options.profileRoot) : undefined;
  if (profileRoot) await initializePersonalContextTemplate(profileRoot);
  const args = ["init", "--hosts", hosts.join(",")];
  if (options.slim) args.push("--slim");
  if (personal) {
    args.push("--quick");
    if (profileRoot) args.push("--personal-from", profileRoot);
  }
  const code = await main(args, {
    brainDir,
    cwd: targetRoot,
    ...(options.stdout ? { stdout: options.stdout } : {}),
    ...(options.stderr ? { stderr: options.stderr } : {}),
  });
  return {
    code,
    installed,
    targetRoot,
    brainDir,
    ...(profileRoot ? { profileRoot } : {}),
  };
}

async function detectUpgradeDrift(projectRoot: string, manifest: InstallManifest): Promise<string[]> {
  const drift: string[] = [];
  for (const output of manifest.outputs) {
    const target = await safeResolve(projectRoot, output.path);
    if (!(await exists(target))) drift.push(`${output.path}: missing`);
    else if ((await hashFile(target)) !== output.hash) drift.push(`${output.path}: modified`);
  }
  for (const block of manifest.blocks) {
    const target = await safeResolve(projectRoot, block.path);
    if (!(await exists(target))) {
      drift.push(`${block.path}: managed block missing`);
      continue;
    }
    const document = await readTextDocument(target);
    try {
      const current = extractManagedBlock(document.text);
      if (!current || sha256(current.replace(/\r\n/g, "\n")) !== block.hash) drift.push(`${block.path}: managed block modified`);
    } catch {
      drift.push(`${block.path}: malformed marker`);
    }
  }
  for (const hook of manifest.hooks) {
    const target = await safeResolve(projectRoot, hook.path);
    if (await exists(target)) await readJson<Record<string, unknown>>(target);
  }
  return drift;
}

async function reconcileDriftedManifest(projectRoot: string, brainDir: string, manifest: InstallManifest): Promise<void> {
  const reconciledOutputs = [];
  for (const output of manifest.outputs) {
    const target = await safeResolve(projectRoot, output.path);
    if (!(await exists(target))) continue;
    const currentHash = await hashFile(target);
    if (currentHash !== output.hash) {
      await backupOnce(projectRoot, brainDir, output.path, manifest.backups);
      reconciledOutputs.push({ ...output, hash: currentHash });
    } else reconciledOutputs.push(output);
  }
  manifest.outputs = reconciledOutputs;

  const reconciledBlocks = [];
  for (const block of manifest.blocks) {
    const target = await safeResolve(projectRoot, block.path);
    if (!(await exists(target))) continue;
    const document = await readTextDocument(target);
    const current = extractManagedBlock(document.text);
    if (!current) {
      await backupOnce(projectRoot, brainDir, block.path, manifest.backups);
      continue;
    }
    const currentHash = sha256(current.replace(/\r\n/g, "\n"));
    if (currentHash !== block.hash) {
      await backupOnce(projectRoot, brainDir, block.path, manifest.backups);
      reconciledBlocks.push({ ...block, hash: currentHash });
    } else reconciledBlocks.push(block);
  }
  manifest.blocks = reconciledBlocks;
}

async function copyRuntimePayload(sourceBrainDir: string, brainDir: string): Promise<void> {
  if (path.resolve(sourceBrainDir) === path.resolve(brainDir)) return;
  for (const dir of ["bin", "lib", "schemas"]) {
    const src = path.join(sourceBrainDir, dir);
    if (!(await exists(src))) continue;
    const dst = path.join(brainDir, dir);
    await rm(dst, { recursive: true, force: true });
    await cp(src, dst, { recursive: true });
  }
  const sourceSkillsRoot = path.join(sourceBrainDir, "library", "skills");
  const targetSkillsRoot = path.join(brainDir, "library", "skills");
  await mkdir(targetSkillsRoot, { recursive: true });
  const entries = await readdir(sourceSkillsRoot, { withFileTypes: true });
  for (const entry of entries) {
    if (!entry.isDirectory()) continue;
    const dst = path.join(targetSkillsRoot, entry.name);
    await rm(dst, { recursive: true, force: true });
    await cp(path.join(sourceSkillsRoot, entry.name), dst, { recursive: true });
  }
  for (const file of RUNTIME_FILES) {
    const src = path.join(sourceBrainDir, file);
    if (await exists(src)) await copyFile(src, path.join(brainDir, file));
  }
}

export async function upgradeProject(options: UpgradeProjectOptions): Promise<UpgradeProjectResult> {
  const sourceBrainDir = path.resolve(options.sourceBrainDir);
  const targetRoot = path.resolve(options.targetRoot);
  const targetInfo = await stat(targetRoot).catch(() => undefined);
  if (!targetInfo?.isDirectory()) throw new BrainError(`Project directory does not exist: ${targetRoot}`, EXIT.INVALID);

  const sourceVersion = await assertPortable(sourceBrainDir);
  const brainDir = path.join(targetRoot, ".brain");
  const hasConfig = await exists(path.join(brainDir, "brain.config.json"));
  const previousVersion = await versionAt(brainDir);
  if (!hasConfig && !previousVersion) {
    throw new BrainError(`Target project does not have an initialized Brain Kit payload to upgrade: ${targetRoot}`, EXIT.INVALID);
  }

  const config = await loadConfig(brainDir);
  if (options.hosts) {
    if (options.hosts.length === 0 || options.hosts.some((host) => !ALL_HOSTS.includes(host))) {
      throw new BrainError("Upgrade hosts must contain codex, claude, and/or antigravity", EXIT.INVALID);
    }
    config.hosts = [...new Set(options.hosts)];
  }
  if (options.slim) config.coreSkills = [...SLIM_CORE_SKILLS];

  const manifest = await loadManifest(brainDir);
  const drift = await detectUpgradeDrift(targetRoot, manifest);
  if (drift.length > 0 && !options.forceOwned) {
    throw new BrainError(
      `Refusing upgrade because owned files drifted (pass --force-owned to overwrite owned outputs while preserving user content):\n${drift.join("\n")}`,
      EXIT.POLICY,
    );
  }
  if (drift.length > 0 && options.forceOwned) {
    await reconcileDriftedManifest(targetRoot, brainDir, manifest);
  }

  await copyRuntimePayload(sourceBrainDir, brainDir);

  for (const host of ALL_HOSTS) {
    const relativePath = HOST_HOOK_FILE[host];
    const target = await safeResolve(targetRoot, relativePath);
    if (!(await exists(target))) continue;
    const document = await readJson<Record<string, unknown>>(target);
    await backupOnce(targetRoot, brainDir, relativePath, manifest.backups);
    const cleaned = removeHostHooks(document, host);
    if (Object.keys(cleaned).length === 0 && !manifest.backups[relativePath]) {
      await rm(target, { force: true });
    } else await writeJson(target, cleaned);
  }
  manifest.hooks = [];
  await writeJson(path.join(brainDir, "install-manifest.json"), manifest);
  await saveConfig(brainDir, config);

  const synced = await syncProject(targetRoot, brainDir, config);
  if (synced.drift.length > 0) {
    throw new BrainError(`Upgrade sync blocked by drift:\n${synced.drift.join("\n")}`, EXIT.POLICY);
  }
  const fromVersion = previousVersion ?? "unknown";
  options.stdout?.(
    `Upgraded Brain Kit at ${targetRoot} (${fromVersion} -> ${sourceVersion}; ${synced.outputs} generated files).`,
  );
  return {
    code: EXIT.OK,
    previousVersion: fromVersion,
    version: sourceVersion,
    targetRoot,
    brainDir,
    outputs: synced.outputs,
  };
}

export async function upgradeWorkspace(options: UpgradeWorkspaceOptions): Promise<UpgradeWorkspaceResult> {
  const workspaceRoot = path.resolve(options.workspaceRoot);
  const info = await stat(workspaceRoot).catch(() => undefined);
  if (!info?.isDirectory()) throw new BrainError(`Workspace directory does not exist: ${workspaceRoot}`, EXIT.INVALID);

  const entries = (await readdir(workspaceRoot, { withFileTypes: true }))
    .filter((entry) => entry.isDirectory())
    .sort((a, b) => a.name.localeCompare(b.name));
  const upgraded: UpgradeProjectResult[] = [];
  const failed: Array<{ project: string; error: string }> = [];
  for (const entry of entries) {
    const projectRoot = path.join(workspaceRoot, entry.name);
    const hasBrain = await exists(path.join(projectRoot, ".brain", "brain.config.json"))
      || await exists(path.join(projectRoot, ".brain", "VERSION"));
    if (!hasBrain) continue;
    try {
      const result = await upgradeProject({
        sourceBrainDir: options.sourceBrainDir,
        targetRoot: projectRoot,
        ...(options.hosts ? { hosts: options.hosts } : {}),
        ...(options.slim !== undefined ? { slim: options.slim } : {}),
        ...(options.forceOwned !== undefined ? { forceOwned: options.forceOwned } : {}),
        ...(options.stdout ? { stdout: options.stdout } : {}),
        ...(options.stderr ? { stderr: options.stderr } : {}),
      });
      upgraded.push(result);
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      failed.push({ project: projectRoot, error: message });
      options.stderr?.(`SKIP ${projectRoot}: ${message}`);
    }
  }
  return {
    code: failed.length > 0 ? EXIT.POLICY : EXIT.OK,
    upgraded,
    failed,
  };
}

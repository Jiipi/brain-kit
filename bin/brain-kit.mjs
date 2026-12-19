#!/usr/bin/env node
import { spawnSync } from "node:child_process";
import { readFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const packageRoot = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const portableBrain = path.join(packageRoot, "dist", "portable", ".brain");
const packageJson = JSON.parse(await readFile(path.join(packageRoot, "package.json"), "utf8"));

const HELP = `Brain Kit launcher

Usage:
  brain-kit setup [project] [--hosts codex,claude,antigravity] [--slim]
  brain-kit upgrade [project] [--all] [--force-owned] [--hosts codex,claude,antigravity] [--slim]
  brain-kit profile [path]

Defaults:
  - project: current directory
  - hosts: codex, claude, antigravity
  - personal-context: enabled and seeded from the reusable user profile

Options:
  --profile <dir>   Use a different reusable personal profile
  --no-profile      Create project-local blank personal files
  --no-personal     Do not enable personal-context
  --slim            Install only slim core skills (brain-memory, brain-simplification)
  --all             Upgrade all direct child projects under the given workspace directory
  --force-owned     During upgrade, back up and overwrite drifted owned outputs while preserving user content
  --help            Show this help
`;

async function portableVersion() {
  try {
    return (await readFile(path.join(portableBrain, "VERSION"), "utf8")).trim();
  } catch {
    return undefined;
  }
}

async function ensurePortable() {
  if (await portableVersion() === packageJson.version) return;
  const npm = process.platform === "win32" ? "npm.cmd" : "npm";
  const build = spawnSync(npm, ["run", "build"], { cwd: packageRoot, stdio: "inherit" });
  if (build.error || build.status !== 0 || await portableVersion() !== packageJson.version) {
    throw new Error("Portable build is missing or stale. Run `npm install`, then retry.");
  }
}

function parse(values) {
  const positionals = [];
  const options = new Map();
  const flags = new Set();
  for (let index = 0; index < values.length; index += 1) {
    const value = values[index];
    if (!value.startsWith("--")) {
      positionals.push(value);
      continue;
    }
    const equals = value.indexOf("=");
    if (equals >= 0) {
      options.set(value.slice(2, equals), value.slice(equals + 1));
      continue;
    }
    const name = value.slice(2);
    const next = values[index + 1];
    if (["hosts", "profile"].includes(name) && next && !next.startsWith("--")) {
      options.set(name, next);
      index += 1;
    } else flags.add(name);
  }
  return { positionals, options, flags };
}

function defaultProfileRoot() {
  const base = process.env.BRAIN_KIT_HOME?.trim()
    ? path.resolve(process.env.BRAIN_KIT_HOME)
    : path.join(os.homedir(), ".brain-kit");
  return path.join(base, "personal-context");
}

try {
  const parsed = parse(process.argv.slice(2));
  const unknownFlags = [...parsed.flags].filter((flag) => !["help", "no-profile", "no-personal", "slim", "all", "force-owned"].includes(flag));
  const unknownOptions = [...parsed.options.keys()].filter((option) => !["hosts", "profile"].includes(option));
  if (unknownFlags.length || unknownOptions.length) {
    throw new Error(`Unknown option(s): ${[...unknownFlags, ...unknownOptions].map((value) => `--${value}`).join(", ")}`);
  }
  if (parsed.flags.has("help") || parsed.positionals[0] === "help") {
    process.stdout.write(HELP);
    process.exitCode = 0;
  } else {
    await ensurePortable();
    const setupModule = await import(pathToFileURL(path.join(portableBrain, "lib", "setup.js")).href);
    const personalModule = await import(pathToFileURL(path.join(portableBrain, "lib", "personal-context.js")).href);
    const requested = parsed.positionals[0];
    const command = requested === "profile" || requested === "setup" || requested === "upgrade" ? requested : "setup";
    const offset = requested === command ? 1 : 0;
    if (parsed.positionals.length > offset + 1) throw new Error("Provide at most one project or profile path.");

    if (command === "profile") {
      const profileRoot = path.resolve(parsed.options.get("profile") ?? parsed.positionals[offset] ?? defaultProfileRoot());
      const profile = await personalModule.initializePersonalContextTemplate(profileRoot);
      process.stdout.write(`${JSON.stringify(profile, null, 2)}\nEdit this reusable profile once; future project setup commands seed from it.\n`);
    } else if (command === "upgrade") {
      const targetRoot = path.resolve(parsed.positionals[offset] ?? process.cwd());
      const hostsOption = parsed.options.get("hosts");
      const hosts = hostsOption
        ? hostsOption.split(",").map((host) => host.trim()).filter(Boolean)
        : undefined;
      const common = {
        sourceBrainDir: portableBrain,
        ...(hosts ? { hosts } : {}),
        ...(parsed.flags.has("slim") ? { slim: true } : {}),
        ...(parsed.flags.has("force-owned") ? { forceOwned: true } : {}),
        stdout: (value) => process.stdout.write(`${value}\n`),
        stderr: (value) => process.stderr.write(`${value}\n`),
      };
      if (parsed.flags.has("all")) {
        const result = await setupModule.upgradeWorkspace({ ...common, workspaceRoot: targetRoot });
        process.stdout.write(`Workspace upgrade complete: ${result.upgraded.length} upgraded, ${result.failed.length} failed.\n`);
        process.exitCode = result.code;
      } else {
        const result = await setupModule.upgradeProject({ ...common, targetRoot });
        process.exitCode = result.code;
      }
    } else {
      const targetRoot = path.resolve(parsed.positionals[offset] ?? process.cwd());
      const hosts = (parsed.options.get("hosts") ?? "codex,claude,antigravity")
        .split(",")
        .map((host) => host.trim())
        .filter(Boolean);
      const personal = !parsed.flags.has("no-personal");
      const useProfile = personal && !parsed.flags.has("no-profile");
      const result = await setupModule.setupProject({
        sourceBrainDir: portableBrain,
        targetRoot,
        hosts,
        personal,
        slim: parsed.flags.has("slim"),
        ...(useProfile ? { profileRoot: path.resolve(parsed.options.get("profile") ?? defaultProfileRoot()) } : {}),
        stdout: (value) => process.stdout.write(`${value}\n`),
        stderr: (value) => process.stderr.write(`${value}\n`),
      });
      if (result.code === 0) {
        process.stdout.write(`Brain Kit is ready at ${result.targetRoot}.${result.profileRoot ? `\nReusable profile: ${result.profileRoot}` : ""}\n`);
      }
      process.exitCode = result.code;
    }
  }
} catch (error) {
  process.stderr.write(`ERROR: ${error instanceof Error ? error.message : String(error)}\n`);
  process.exitCode = typeof error?.exitCode === "number" ? error.exitCode : 1;
}

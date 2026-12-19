import path from "node:path";
import { ALL_HOSTS, CORE_SKILLS, DEFAULT_CONFIG, PACK_NAMES } from "./constants.js";
import { BrainError } from "./errors.js";
import { readJsonIfExists, writeJson } from "./fs-safe.js";
import type { BrainConfig, Host, PackName } from "./types.js";
import { EXIT } from "./constants.js";

export function mergeConfig(input: Partial<BrainConfig> | undefined): BrainConfig {
  const packs = { ...DEFAULT_CONFIG.packs, ...(input?.packs ?? {}) };
  const config: BrainConfig = {
    ...DEFAULT_CONFIG,
    ...input,
    version: 1,
    hosts: [...(input?.hosts ?? DEFAULT_CONFIG.hosts)],
    requireMutationTask: input?.requireMutationTask ?? DEFAULT_CONFIG.requireMutationTask,
    coreSkills: [...(input?.coreSkills ?? CORE_SKILLS)],
    packs,
    memory: { ...DEFAULT_CONFIG.memory, ...(input?.memory ?? {}) },
    personalContext: { ...DEFAULT_CONFIG.personalContext, ...(input?.personalContext ?? {}) },
    context: { ...DEFAULT_CONFIG.context, ...(input?.context ?? {}) },
    stopGate: { ...DEFAULT_CONFIG.stopGate, ...(input?.stopGate ?? {}) },
  };
  validateConfig(config, input);
  return config;
}

export function validateConfig(config: BrainConfig, raw: unknown = config): void {
  const exactKeys = (value: object, allowed: readonly string[], label: string): void => {
    const unknown = Object.keys(value).filter((key) => !allowed.includes(key));
    if (unknown.length > 0) throw new BrainError(`Unknown ${label} field(s): ${unknown.join(", ")}`, EXIT.INVALID);
  };
  if (raw && typeof raw === "object" && !Array.isArray(raw)) {
    const rawConfig = raw as Record<string, unknown>;
    exactKeys(rawConfig, ["version", "hosts", "guardedMode", "requireMutationTask", "coreSkills", "packs", "memory", "personalContext", "context", "stopGate"], "config");
    for (const [key, allowed, label] of [
      ["packs", [...PACK_NAMES], "pack"],
      ["memory", ["mode", "searchLimit"], "memory"],
      ["personalContext", ["catalogMaxChars", "searchLimit", "excerptMaxChars"], "personalContext"],
      ["context", ["alwaysOnMaxBytes", "sessionMaxChars"], "context"],
      ["stopGate", ["enabled", "maxContinuations"], "stopGate"],
    ] as const) {
      const value = rawConfig[key];
      if (value && typeof value === "object" && !Array.isArray(value)) exactKeys(value, allowed, label);
    }
  }
  if (config.version !== 1) throw new BrainError("Unsupported config version / Phiên bản config không hỗ trợ", EXIT.INVALID);
  if (typeof config.guardedMode !== "boolean") throw new BrainError("guardedMode must be boolean", EXIT.INVALID);
  if (typeof config.requireMutationTask !== "boolean") throw new BrainError("requireMutationTask must be boolean", EXIT.INVALID);
  if (config.hosts.length === 0 || config.hosts.some((host) => !ALL_HOSTS.includes(host))) {
    throw new BrainError("hosts must contain codex, claude, and/or antigravity", EXIT.INVALID);
  }
  if (new Set(config.hosts).size !== config.hosts.length) throw new BrainError("Duplicate host", EXIT.INVALID);
  if (config.coreSkills.some((skill) => !CORE_SKILLS.includes(skill as (typeof CORE_SKILLS)[number]))) {
    throw new BrainError("Unknown core skill", EXIT.INVALID);
  }
  if (new Set(config.coreSkills).size !== config.coreSkills.length) throw new BrainError("Duplicate core skill", EXIT.INVALID);
  if (!(["hybrid", "local", "shared"] as const).includes(config.memory.mode)) throw new BrainError("Invalid memory mode", EXIT.INVALID);
  if (!Number.isInteger(config.memory.searchLimit) || config.memory.searchLimit < 1 || config.memory.searchLimit > 20) {
    throw new BrainError("memory.searchLimit must be between 1 and 20", EXIT.INVALID);
  }
  if (!Number.isInteger(config.personalContext.catalogMaxChars)
    || config.personalContext.catalogMaxChars < 200
    || config.personalContext.catalogMaxChars > 1500) {
    throw new BrainError("personalContext.catalogMaxChars must be between 200 and 1500", EXIT.INVALID);
  }
  if (!Number.isInteger(config.personalContext.searchLimit)
    || config.personalContext.searchLimit < 1
    || config.personalContext.searchLimit > 5) {
    throw new BrainError("personalContext.searchLimit must be between 1 and 5", EXIT.INVALID);
  }
  if (!Number.isInteger(config.personalContext.excerptMaxChars)
    || config.personalContext.excerptMaxChars < 200
    || config.personalContext.excerptMaxChars > 1200) {
    throw new BrainError("personalContext.excerptMaxChars must be between 200 and 1200", EXIT.INVALID);
  }
  if (config.context.alwaysOnMaxBytes < 512 || config.context.alwaysOnMaxBytes > 2048) {
    throw new BrainError("alwaysOnMaxBytes must be between 512 and 2048", EXIT.INVALID);
  }
  if (config.context.sessionMaxChars < 1000 || config.context.sessionMaxChars > 6000) {
    throw new BrainError("sessionMaxChars must be between 1000 and 6000", EXIT.INVALID);
  }
  if (config.stopGate.maxContinuations < 0 || config.stopGate.maxContinuations > 2) {
    throw new BrainError("Stop gate may continue at most twice", EXIT.INVALID);
  }
  if (PACK_NAMES.some((pack) => typeof config.packs[pack] !== "boolean")) {
    throw new BrainError("Every pack must be enabled or disabled", EXIT.INVALID);
  }
}

export async function loadConfig(brainDir: string): Promise<BrainConfig> {
  const file = path.join(brainDir, "brain.config.json");
  return mergeConfig(await readJsonIfExists<Partial<BrainConfig>>(file));
}

export async function saveConfig(brainDir: string, config: BrainConfig): Promise<void> {
  validateConfig(config);
  await writeJson(path.join(brainDir, "brain.config.json"), config);
}

export function parseHosts(value: string): Host[] {
  const hosts = value.split(",").map((item) => item.trim()).filter(Boolean) as Host[];
  if (hosts.length === 0 || hosts.some((host) => !ALL_HOSTS.includes(host))) {
    throw new BrainError("Invalid --hosts. Use codex, claude, antigravity, or a comma-separated combination", EXIT.INVALID);
  }
  return [...new Set(hosts)];
}

export function assertPack(value: string): PackName {
  if (!PACK_NAMES.includes(value as PackName)) {
    throw new BrainError(`Unknown pack: ${value}`, EXIT.INVALID);
  }
  return value as PackName;
}

import path from "node:path";
import { rm } from "node:fs/promises";
import { EXIT } from "./constants.js";
import { BrainError } from "./errors.js";
import { exists, readJson, safeResolve, sha256, writeJson } from "./fs-safe.js";
import { backupOnce } from "./managed.js";
import type { Host } from "./types.js";

interface HookHandler {
  type?: "command";
  command: string;
  args?: string[];
  commandWindows?: string;
  timeout?: number;
  statusMessage?: string;
  additionalContextLimit?: number;
}

interface HookGroup {
  matcher?: string;
  hooks: HookHandler[];
}

type HookMap = Record<string, HookGroup[]>;
type JsonObject = Record<string, unknown>;
type StandardHost = Exclude<Host, "antigravity">;

export const ANTIGRAVITY_HOOK_NAMESPACE = "brain-kit";
export const HOST_HOOK_FILE: Record<Host, string> = {
  codex: ".codex/hooks.json",
  claude: ".claude/settings.json",
  antigravity: ".agents/hooks.json",
};

const STANDARD_EVENTS = ["SessionStart", "PostCompact", "PreToolUse", "Stop"] as const;
export const ANTIGRAVITY_TOOL_MATCHER = "run_command|write_file|edit_file|write_to_file|replace_file_content|multi_replace_file_content";

function commandFor(event: string, host: StandardHost): string {
  return `node ".brain/bin/brain.mjs" hook ${event} --host ${host}`;
}

function standardBrainGroup(event: string, host: StandardHost, _brainDir: string): HookGroup {
  const handler: HookHandler = host === "claude"
    ? {
        type: "command",
        command: "node",
        args: ["${CLAUDE_PROJECT_DIR}/.brain/bin/brain.mjs", "hook", event, "--host", host],
        timeout: event === "Stop" ? 10 : 5,
        statusMessage: event === "SessionStart" || event === "PostCompact" ? "Loading Brain Kit context" : "Applying Brain Kit guardrail",
      }
    : {
        type: "command",
        command: commandFor(event, host),
        commandWindows: commandFor(event, host),
        timeout: event === "Stop" ? 10 : 5,
        statusMessage: event === "SessionStart" || event === "PostCompact" ? "Loading Brain Kit context" : "Applying Brain Kit guardrail",
      };
  if (host === "codex" && (event === "SessionStart" || event === "PostCompact")) handler.additionalContextLimit = 1500;
  const group: HookGroup = { hooks: [handler] };
  if (event === "SessionStart") group.matcher = host === "claude" ? "startup|resume|clear|compact|fork" : "startup|resume|clear|compact";
  if (event === "PostCompact") group.matcher = "manual|auto";
  if (event === "PreToolUse") group.matcher = ".*";
  return group;
}

function antigravityCommand(event: string): string {
  return `node "../.brain/bin/brain.mjs" hook ${event} --host antigravity`;
}

function antigravityHandler(event: string): HookHandler {
  return {
    type: "command",
    command: antigravityCommand(event),
    timeout: event === "Stop" ? 10 : 5,
  };
}

function antigravityDefinition(): JsonObject {
  return {
    enabled: true,
    SessionStart: [antigravityHandler("SessionStart")],
    PreToolUse: [{ matcher: ANTIGRAVITY_TOOL_MATCHER, hooks: [antigravityHandler("PreToolUse")] }],
    Stop: [antigravityHandler("Stop")],
  };
}

function isStandardBrainGroup(group: HookGroup, event: string, host: StandardHost): boolean {
  const suffix = `brain.mjs\" hook ${event} --host ${host}`;
  return Array.isArray(group.hooks) && group.hooks.some((hook) =>
    hook.command?.includes(suffix)
      || Boolean(hook.commandWindows?.includes(suffix))
      || (hook.command === "node"
        && hook.args?.[0]?.replace(/\\/g, "/").endsWith("/.brain/bin/brain.mjs")
        && hook.args?.slice(1).join(" ") === `hook ${event} --host ${host}`),
  );
}

function isAntigravityHandler(value: unknown, event: string): boolean {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  const command = (value as Record<string, unknown>).command;
  return typeof command === "string"
    && command.replace(/\\/g, "/").includes(`.brain/bin/brain.mjs\" hook ${event} --host antigravity`);
}

function isAntigravityDefinition(value: unknown): boolean {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  const definition = value as Record<string, unknown>;
  const sessionStart = Array.isArray(definition.SessionStart) ? definition.SessionStart : [];
  const stop = Array.isArray(definition.Stop) ? definition.Stop : [];
  const preToolUse = Array.isArray(definition.PreToolUse) ? definition.PreToolUse : [];
  return definition.enabled === true
    && sessionStart.length === 1
    && isAntigravityHandler(sessionStart[0], "SessionStart")
    && stop.length === 1
    && isAntigravityHandler(stop[0], "Stop")
    && preToolUse.length === 1
    && typeof preToolUse[0] === "object"
    && preToolUse[0] !== null
    && (preToolUse[0] as Record<string, unknown>).matcher === ANTIGRAVITY_TOOL_MATCHER
    && Array.isArray((preToolUse[0] as Record<string, unknown>).hooks)
    && ((preToolUse[0] as Record<string, unknown>).hooks as unknown[]).length === 1
    && isAntigravityHandler(((preToolUse[0] as Record<string, unknown>).hooks as unknown[])[0], "PreToolUse");
}

function asHookMap(value: unknown): HookMap {
  if (value === undefined) return {};
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    throw new BrainError("Existing hooks value is not an object", EXIT.INVALID);
  }
  return value as HookMap;
}

export function hostHookNamespacePresent(document: JsonObject, host: Host): boolean {
  if (host === "antigravity") return Object.hasOwn(document, ANTIGRAVITY_HOOK_NAMESPACE);
  const hooks = asHookMap(document.hooks);
  return STANDARD_EVENTS.some((event) => (hooks[event] ?? []).some((group) => isStandardBrainGroup(group, event, host)));
}

export function mergeHostHooks(document: JsonObject, host: Host, brainDir: string): JsonObject {
  if (host === "antigravity") {
    return { ...document, [ANTIGRAVITY_HOOK_NAMESPACE]: antigravityDefinition() };
  }
  const hooks = { ...asHookMap(document.hooks) };
  for (const event of STANDARD_EVENTS) {
    const current = Array.isArray(hooks[event]) ? hooks[event] : [];
    hooks[event] = [...current.filter((group) => !isStandardBrainGroup(group, event, host)), standardBrainGroup(event, host, brainDir)];
  }
  return { ...document, hooks };
}

export function removeHostHooks(document: JsonObject, host: Host): JsonObject {
  if (host === "antigravity") {
    const result = { ...document };
    delete result[ANTIGRAVITY_HOOK_NAMESPACE];
    return result;
  }
  const hooks = { ...asHookMap(document.hooks) };
  for (const event of STANDARD_EVENTS) {
    const current = Array.isArray(hooks[event]) ? hooks[event] : [];
    const remaining = current.filter((group) => !isStandardBrainGroup(group, event, host));
    if (remaining.length > 0) hooks[event] = remaining;
    else delete hooks[event];
  }
  const result = { ...document };
  if (Object.keys(hooks).length > 0) result.hooks = hooks;
  else delete result.hooks;
  return result;
}

export async function installHostHooks(
  projectRoot: string,
  brainDir: string,
  host: Host,
  backups: Record<string, string>,
): Promise<string> {
  const relativePath = HOST_HOOK_FILE[host];
  const target = await safeResolve(projectRoot, relativePath);
  let document: JsonObject = {};
  if (await exists(target)) {
    document = await readJson<JsonObject>(target);
    await backupOnce(projectRoot, brainDir, relativePath, backups);
  }
  const merged = mergeHostHooks(document, host, brainDir);
  await writeJson(target, merged);
  const fingerprint = brainHookFingerprint(merged, host);
  if (!fingerprint) throw new BrainError(`Could not fingerprint ${host} hooks`, EXIT.OPERATIONAL);
  return `${relativePath}\0${fingerprint}`;
}

export async function uninstallHostHooks(
  projectRoot: string,
  brainDir: string,
  host: Host,
  backups: Record<string, string>,
): Promise<void> {
  const relativePath = HOST_HOOK_FILE[host];
  const target = await safeResolve(projectRoot, relativePath);
  if (!(await exists(target))) return;
  const document = await readJson<JsonObject>(target);
  await backupOnce(projectRoot, brainDir, relativePath, backups);
  const cleaned = removeHostHooks(document, host);
  if (Object.keys(cleaned).length === 0 && !backups[relativePath]) {
    await rm(target, { force: true });
    await rm(path.dirname(target), { recursive: false }).catch(() => undefined);
  } else await writeJson(target, cleaned);
}

export function hookConfigurationContains(document: JsonObject, host: Host): boolean {
  if (host === "antigravity") return isAntigravityDefinition(document[ANTIGRAVITY_HOOK_NAMESPACE]);
  const hooks = asHookMap(document.hooks);
  return STANDARD_EVENTS.every((event) => (hooks[event] ?? []).some((group) => isStandardBrainGroup(group, event, host)));
}

export function brainHookFingerprint(document: JsonObject, host: Host): string | undefined {
  if (host === "antigravity") {
    const definition = document[ANTIGRAVITY_HOOK_NAMESPACE];
    return isAntigravityDefinition(definition) ? sha256(JSON.stringify(definition)) : undefined;
  }
  const hooks = asHookMap(document.hooks);
  const owned = STANDARD_EVENTS.map((event) => ({
    event,
    groups: (hooks[event] ?? []).filter((group) => isStandardBrainGroup(group, event, host)),
  }));
  if (owned.some((entry) => entry.groups.length !== 1)) return undefined;
  return sha256(JSON.stringify(owned));
}

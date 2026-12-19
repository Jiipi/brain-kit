import path from "node:path";
import { mkdir } from "node:fs/promises";
import { ALL_HOSTS, ALWAYS_ON, ANTIGRAVITY_CONDITIONAL_RULE, ANTIGRAVITY_RULE, ANTIGRAVITY_RULE_PATH, ANTIGRAVITY_SKILLS_MANIFEST_PATH, EXIT, GITIGNORE_BLOCK, HOST_SKILL_ROOT, MANAGED_MARKER, PACK_NAMES, PACK_SKILLS, } from "./constants.js";
import { BrainError } from "./errors.js";
import { atomicWrite, copyFileSafe, exists, hashFile, listFiles, normalizeRelative, readJson, readJsonIfExists, readTextDocument, removeOwnedFile, safeResolve, sha256, writeJson, } from "./fs-safe.js";
import { brainHookFingerprint, hookConfigurationContains, hostHookNamespacePresent, HOST_HOOK_FILE, installHostHooks, uninstallHostHooks } from "./hook-config.js";
import { deleteManagedBlock, extractManagedBlock, writeManagedBlock, } from "./managed.js";
const EMPTY_MANIFEST = {
    version: 1,
    generatedAt: "",
    outputs: [],
    blocks: [],
    hooks: [],
    backups: {},
};
export function enabledSkills(config) {
    const skills = [...config.coreSkills];
    for (const pack of PACK_NAMES)
        if (config.packs[pack])
            skills.push(...PACK_SKILLS[pack]);
    return [...new Set(skills)].sort();
}
export async function loadManifest(brainDir) {
    const manifest = await readJsonIfExists(path.join(brainDir, "install-manifest.json"));
    if (!manifest)
        return structuredClone(EMPTY_MANIFEST);
    if (manifest.version !== 1 || !Array.isArray(manifest.outputs) || !Array.isArray(manifest.blocks)) {
        throw new BrainError("Invalid install manifest", EXIT.INVALID);
    }
    if (!Array.isArray(manifest.hooks))
        manifest.hooks = [];
    return manifest;
}
async function verifyOwnedState(projectRoot, manifest) {
    const drift = [];
    for (const output of manifest.outputs) {
        const target = await safeResolve(projectRoot, output.path);
        if (!(await exists(target)))
            drift.push(`${output.path}: missing`);
        else if ((await hashFile(target)) !== output.hash)
            drift.push(`${output.path}: modified`);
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
            if (!current || sha256(current.replace(/\r\n/g, "\n")) !== block.hash)
                drift.push(`${block.path}: managed block modified`);
        }
        catch {
            drift.push(`${block.path}: malformed marker`);
        }
    }
    for (const hook of manifest.hooks) {
        const target = await safeResolve(projectRoot, hook.path);
        if (!(await exists(target))) {
            drift.push(`${hook.path}: hook file missing`);
            continue;
        }
        const current = brainHookFingerprint(await readJson(target), hook.host);
        if (!current || current !== hook.hash)
            drift.push(`${hook.path}: Brain Kit hook modified`);
    }
    return drift;
}
function antigravitySkillsManifest(skills) {
    return `${JSON.stringify({
        entries: [
            {
                path: ".brain/library/skills",
                include_only: skills,
            },
        ],
    }, null, 2)}\n`;
}
async function desiredFileMap(brainDir, config) {
    const result = new Map();
    const skills = enabledSkills(config);
    for (const host of config.hosts) {
        if (host === "antigravity")
            continue;
        for (const skill of skills) {
            const sourceRoot = path.join(brainDir, "library", "skills", skill);
            if (!(await exists(sourceRoot)))
                throw new BrainError(`Missing canonical skill: ${skill}`, EXIT.OPERATIONAL);
            for (const source of await listFiles(sourceRoot)) {
                const insideSkill = normalizeRelative(path.relative(sourceRoot, source));
                const target = path.posix.join(HOST_SKILL_ROOT[host], skill, insideSkill);
                result.set(target, { source, kind: "generated-skill" });
            }
        }
    }
    if (config.hosts.includes("antigravity")) {
        for (const skill of skills) {
            const sourceRoot = path.join(brainDir, "library", "skills", skill);
            if (!(await exists(sourceRoot)))
                throw new BrainError(`Missing canonical skill: ${skill}`, EXIT.OPERATIONAL);
        }
        if (!config.hosts.includes("codex")) {
            result.set(ANTIGRAVITY_SKILLS_MANIFEST_PATH, { content: antigravitySkillsManifest(skills), kind: "generated-file" });
        }
        const ruleContent = config.hosts.includes("codex") ? ANTIGRAVITY_CONDITIONAL_RULE : ANTIGRAVITY_RULE;
        result.set(ANTIGRAVITY_RULE_PATH, { content: ruleContent, kind: "generated-file" });
    }
    return result;
}
async function desiredHash(file) {
    if (file.source)
        return hashFile(file.source);
    if (file.content !== undefined)
        return sha256(file.content);
    throw new BrainError("Desired output has no source or content", EXIT.OPERATIONAL);
}
async function verifyDesired(projectRoot, brainDir, config, manifest) {
    const drift = await verifyOwnedState(projectRoot, manifest);
    const desired = await desiredFileMap(brainDir, config);
    const owned = new Map(manifest.outputs.map((item) => [item.path, item]));
    for (const [relativePath, file] of desired) {
        const target = await safeResolve(projectRoot, relativePath);
        const expected = await desiredHash(file);
        if (!(await exists(target)))
            drift.push(`${relativePath}: not generated`);
        else if ((await hashFile(target)) !== expected)
            drift.push(`${relativePath}: not synchronized`);
        if (!owned.has(relativePath))
            drift.push(`${relativePath}: absent from manifest`);
    }
    for (const old of manifest.outputs)
        if (!desired.has(old.path))
            drift.push(`${old.path}: stale output`);
    for (const host of config.hosts) {
        const hookFile = await safeResolve(projectRoot, HOST_HOOK_FILE[host]);
        if (!(await exists(hookFile)))
            drift.push(`${HOST_HOOK_FILE[host]}: hooks missing`);
        else if (!hookConfigurationContains(await readJson(hookFile), host)) {
            drift.push(`${HOST_HOOK_FILE[host]}: Brain Kit hooks missing`);
        }
    }
    return [...new Set(drift)];
}
async function preflightUserFiles(projectRoot) {
    for (const relativePath of ["AGENTS.md", "CLAUDE.md", ".gitignore"]) {
        const target = await safeResolve(projectRoot, relativePath);
        if (await exists(target))
            extractManagedBlock((await readTextDocument(target)).text);
    }
    for (const host of ALL_HOSTS) {
        const target = await safeResolve(projectRoot, HOST_HOOK_FILE[host]);
        if (await exists(target))
            await readJson(target);
    }
}
export async function syncProject(projectRoot, brainDir, config, checkOnly = false) {
    if (Buffer.byteLength(ALWAYS_ON, "utf8") > config.context.alwaysOnMaxBytes) {
        throw new BrainError("Always-on context exceeds configured budget", EXIT.POLICY);
    }
    const old = await loadManifest(brainDir);
    const drift = checkOnly
        ? await verifyDesired(projectRoot, brainDir, config, old)
        : await verifyOwnedState(projectRoot, old);
    if (drift.length > 0)
        return { checked: checkOnly, outputs: old.outputs.length, drift };
    if (checkOnly)
        return { checked: true, outputs: old.outputs.length, drift: [] };
    const desired = await desiredFileMap(brainDir, config);
    const ownedPaths = new Set(old.outputs.map((item) => item.path));
    for (const relativePath of desired.keys()) {
        const target = await safeResolve(projectRoot, relativePath);
        if ((await exists(target)) && !ownedPaths.has(relativePath)) {
            drift.push(`${relativePath}: conflicts with an unowned file`);
        }
    }
    if (drift.length > 0)
        return { checked: false, outputs: old.outputs.length, drift };
    await preflightUserFiles(projectRoot);
    const newOutputs = [];
    for (const host of config.hosts) {
        const hookPath = HOST_HOOK_FILE[host];
        const hookTarget = await safeResolve(projectRoot, hookPath);
        const wasOwned = old.hooks.some((hook) => hook.host === host && hook.path === hookPath);
        if ((await exists(hookTarget)) && !wasOwned) {
            const document = await readJson(hookTarget);
            if (hostHookNamespacePresent(document, host))
                drift.push(`${hookPath}: conflicts with an unowned Brain Kit hook namespace`);
        }
    }
    if (drift.length > 0)
        return { checked: false, outputs: old.outputs.length, drift };
    for (const [relativePath, file] of desired) {
        let hash;
        if (file.source)
            hash = await copyFileSafe(file.source, projectRoot, relativePath);
        else if (file.content !== undefined) {
            const target = await safeResolve(projectRoot, relativePath);
            await atomicWrite(target, file.content);
            hash = sha256(file.content);
        }
        else
            throw new BrainError("Desired output has no source or content", EXIT.OPERATIONAL);
        newOutputs.push({ path: relativePath, hash, kind: file.kind });
    }
    for (const stale of old.outputs.filter((item) => !desired.has(item.path))) {
        await removeOwnedFile(projectRoot, stale.path);
    }
    const newBlocks = [];
    for (const relativePath of ["AGENTS.md", "CLAUDE.md"]) {
        const shouldInstall = relativePath === "AGENTS.md" ? config.hosts.includes("codex") : config.hosts.includes("claude");
        if (shouldInstall) {
            const hash = await writeManagedBlock(projectRoot, brainDir, relativePath, ALWAYS_ON, old.backups);
            newBlocks.push({ path: relativePath, hash, marker: MANAGED_MARKER });
        }
        else {
            await deleteManagedBlock(projectRoot, brainDir, relativePath, old.backups);
        }
    }
    const gitignoreHash = await writeManagedBlock(projectRoot, brainDir, ".gitignore", GITIGNORE_BLOCK, old.backups);
    newBlocks.push({ path: ".gitignore", hash: gitignoreHash, marker: MANAGED_MARKER });
    const hooks = [];
    for (const host of ALL_HOSTS) {
        if (config.hosts.includes(host)) {
            const installed = await installHostHooks(projectRoot, brainDir, host, old.backups);
            const [hookPath, hash] = installed.split("\0");
            if (!hookPath || !hash)
                throw new BrainError(`Invalid ${host} hook ownership record`, EXIT.OPERATIONAL);
            hooks.push({ path: hookPath, host, hash });
        }
        else if (old.hooks.some((hook) => hook.host === host))
            await uninstallHostHooks(projectRoot, brainDir, host, old.backups);
    }
    await mkdir(path.join(brainDir, "state", "memory", "records"), { recursive: true });
    await mkdir(path.join(brainDir, "cache"), { recursive: true });
    await mkdir(path.join(brainDir, "knowledge", "memory"), { recursive: true });
    const knowledgeReadme = path.join(brainDir, "knowledge", "README.md");
    if (!(await exists(knowledgeReadme))) {
        await writeJson(path.join(brainDir, "knowledge", ".catalog.json"), { version: 1, records: [] });
    }
    const manifest = {
        version: 1,
        generatedAt: new Date().toISOString(),
        outputs: newOutputs.sort((a, b) => a.path.localeCompare(b.path)),
        blocks: newBlocks,
        hooks,
        backups: old.backups,
    };
    await writeJson(path.join(brainDir, "install-manifest.json"), manifest);
    return { checked: false, outputs: manifest.outputs.length, drift: [] };
}
export async function uninstallProject(projectRoot, brainDir, keepState) {
    const manifest = await loadManifest(brainDir);
    const drift = await verifyOwnedState(projectRoot, manifest);
    if (drift.length > 0)
        throw new BrainError(`Refusing uninstall because generated files drifted:\n${drift.join("\n")}`, EXIT.POLICY);
    for (const output of manifest.outputs)
        await removeOwnedFile(projectRoot, output.path);
    for (const block of manifest.blocks)
        await deleteManagedBlock(projectRoot, brainDir, block.path, manifest.backups);
    for (const host of [...new Set(manifest.hooks.map((hook) => hook.host))]) {
        await uninstallHostHooks(projectRoot, brainDir, host, manifest.backups);
    }
    const { rm } = await import("node:fs/promises");
    const resolvedBrain = path.resolve(brainDir);
    if (path.dirname(resolvedBrain) !== path.resolve(projectRoot) || path.basename(resolvedBrain) !== ".brain") {
        throw new BrainError("Refusing to remove an unexpected Brain Kit directory", EXIT.POLICY);
    }
    if (keepState) {
        for (const relative of [
            "bin", "lib", "library", "cache", "brain.config.json", "brain.config.example.json",
            "install-manifest.json", "package.json", "LICENSE", "VERSION", ".gitignore",
        ]) {
            const target = await safeResolve(brainDir, relative);
            await rm(target, { recursive: true, force: true });
        }
    }
    else {
        await rm(resolvedBrain, { recursive: true, force: true });
    }
    return { removed: manifest.outputs.length, backups: manifest.backups };
}
//# sourceMappingURL=sync.js.map
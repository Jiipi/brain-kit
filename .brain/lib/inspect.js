import { createHash } from "node:crypto";
import { spawnSync } from "node:child_process";
import path from "node:path";
import { readdir } from "node:fs/promises";
import { contextAtom } from "./context.js";
import { exists, fileMetadata, hashFile, readJson, readJsonIfExists, writeJson } from "./fs-safe.js";
const IGNORE_DIRS = new Set([
    ".git", ".brain", ".gradle", "node_modules", "dist", "build", "coverage", "target", "vendor", ".venv", "venv",
]);
const SUBPROJECT_SKIP_DIRS = new Set([
    ".agents", ".agent", ".claude", ".codex", ".github", "docs", "research", "schemas", "tests", "test", "__tests__", "fixtures", "examples",
]);
const MANIFESTS = [
    "package.json",
    "pyproject.toml",
    "requirements.txt",
    "go.mod",
    "Cargo.toml",
    "pom.xml",
    "build.gradle",
    "build.gradle.kts",
    "settings.gradle",
    "settings.gradle.kts",
    "Makefile",
];
const MANIFEST_SET = new Set(MANIFESTS);
const INSTRUCTIONS = ["AGENTS.md", "CLAUDE.md", "CONTRIBUTING.md", ".github/copilot-instructions.md", ".agents/rules/brain-kit.md"];
const EXT_LANGUAGE = {
    ".ts": "TypeScript", ".tsx": "TypeScript", ".js": "JavaScript", ".mjs": "JavaScript", ".cjs": "JavaScript",
    ".py": "Python", ".go": "Go", ".rs": "Rust", ".java": "Java", ".kt": "Kotlin", ".cs": "C#",
    ".rb": "Ruby", ".php": "PHP", ".swift": "Swift", ".vue": "Vue", ".svelte": "Svelte", ".sh": "Shell", ".ps1": "PowerShell",
};
async function walkProfileFiles(root, limit = 30000) {
    const output = [];
    async function visit(current) {
        if (output.length >= limit)
            return;
        const entries = await readdir(current, { withFileTypes: true }).catch(() => []);
        entries.sort((a, b) => a.name.localeCompare(b.name));
        for (const entry of entries) {
            if (output.length >= limit)
                break;
            if (entry.isSymbolicLink())
                continue;
            const absolute = path.join(current, entry.name);
            if (entry.isDirectory()) {
                if (!IGNORE_DIRS.has(entry.name))
                    await visit(absolute);
            }
            else if (entry.isFile())
                output.push(absolute);
        }
    }
    await visit(root);
    return output;
}
function git(root, args, trim = true) {
    const result = spawnSync("git", ["-C", root, "-c", "core.quotepath=false", ...args], {
        encoding: "utf8",
        windowsHide: true,
        timeout: 3000,
        maxBuffer: 16 * 1024 * 1024,
    });
    if (result.status !== 0)
        return undefined;
    return trim ? result.stdout.trim() : result.stdout;
}
function gitTrackedAndUntrackedFiles(root, limit = 30000) {
    const raw = git(root, ["ls-files", "-z", "--cached", "--others", "--exclude-standard"], false);
    if (raw === undefined)
        return undefined;
    const output = [];
    for (const entry of raw.split("\0")) {
        if (!entry)
            continue;
        const normalized = entry.replace(/\\/g, "/");
        const segments = normalized.split("/");
        if (segments.slice(0, -1).some((segment) => IGNORE_DIRS.has(segment)))
            continue;
        output.push(normalized);
    }
    return output.sort((a, b) => a.localeCompare(b)).slice(0, limit);
}
function filteredStatusEntries(porcelain) {
    const entries = [];
    for (const line of porcelain.split(/\r?\n/)) {
        if (line.length < 4)
            continue;
        let entry = line.slice(3).trim();
        const arrow = entry.indexOf(" -> ");
        if (arrow !== -1)
            entry = entry.slice(arrow + 4).trim();
        if (entry.startsWith('"') && entry.endsWith('"'))
            entry = entry.slice(1, -1);
        const normalized = entry.replace(/\\/g, "/");
        if (!normalized)
            continue;
        const segments = normalized.split("/");
        if (segments.some((segment) => IGNORE_DIRS.has(segment)))
            continue;
        entries.push({ status: line.slice(0, 2), path: normalized });
    }
    return entries.sort((a, b) => a.path.localeCompare(b.path) || a.status.localeCompare(b.status));
}
function detectManifests(relativeFiles) {
    const fileSet = new Set(relativeFiles);
    const rootManifests = MANIFESTS.filter((file) => fileSet.has(file));
    const subManifests = [];
    for (const file of relativeFiles) {
        const segments = file.split("/");
        if (segments.length !== 2 && segments.length !== 3)
            continue;
        const base = segments[segments.length - 1] ?? "";
        if (!MANIFEST_SET.has(base))
            continue;
        if (segments.slice(0, -1).some((segment) => IGNORE_DIRS.has(segment) || SUBPROJECT_SKIP_DIRS.has(segment)))
            continue;
        subManifests.push(file);
    }
    return [...rootManifests, ...subManifests.sort((a, b) => a.localeCompare(b)).slice(0, 20)];
}
function detectTools(relativeFiles) {
    const fileSet = new Set(relativeFiles);
    const tools = [];
    if (fileSet.has(".gitnexusrc") || relativeFiles.some((file) => file.startsWith(".gitnexus/")))
        tools.push("gitnexus");
    if (fileSet.has("repomix.config.json") || fileSet.has(".repomix.json") || fileSet.has(".repomixignore"))
        tools.push("repomix");
    if (fileSet.has("codegraph.json") || relativeFiles.some((file) => file.startsWith(".codegraph/")))
        tools.push("codegraph");
    if (fileSet.has("pnpm-workspace.yaml"))
        tools.push("pnpm-workspace");
    if (fileSet.has("turbo.json"))
        tools.push("turborepo");
    return tools.sort((a, b) => a.localeCompare(b));
}
async function hashImportantFiles(root, hash, paths) {
    for (const relative of [...new Set(paths)].sort((a, b) => a.localeCompare(b))) {
        const target = path.join(root, ...relative.split("/"));
        if (!(await exists(target)))
            continue;
        try {
            const metadata = await fileMetadata(target);
            hash.update(`${relative}\0${metadata.size}\0${await hashFile(target)}\n`);
        }
        catch (error) {
            const code = error.code;
            if (code === "ENOENT" || code === "EACCES" || code === "EPERM" || code === "EISDIR")
                continue;
            throw error;
        }
    }
}
async function computeGitFingerprint(root, relativeFiles, manifests, head, statusEntries) {
    const hash = createHash("sha256");
    await hashImportantFiles(root, hash, [...manifests, ...INSTRUCTIONS, ".gitnexusrc", "pnpm-workspace.yaml", "turbo.json"]);
    hash.update(`head:${head ?? "none"}\n`);
    hash.update(`status:${statusEntries.map((item) => `${item.status} ${item.path}`).join("\n") || "none"}\n`);
    hash.update(`count:${relativeFiles.length}\n`);
    const dirtyPaths = [...new Set(statusEntries.map((item) => item.path))];
    if (dirtyPaths.length > 500)
        hash.update(`dirty-overflow:${dirtyPaths.length}\n`);
    for (const relative of dirtyPaths.slice(0, 500)) {
        const target = path.join(root, ...relative.split("/"));
        try {
            const metadata = await fileMetadata(target);
            hash.update(`dirty:${relative}\0${metadata.size}\0${metadata.mtimeMs}\n`);
        }
        catch (error) {
            const code = error.code;
            if (code === "ENOENT" || code === "EACCES" || code === "EPERM" || code === "EISDIR")
                continue;
            throw error;
        }
    }
    return hash.digest("hex");
}
async function computeWalkFingerprint(root, files, manifests) {
    const hash = createHash("sha256");
    await hashImportantFiles(root, hash, [...manifests, ...INSTRUCTIONS, ".gitnexusrc", "pnpm-workspace.yaml", "turbo.json"]);
    for (const file of files) {
        try {
            const metadata = await fileMetadata(file);
            hash.update(`${path.relative(root, file).replace(/\\/g, "/")}\0${metadata.size}\0${metadata.mtimeMs}\n`);
        }
        catch (error) {
            const code = error.code;
            if (code === "ENOENT" || code === "EACCES" || code === "EPERM" || code === "EISDIR")
                continue;
            throw error;
        }
    }
    hash.update("head:none\n");
    hash.update("status:none\n");
    return hash.digest("hex");
}
async function packageScripts(root, relative = "package.json") {
    const file = path.join(root, ...relative.split("/"));
    if (!(await exists(file)))
        return {};
    try {
        const pkg = await readJson(file);
        return pkg.scripts ?? {};
    }
    catch {
        return {};
    }
}
function detectPackageManager(relativeFiles) {
    const fileSet = new Set(relativeFiles);
    if (fileSet.has("pnpm-lock.yaml") || fileSet.has("pnpm-workspace.yaml"))
        return "pnpm";
    if (fileSet.has("yarn.lock"))
        return "yarn";
    if (fileSet.has("bun.lock") || fileSet.has("bun.lockb"))
        return "bun";
    return "npm";
}
async function suggestedChecks(root, manifests, scripts, relativeFiles) {
    const checks = [];
    const pm = detectPackageManager(relativeFiles);
    for (const name of ["lint", "typecheck", "test", "build"]) {
        if (scripts[name])
            checks.push(`${pm} run ${name}`);
    }
    if (checks.length === 0) {
        const subPackages = manifests.filter((manifest) => manifest.endsWith("/package.json")).slice(0, 3);
        for (const manifest of subPackages) {
            const dir = path.posix.dirname(manifest);
            const subScripts = await packageScripts(root, manifest);
            for (const name of ["test", "build"]) {
                if (subScripts[name]) {
                    checks.push(pm === "pnpm" ? `pnpm --dir ${dir} run ${name}` : `${pm} --prefix ${dir} run ${name}`);
                    break;
                }
            }
        }
    }
    if (manifests.includes("pyproject.toml"))
        checks.push("python -m pytest");
    else {
        const subPy = manifests.find((manifest) => manifest.endsWith("/pyproject.toml"));
        if (subPy)
            checks.push(`python -m pytest ${path.posix.dirname(subPy)}`);
    }
    if (manifests.includes("go.mod"))
        checks.push("go test ./...");
    else {
        const subGo = manifests.find((manifest) => manifest.endsWith("/go.mod"));
        if (subGo)
            checks.push(`go -C ${path.posix.dirname(subGo)} test ./...`);
    }
    if (manifests.includes("Cargo.toml"))
        checks.push("cargo test");
    else {
        const subCargo = manifests.find((manifest) => manifest.endsWith("/Cargo.toml"));
        if (subCargo)
            checks.push(`cargo test --manifest-path ${subCargo}`);
    }
    if (manifests.some((manifest) => /^(?:.+\/)?(?:build|settings)\.gradle(?:\.kts)?$/.test(manifest))) {
        checks.push("./gradlew test");
    }
    return [...new Set(checks)].slice(0, 6);
}
export async function inspectRepository(projectRoot, brainDir, refresh = false) {
    const gitAvailable = git(projectRoot, ["rev-parse", "--is-inside-work-tree"]) === "true";
    const gitRelativeFiles = gitAvailable ? gitTrackedAndUntrackedFiles(projectRoot) : undefined;
    let relativeFiles;
    let walkedFiles;
    if (gitRelativeFiles !== undefined) {
        relativeFiles = gitRelativeFiles;
    }
    else {
        walkedFiles = await walkProfileFiles(projectRoot);
        relativeFiles = walkedFiles.map((file) => path.relative(projectRoot, file).replace(/\\/g, "/"));
    }
    const manifests = detectManifests(relativeFiles);
    const head = gitAvailable ? git(projectRoot, ["rev-parse", "HEAD"]) : undefined;
    const statusPorcelain = gitAvailable ? git(projectRoot, ["status", "--porcelain=v1", "-uall"], false)?.trimEnd() : undefined;
    const statusEntries = filteredStatusEntries(statusPorcelain ?? "");
    const fingerprint = gitRelativeFiles !== undefined
        ? await computeGitFingerprint(projectRoot, relativeFiles, manifests, head, statusEntries)
        : await computeWalkFingerprint(projectRoot, walkedFiles ?? [], manifests);
    const cacheFile = path.join(brainDir, "cache", "repo-profile.json");
    const cached = await readJsonIfExists(cacheFile);
    if (!refresh && cached?.fingerprint === fingerprint)
        return { profile: cached, cached: true };
    const instructions = relativeFiles.filter((file) => INSTRUCTIONS.includes(file)
        || /(?:^|\/)AGENTS\.md$/.test(file)
        || /(?:^|\/)CLAUDE\.md$/.test(file)
        || /^\.agents\/rules\/[^/]+\.md$/.test(file));
    const languages = {};
    for (const file of relativeFiles) {
        const language = EXT_LANGUAGE[path.extname(file).toLowerCase()];
        if (language)
            languages[language] = (languages[language] ?? 0) + 1;
    }
    const scripts = await packageScripts(projectRoot);
    const tools = detectTools(relativeFiles);
    const branch = gitAvailable ? git(projectRoot, ["branch", "--show-current"]) : undefined;
    const gitInfo = { available: gitAvailable };
    if (branch)
        gitInfo.branch = branch;
    if (gitAvailable)
        gitInfo.dirty = statusEntries.length > 0;
    const profile = {
        version: 1,
        fingerprint,
        generatedAt: new Date().toISOString(),
        root: projectRoot,
        manifests,
        languages,
        scripts,
        suggestedChecks: await suggestedChecks(projectRoot, manifests, scripts, relativeFiles),
        ...(tools.length > 0 ? { tools } : {}),
        instructions: instructions.sort(),
        git: gitInfo,
    };
    await writeJson(cacheFile, profile);
    return { profile, cached: false };
}
export function compactProfile(profile) {
    const languages = Object.entries(profile.languages).sort((a, b) => b[1] - a[1])
        .map(([name, count]) => `${contextAtom(name, 40)}:${count}`).join(", ") || contextAtom("unknown");
    const gitState = profile.git.available
        ? `branch=${contextAtom(profile.git.branch || "detached", 120)}, state=${profile.git.dirty ? "dirty" : "clean"}`
        : "not a Git worktree";
    const lines = [
        `Repository profile: ${languages}.`,
        `Manifests: ${profile.manifests.map((item) => contextAtom(item, 120)).join(", ") || contextAtom("none")}.`,
        `Suggested checks: ${profile.suggestedChecks.map((item) => contextAtom(item, 160)).join("; ") || contextAtom("discover project-specific checks")}.`,
    ];
    if (profile.tools && profile.tools.length > 0) {
        lines.push(`Context tools: ${profile.tools.map((item) => contextAtom(item, 60)).join(", ")}.`);
    }
    lines.push(`Instruction hierarchy: ${profile.instructions.map((item) => contextAtom(item, 160)).join(" → ") || contextAtom("none detected")}.`, `Git: ${gitState}.`);
    return lines.join("\n");
}
//# sourceMappingURL=inspect.js.map
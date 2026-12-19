import path from "node:path";
import os from "node:os";
import { access } from "node:fs/promises";
import { constants as fsConstants } from "node:fs";
import { loadConfig } from "./config.js";
import { exists } from "./fs-safe.js";
import { syncProject } from "./sync.js";
async function executableOnPath(command) {
    const pathEntries = (process.env.PATH ?? "").split(path.delimiter).filter(Boolean);
    const extensions = process.platform === "win32"
        ? (process.env.PATHEXT ?? ".EXE;.CMD;.BAT;.COM").split(";")
        : [""];
    for (const directory of pathEntries) {
        for (const extension of extensions) {
            const candidate = path.join(directory.replace(/^"|"$/g, ""), `${command}${extension.toLowerCase()}`);
            const alternate = path.join(directory.replace(/^"|"$/g, ""), `${command}${extension.toUpperCase()}`);
            for (const target of [candidate, alternate]) {
                try {
                    await access(target, fsConstants.X_OK);
                    return true;
                }
                catch {
                    // Continue searching PATH.
                }
            }
        }
    }
    return false;
}
async function antigravityCliAvailable() {
    if (await executableOnPath("agy"))
        return true;
    if (process.platform === "win32" && !process.env.LOCALAPPDATA)
        return false;
    const installerPath = process.platform === "win32"
        ? path.join(process.env.LOCALAPPDATA ?? "", "agy", "bin", "agy.exe")
        : path.join(os.homedir(), ".local", "bin", "agy");
    try {
        await access(installerPath, fsConstants.X_OK);
        return true;
    }
    catch {
        return false;
    }
}
export async function runDoctor(projectRoot, brainDir) {
    const checks = [];
    const nodeMajor = Number.parseInt(process.versions.node.split(".")[0] ?? "0", 10);
    checks.push({
        name: "node",
        ok: nodeMajor >= 20,
        severity: "error",
        message: nodeMajor >= 20 ? `Node.js ${process.versions.node}` : `Node.js 20+ required; found ${process.versions.node}`,
    });
    const configFile = path.join(brainDir, "brain.config.json");
    checks.push({
        name: "config",
        ok: await exists(configFile),
        severity: "error",
        message: (await exists(configFile)) ? "brain.config.json v1 found" : "Run brain init first / Hãy chạy brain init",
    });
    checks.push({
        name: "library",
        ok: await exists(path.join(brainDir, "library", "skills", "brain-orchestration", "SKILL.md")),
        severity: "error",
        message: "Canonical skill library present",
    });
    if (await exists(configFile)) {
        try {
            const config = await loadConfig(brainDir);
            const result = await syncProject(projectRoot, brainDir, config, true);
            checks.push({
                name: "sync",
                ok: result.drift.length === 0,
                severity: "error",
                message: result.drift.length === 0 ? "Generated outputs match manifest" : `Drift: ${result.drift.join("; ")}`,
            });
            for (const host of config.hosts) {
                const executable = host === "antigravity" ? "agy" : host;
                const installed = host === "antigravity" ? await antigravityCliAvailable() : await executableOnPath(executable);
                checks.push({
                    name: `host:${host}`,
                    ok: installed,
                    severity: "warning",
                    message: installed
                        ? `${host} binary (${executable}) found; review/trust project hooks in the host UI`
                        : host === "antigravity"
                            ? "Antigravity CLI binary (agy) not found; IDE detection is unavailable and CLI smoke test was skipped / không tìm thấy agy"
                            : `${host} binary not found; real-host smoke test skipped / bỏ qua smoke test`,
                });
            }
        }
        catch (error) {
            checks.push({ name: "sync", ok: false, severity: "error", message: error.message });
        }
    }
    checks.push({
        name: "network",
        ok: true,
        severity: "info",
        message: "Core mode requires no network, API key, or database",
    });
    return { ok: checks.every((check) => check.ok || check.severity !== "error"), checks };
}
//# sourceMappingURL=doctor.js.map
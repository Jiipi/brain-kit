import path from "node:path";
import { fileURLToPath } from "node:url";
import { mkdir } from "node:fs/promises";
import { atomicWrite, exists, readJsonIfExists } from "./fs-safe.js";
import { assertPack, loadConfig, mergeConfig, parseHosts, saveConfig } from "./config.js";
import { ALL_HOSTS, EXIT, PACK_NAMES, SLIM_CORE_SKILLS } from "./constants.js";
import { runDoctor } from "./doctor.js";
import { BrainError } from "./errors.js";
import { handleHook } from "./hook-runtime.js";
import { compactProfile, inspectRepository } from "./inspect.js";
import { addMemory, bm25Search, forgetMemory, getMemory, loadMemories, supersedeMemory, } from "./memory.js";
import { getPersonalContext, initializePersonalContext, personalContextStatus, seedPersonalContext, searchPersonalContext, } from "./personal-context.js";
import { syncProject, uninstallProject } from "./sync.js";
import { blockTask, checkpointTask, clearTask, completeTask, loadTask, resumeTask, setTaskPlan, startTask, updateTaskPlanStep, } from "./task.js";
const HELP = `Portable Agent Brain Kit / Bộ não agent di động

Usage / Cách dùng:
  brain init [path] --hosts codex,claude,antigravity [--quick] [--slim] [--personal-from <dir>]
  brain sync [--check]
  brain doctor [--json]
  brain inspect [--refresh]
  brain pack list|enable|disable <name>
  brain task start|status|plan|step|checkpoint|complete|blocked|resume|clear
  brain memory add|search|get|supersede|forget
  brain personal init|status|search|get
  brain uninstall [--keep-state]

Exit codes: 0 success, 1 operational error, 2 invalid input/config, 3 drift or policy block.`;
export function parseArgs(args) {
    const positionals = [];
    const options = new Map();
    const flags = new Set();
    for (let index = 0; index < args.length; index += 1) {
        const arg = args[index] ?? "";
        if (!arg.startsWith("--")) {
            positionals.push(arg);
            continue;
        }
        const equals = arg.indexOf("=");
        if (equals !== -1) {
            options.set(arg.slice(2, equals), arg.slice(equals + 1));
            continue;
        }
        const name = arg.slice(2);
        const next = args[index + 1];
        if (next !== undefined && !next.startsWith("--")) {
            options.set(name, next);
            index += 1;
        }
        else
            flags.add(name);
    }
    return { positionals, options, flags };
}
function locateCanonicalBrainDir() {
    const modulePath = fileURLToPath(import.meta.url);
    let cursor = path.dirname(modulePath);
    for (let depth = 0; depth < 6; depth += 1) {
        if (path.basename(cursor) === ".brain")
            return cursor;
        cursor = path.dirname(cursor);
    }
    cursor = path.dirname(modulePath);
    for (let depth = 0; depth < 6; depth += 1) {
        if (path.basename(cursor) === "brain-kit")
            return cursor;
        cursor = path.dirname(cursor);
    }
    return path.dirname(path.dirname(modulePath));
}
async function findProjectRoot(cwd, brainDir) {
    if (path.basename(brainDir) === ".brain")
        return path.dirname(brainDir);
    let cursor = path.resolve(cwd);
    while (true) {
        if (await exists(path.join(cursor, ".brain", "brain.config.json")))
            return cursor;
        const parent = path.dirname(cursor);
        if (parent === cursor)
            break;
        cursor = parent;
    }
    return path.resolve(cwd);
}
function requireValue(parsed, name) {
    const value = parsed.options.get(name);
    if (!value)
        throw new BrainError(`Missing --${name}`, EXIT.INVALID);
    return value;
}
function listOption(parsed, name) {
    return (parsed.options.get(name) ?? "").split("|").map((item) => item.trim()).filter(Boolean);
}
function printJson(write, value) {
    write(JSON.stringify(value, null, 2));
}
async function readStdinJson() {
    let raw = "";
    for await (const chunk of process.stdin)
        raw += String(chunk);
    if (!raw.trim())
        return {};
    try {
        return JSON.parse(raw);
    }
    catch {
        throw new BrainError("Hook stdin is not valid JSON", EXIT.INVALID);
    }
}
async function ensureInitLayout(projectRoot, brainDir) {
    const expected = path.join(projectRoot, ".brain");
    if (path.resolve(expected) !== path.resolve(brainDir)) {
        throw new BrainError("Copy the portable .brain directory into the target project before init / Hãy copy .brain vào project trước", EXIT.INVALID);
    }
    if (!(await exists(path.join(brainDir, "library", "skills"))) || !(await exists(path.join(brainDir, "bin", "brain.mjs")))) {
        throw new BrainError("Portable .brain payload is incomplete", EXIT.OPERATIONAL);
    }
    await mkdir(path.join(brainDir, "state"), { recursive: true });
    await mkdir(path.join(brainDir, "cache"), { recursive: true });
    await mkdir(path.join(brainDir, "backups"), { recursive: true });
    await mkdir(path.join(brainDir, "knowledge"), { recursive: true });
    const knowledge = path.join(brainDir, "knowledge", "README.md");
    if (!(await exists(knowledge))) {
        await atomicWrite(knowledge, "# Shared Brain Knowledge\n\nCommit durable ADRs and team knowledge here. Do not store secrets or raw transcripts.\n\nGhi ADR và kiến thức dùng chung tại đây. Không lưu secret hoặc transcript thô.\n");
    }
}
async function commandInit(parsed, canonicalBrainDir, cwd, write) {
    const projectRoot = path.resolve(parsed.positionals[1] ?? cwd);
    const brainDir = path.join(projectRoot, ".brain");
    if (path.resolve(canonicalBrainDir) !== path.resolve(brainDir)) {
        throw new BrainError("Run init from the copied .brain payload: node .brain/bin/brain.mjs init", EXIT.INVALID);
    }
    await ensureInitLayout(projectRoot, brainDir);
    const prior = await readJsonIfExists(path.join(brainDir, "brain.config.json"));
    const config = mergeConfig(prior);
    const hosts = parsed.options.get("hosts");
    if (hosts)
        config.hosts = parseHosts(hosts);
    if (parsed.flags.has("slim"))
        config.coreSkills = [...SLIM_CORE_SKILLS];
    const quick = parsed.flags.has("quick");
    const personalFrom = parsed.options.get("personal-from");
    if (personalFrom && !quick)
        throw new BrainError("--personal-from requires --quick", EXIT.INVALID);
    if (quick)
        config.packs["personal-context"] = true;
    await saveConfig(brainDir, config);
    const personal = quick
        ? personalFrom
            ? await seedPersonalContext(brainDir, personalFrom)
            : await initializePersonalContext(brainDir)
        : undefined;
    const result = await syncProject(projectRoot, brainDir, config);
    if (result.drift.length)
        throw new BrainError(`Generated file drift detected:\n${result.drift.join("\n")}`, EXIT.POLICY);
    const quickResult = personal
        ? `\nQuick setup enabled personal-context at ${"target" in personal ? personal.target : personal.root}.`
        : "";
    write(`Brain Kit initialized for ${config.hosts.join(", ")} (${result.outputs} generated files).${quickResult}\nĐã khởi tạo Brain Kit; hãy review/trust project hooks trong từng host.`);
}
async function commandPack(parsed, projectRoot, brainDir, write) {
    const action = parsed.positionals[1];
    const config = await loadConfig(brainDir);
    if (action === "list") {
        for (const pack of PACK_NAMES)
            write(`${config.packs[pack] ? "enabled " : "disabled"}  ${pack}`);
        return;
    }
    if (action !== "enable" && action !== "disable")
        throw new BrainError("Use pack list|enable|disable", EXIT.INVALID);
    const pack = assertPack(parsed.positionals[2] ?? "");
    config.packs[pack] = action === "enable";
    await saveConfig(brainDir, config);
    const result = await syncProject(projectRoot, brainDir, config);
    if (result.drift.length) {
        config.packs[pack] = action !== "enable";
        await saveConfig(brainDir, config);
        throw new BrainError(`Pack change stopped by drift:\n${result.drift.join("\n")}`, EXIT.POLICY);
    }
    const next = pack === "personal-context" && action === "enable"
        ? "\nInitialize its local files explicitly with `brain personal init`."
        : "";
    write(`${pack}: ${action === "enable" ? "enabled / đã bật" : "disabled / đã tắt"}${next}`);
}
async function commandTask(parsed, brainDir, write) {
    const action = parsed.positionals[1];
    if (action === "start") {
        const goal = parsed.options.get("goal") ?? parsed.positionals.slice(2).join(" ");
        const task = await startTask(brainDir, {
            goal,
            scope: listOption(parsed, "scope"),
            acceptanceCriteria: listOption(parsed, "accept"),
            mutation: !parsed.flags.has("read-only"),
        });
        printJson(write, task);
    }
    else if (action === "status") {
        printJson(write, (await loadTask(brainDir)) ?? { status: "none" });
    }
    else if (action === "plan") {
        printJson(write, await setTaskPlan(brainDir, listOption(parsed, "steps")));
    }
    else if (action === "step") {
        printJson(write, await updateTaskPlanStep(brainDir, requireValue(parsed, "step"), (parsed.options.get("status") ?? "in_progress")));
    }
    else if (action === "checkpoint") {
        printJson(write, await checkpointTask(brainDir, requireValue(parsed, "check"), (parsed.options.get("result") ?? "pass"), parsed.options.get("evidence")));
    }
    else if (action === "complete")
        printJson(write, await completeTask(brainDir));
    else if (action === "blocked")
        printJson(write, await blockTask(brainDir, parsed.options.get("reason") ?? parsed.positionals.slice(2).join(" ")));
    else if (action === "resume")
        printJson(write, await resumeTask(brainDir));
    else if (action === "clear") {
        await clearTask(brainDir);
        write("Task state cleared / Đã xóa trạng thái task");
    }
    else
        throw new BrainError("Use task start|status|plan|step|checkpoint|complete|blocked|resume|clear", EXIT.INVALID);
}
async function commandMemory(parsed, brainDir, write) {
    const action = parsed.positionals[1];
    if (action === "add") {
        const scope = (parsed.options.get("scope") ?? "local");
        if (scope !== "local" && scope !== "shared")
            throw new BrainError("Memory scope must be local or shared", EXIT.INVALID);
        const body = parsed.options.get("body") ?? parsed.positionals.slice(2).join(" ");
        const result = await addMemory(brainDir, {
            title: parsed.options.get("title") ?? body.slice(0, 80),
            body,
            scope,
            tags: (parsed.options.get("tags") ?? "").split(",").map((item) => item.trim()).filter(Boolean),
        });
        printJson(write, result);
    }
    else if (action === "search") {
        const query = parsed.options.get("query") ?? parsed.positionals.slice(2).join(" ");
        const config = await loadConfig(brainDir);
        printJson(write, bm25Search(await loadMemories(brainDir), query, config.memory.searchLimit));
    }
    else if (action === "get")
        printJson(write, await getMemory(brainDir, parsed.positionals[2] ?? ""));
    else if (action === "supersede") {
        const id = parsed.positionals[2] ?? "";
        const body = parsed.options.get("body") ?? parsed.positionals.slice(3).join(" ");
        printJson(write, await supersedeMemory(brainDir, id, body, parsed.options.get("title")));
    }
    else if (action === "forget")
        printJson(write, await forgetMemory(brainDir, parsed.positionals[2] ?? ""));
    else
        throw new BrainError("Use memory add|search|get|supersede|forget", EXIT.INVALID);
}
async function commandPersonal(parsed, brainDir, write) {
    const config = await loadConfig(brainDir);
    if (!config.packs["personal-context"]) {
        throw new BrainError("The personal-context pack is disabled. Run `brain pack enable personal-context` first.", EXIT.INVALID);
    }
    const action = parsed.positionals[1];
    if (action === "init")
        printJson(write, await initializePersonalContext(brainDir));
    else if (action === "status")
        printJson(write, await personalContextStatus(brainDir));
    else if (action === "search") {
        const query = parsed.options.get("query") ?? parsed.positionals.slice(2).join(" ");
        printJson(write, await searchPersonalContext(brainDir, query, config.personalContext.searchLimit, config.personalContext.excerptMaxChars));
    }
    else if (action === "get") {
        printJson(write, await getPersonalContext(brainDir, parsed.options.get("id") ?? parsed.positionals[2] ?? ""));
    }
    else
        throw new BrainError("Use personal init|status|search|get", EXIT.INVALID);
}
export async function main(args = process.argv.slice(2), options = {}) {
    const write = options.stdout ?? ((value) => process.stdout.write(`${value}\n`));
    const writeError = options.stderr ?? ((value) => process.stderr.write(`${value}\n`));
    const cwd = path.resolve(options.cwd ?? process.cwd());
    const canonicalBrainDir = path.resolve(options.brainDir ?? locateCanonicalBrainDir());
    try {
        const parsed = parseArgs(args);
        const command = parsed.positionals[0];
        if (!command || command === "help" || parsed.flags.has("help")) {
            write(HELP);
            return EXIT.OK;
        }
        if (command === "init") {
            await commandInit(parsed, canonicalBrainDir, cwd, write);
            return EXIT.OK;
        }
        const projectRoot = await findProjectRoot(cwd, canonicalBrainDir);
        const brainDir = path.basename(canonicalBrainDir) === ".brain" ? canonicalBrainDir : path.join(projectRoot, ".brain");
        if (command !== "hook" && !(await exists(path.join(brainDir, "brain.config.json")))) {
            throw new BrainError("Brain Kit is not initialized / Brain Kit chưa được init", EXIT.INVALID);
        }
        if (command === "sync") {
            const result = await syncProject(projectRoot, brainDir, await loadConfig(brainDir), parsed.flags.has("check"));
            if (result.drift.length)
                throw new BrainError(`Drift detected:\n${result.drift.join("\n")}`, EXIT.POLICY);
            write(parsed.flags.has("check") ? "Sync check passed / Kiểm tra sync đạt" : `Synchronized ${result.outputs} files / Đã đồng bộ`);
        }
        else if (command === "doctor") {
            const report = await runDoctor(projectRoot, brainDir);
            if (parsed.flags.has("json"))
                printJson(write, report);
            else
                for (const check of report.checks)
                    write(`${check.ok ? "OK" : check.severity === "warning" ? "SKIP" : "FAIL"} ${check.name}: ${check.message}`);
            if (!report.ok)
                return EXIT.OPERATIONAL;
        }
        else if (command === "inspect") {
            const result = await inspectRepository(projectRoot, brainDir, parsed.flags.has("refresh"));
            if (parsed.flags.has("json"))
                printJson(write, result);
            else
                write(`${compactProfile(result.profile)}\nCache: ${result.cached ? "hit" : "refreshed"}`);
        }
        else if (command === "pack")
            await commandPack(parsed, projectRoot, brainDir, write);
        else if (command === "task")
            await commandTask(parsed, brainDir, write);
        else if (command === "memory")
            await commandMemory(parsed, brainDir, write);
        else if (command === "personal")
            await commandPersonal(parsed, brainDir, write);
        else if (command === "uninstall") {
            const keepState = parsed.flags.has("keep-state");
            const result = await uninstallProject(projectRoot, brainDir, keepState);
            write(`Removed ${result.removed} owned files and managed blocks.${keepState ? " Local state and shared knowledge were retained." : " The .brain payload was removed."}\nĐã gỡ nội dung do Brain Kit quản lý${keepState ? "; giữ lại state và knowledge." : " và xóa payload .brain."}`);
        }
        else if (command === "hook") {
            const event = parsed.positionals[1] ?? "";
            const host = (parsed.options.get("host") ?? "codex");
            if (!ALL_HOSTS.includes(host))
                throw new BrainError("Invalid hook host", EXIT.INVALID);
            const output = await handleHook(event, host, projectRoot, brainDir, await readStdinJson());
            process.stdout.write(`${JSON.stringify(output)}\n`);
        }
        else
            throw new BrainError(`Unknown command: ${command}`, EXIT.INVALID);
        return EXIT.OK;
    }
    catch (error) {
        if (error instanceof BrainError) {
            writeError(`ERROR: ${error.message}`);
            return error.exitCode;
        }
        writeError(`ERROR: ${error.stack ?? String(error)}`);
        return EXIT.OPERATIONAL;
    }
}
//# sourceMappingURL=cli.js.map
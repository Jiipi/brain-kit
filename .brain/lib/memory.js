import { randomUUID } from "node:crypto";
import path from "node:path";
import { EXIT } from "./constants.js";
import { contextAtom } from "./context.js";
import { BrainError } from "./errors.js";
import { listFiles, readJson, writeJson } from "./fs-safe.js";
const PRIVATE_PATTERN = /<private\b[^>]*>[\s\S]*?<\/private>/giu;
const SECRET_PATTERNS = [
    /\b(?:sk|rk|pk)-[A-Za-z0-9_-]{16,}\b/gu,
    /\bgh[oprsu]_[A-Za-z0-9]{20,}\b/gu,
    /\bAKIA[0-9A-Z]{16}\b/gu,
    /\b(?:api[_-]?key|client[_-]?secret|access[_-]?token|password|passwd|secret)\s*[:=]\s*["']?[^\s,"']{6,}["']?/giu,
    /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----[\s\S]*?-----END (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/gu,
];
export function redactSensitive(value) {
    let text = value;
    let redacted = false;
    const replace = (pattern, replacement) => {
        pattern.lastIndex = 0;
        if (pattern.test(text)) {
            redacted = true;
            pattern.lastIndex = 0;
            text = text.replace(pattern, replacement);
        }
    };
    replace(PRIVATE_PATTERN, "[PRIVATE CONTENT REMOVED]");
    for (const pattern of SECRET_PATTERNS)
        replace(pattern, "[SECRET REMOVED]");
    return { text: text.trim(), redacted };
}
export function tokenize(value) {
    return value.toLocaleLowerCase().match(/[\p{L}\p{N}][\p{L}\p{N}_-]*/gu) ?? [];
}
export function bm25Search(records, query, limit = 5) {
    const active = records.filter((record) => record.status === "active");
    const terms = [...new Set(tokenize(query))];
    if (terms.length === 0 || active.length === 0)
        return [];
    const docs = active.map((record) => tokenize(`${record.title} ${record.tags.join(" ")} ${record.body}`));
    const averageLength = docs.reduce((total, doc) => total + doc.length, 0) / docs.length || 1;
    const k1 = 1.2;
    const b = 0.75;
    const scores = active.map((record, index) => {
        const doc = docs[index] ?? [];
        const frequencies = new Map();
        for (const token of doc)
            frequencies.set(token, (frequencies.get(token) ?? 0) + 1);
        let score = 0;
        for (const term of terms) {
            const frequency = frequencies.get(term) ?? 0;
            if (frequency === 0)
                continue;
            const containing = docs.reduce((count, candidate) => count + (candidate.includes(term) ? 1 : 0), 0);
            const idf = Math.log(1 + (docs.length - containing + 0.5) / (containing + 0.5));
            score += idf * ((frequency * (k1 + 1)) / (frequency + k1 * (1 - b + b * (doc.length / averageLength))));
        }
        return { record, score };
    });
    return scores.filter((item) => item.score > 0).sort((a, b) => b.score - a.score || a.record.id.localeCompare(b.record.id)).slice(0, limit);
}
function recordDirectory(brainDir, scope) {
    return scope === "local"
        ? path.join(brainDir, "state", "memory", "records")
        : path.join(brainDir, "knowledge", "memory");
}
function recordPath(brainDir, scope, id) {
    return path.join(recordDirectory(brainDir, scope), `${id}.json`);
}
export async function loadMemories(brainDir) {
    const records = [];
    for (const scope of ["local", "shared"]) {
        for (const file of await listFiles(recordDirectory(brainDir, scope))) {
            if (!file.endsWith(".json"))
                continue;
            const record = await readJson(file);
            if (record.version === 1)
                records.push(record);
        }
    }
    return records.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}
export async function addMemory(brainDir, input) {
    const title = redactSensitive(input.title);
    const body = redactSensitive(input.body);
    const tags = (input.tags ?? []).map((tag) => redactSensitive(tag).text).filter(Boolean);
    if (!title.text || !body.text)
        throw new BrainError("Memory title and body are required", EXIT.INVALID);
    const now = new Date().toISOString();
    const record = {
        version: 1,
        id: `mem-${randomUUID().slice(0, 12)}`,
        title: title.text,
        body: body.text,
        scope: input.scope,
        tags,
        status: "active",
        createdAt: now,
        updatedAt: now,
    };
    if (input.supersedes)
        record.supersedes = input.supersedes;
    await writeJson(recordPath(brainDir, input.scope, record.id), record);
    return { record, redacted: title.redacted || body.redacted };
}
export async function getMemory(brainDir, id) {
    const record = (await loadMemories(brainDir)).find((item) => item.id === id);
    if (!record)
        throw new BrainError(`Memory not found: ${id}`, EXIT.INVALID);
    return record;
}
async function persistMemory(brainDir, record) {
    await writeJson(recordPath(brainDir, record.scope, record.id), record);
}
export async function supersedeMemory(brainDir, oldId, body, title) {
    const old = await getMemory(brainDir, oldId);
    if (old.status !== "active")
        throw new BrainError("Only active memory can be superseded", EXIT.POLICY);
    const added = await addMemory(brainDir, {
        title: title ?? old.title,
        body,
        scope: old.scope,
        tags: old.tags,
        supersedes: old.id,
    });
    old.status = "superseded";
    old.supersededBy = added.record.id;
    old.updatedAt = new Date().toISOString();
    await persistMemory(brainDir, old);
    return { old, replacement: added.record, redacted: added.redacted };
}
export async function forgetMemory(brainDir, id) {
    const record = await getMemory(brainDir, id);
    record.status = "forgotten";
    record.body = "[forgotten]";
    record.updatedAt = new Date().toISOString();
    await persistMemory(brainDir, record);
    return record;
}
export async function memoryCatalog(brainDir, maxChars = 1800) {
    const records = (await loadMemories(brainDir)).filter((item) => item.status === "active").slice(0, 20);
    if (records.length === 0)
        return "Memory catalog: empty.";
    let catalog = "Memory catalog (retrieve full records only when relevant):";
    for (const record of records) {
        const tags = record.tags.length ? record.tags.map((tag) => contextAtom(tag, 80)).join(", ") : contextAtom("untagged");
        const line = `- id=${contextAtom(record.id, 40)} scope=${record.scope} title=${contextAtom(record.title)} tags=[${tags}]`;
        if (catalog.length + line.length + 1 > maxChars)
            break;
        catalog += `\n${line}`;
    }
    return catalog.slice(0, maxChars);
}
//# sourceMappingURL=memory.js.map
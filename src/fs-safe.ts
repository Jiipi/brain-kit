import { createHash, randomUUID } from "node:crypto";
import {
  access,
  copyFile,
  lstat,
  mkdir,
  readFile,
  realpath,
  readdir,
  rename,
  rm,
  stat,
  unlink,
  writeFile,
} from "node:fs/promises";
import path from "node:path";
import { BrainError } from "./errors.js";
import { EXIT } from "./constants.js";

export interface TextDocument {
  text: string;
  bom: boolean;
  eol: "\n" | "\r\n";
}

export const normalizeRelative = (value: string): string => value.split(path.sep).join("/");

export async function exists(target: string): Promise<boolean> {
  try {
    await access(target);
    return true;
  } catch {
    return false;
  }
}

function inside(root: string, target: string): boolean {
  const rel = path.relative(root, target);
  return rel === "" || (!rel.startsWith(`..${path.sep}`) && rel !== ".." && !path.isAbsolute(rel));
}

async function nearestExisting(target: string): Promise<string> {
  let cursor = target;
  while (!(await exists(cursor))) {
    const parent = path.dirname(cursor);
    if (parent === cursor) return cursor;
    cursor = parent;
  }
  return cursor;
}

export async function safeResolve(root: string, relativePath: string): Promise<string> {
  if (path.isAbsolute(relativePath) || relativePath.includes("\0")) {
    throw new BrainError(`Unsafe path: ${relativePath}`, EXIT.POLICY);
  }
  const resolvedRoot = path.resolve(root);
  const target = path.resolve(resolvedRoot, relativePath);
  if (!inside(resolvedRoot, target)) {
    throw new BrainError(`Path leaves project root: ${relativePath}`, EXIT.POLICY);
  }
  const realRoot = await realpath(resolvedRoot).catch(() => resolvedRoot);
  const ancestor = await nearestExisting(target);
  const realAncestor = await realpath(ancestor).catch(() => ancestor);
  if (!inside(realRoot, realAncestor)) {
    throw new BrainError(`Path crosses a symlink outside project: ${relativePath}`, EXIT.POLICY);
  }
  if (await exists(target)) {
    const info = await lstat(target);
    if (info.isSymbolicLink()) {
      const realTarget = await realpath(target);
      if (!inside(realRoot, realTarget)) {
        throw new BrainError(`Target symlink leaves project: ${relativePath}`, EXIT.POLICY);
      }
    }
  }
  return target;
}

export function sha256(input: string | Buffer): string {
  return createHash("sha256").update(input).digest("hex");
}

export async function hashFile(target: string): Promise<string> {
  return sha256(await readFile(target));
}

export async function readJson<T>(target: string): Promise<T> {
  try {
    return JSON.parse(await readFile(target, "utf8")) as T;
  } catch (error) {
    throw new BrainError(`Cannot read JSON: ${target}`, EXIT.OPERATIONAL, error);
  }
}

export async function readJsonIfExists<T>(target: string): Promise<T | undefined> {
  if (!(await exists(target))) return undefined;
  return readJson<T>(target);
}

export async function atomicWrite(target: string, content: string | Buffer): Promise<void> {
  await mkdir(path.dirname(target), { recursive: true });
  const temporary = path.join(path.dirname(target), `.${path.basename(target)}.${process.pid}.${randomUUID()}.tmp`);
  await writeFile(temporary, content);
  try {
    await rename(temporary, target);
  } catch (error) {
    const code = (error as NodeJS.ErrnoException).code;
    if (code !== "EEXIST" && code !== "EPERM") throw error;
    await unlink(target).catch(() => undefined);
    await rename(temporary, target);
  }
}

export async function writeJson(target: string, value: unknown): Promise<void> {
  await atomicWrite(target, `${JSON.stringify(value, null, 2)}\n`);
}

export async function readTextDocument(target: string): Promise<TextDocument> {
  const raw = await readFile(target);
  const bom = raw.length >= 3 && raw[0] === 0xef && raw[1] === 0xbb && raw[2] === 0xbf;
  const text = raw.subarray(bom ? 3 : 0).toString("utf8");
  return { text, bom, eol: text.includes("\r\n") ? "\r\n" : "\n" };
}

export async function writeTextDocument(target: string, document: TextDocument): Promise<void> {
  const normalized = document.text.replace(/\r?\n/g, document.eol);
  const content = Buffer.from(`${document.bom ? "\ufeff" : ""}${normalized}`, "utf8");
  await atomicWrite(target, content);
}

export async function listFiles(root: string): Promise<string[]> {
  if (!(await exists(root))) return [];
  const output: string[] = [];
  async function visit(current: string): Promise<void> {
    const entries = await readdir(current, { withFileTypes: true });
    entries.sort((a, b) => a.name.localeCompare(b.name));
    for (const entry of entries) {
      const absolute = path.join(current, entry.name);
      if (entry.isSymbolicLink()) continue;
      if (entry.isDirectory()) await visit(absolute);
      else if (entry.isFile()) output.push(absolute);
    }
  }
  await visit(root);
  return output;
}

export async function copyFileSafe(source: string, root: string, relativePath: string): Promise<string> {
  const target = await safeResolve(root, relativePath);
  await mkdir(path.dirname(target), { recursive: true });
  await copyFile(source, target);
  return hashFile(target);
}

export async function removeOwnedFile(root: string, relativePath: string): Promise<void> {
  const target = await safeResolve(root, relativePath);
  await rm(target, { force: true });
  let cursor = path.dirname(target);
  const rootPath = path.resolve(root);
  while (inside(rootPath, cursor) && cursor !== rootPath) {
    try {
      const entries = await readdir(cursor);
      if (entries.length > 0) break;
      await rm(cursor, { recursive: false });
      cursor = path.dirname(cursor);
    } catch {
      break;
    }
  }
}

export async function fileMetadata(target: string): Promise<{ size: number; mtimeMs: number }> {
  const info = await stat(target);
  return { size: info.size, mtimeMs: info.mtimeMs };
}

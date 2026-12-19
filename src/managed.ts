import { copyFile, mkdir, rm } from "node:fs/promises";
import path from "node:path";
import { END_MARKER, EXIT, START_MARKER } from "./constants.js";
import { BrainError } from "./errors.js";
import {
  exists,
  readTextDocument,
  safeResolve,
  sha256,
  writeTextDocument,
  type TextDocument,
} from "./fs-safe.js";

export function extractManagedBlock(text: string): string | undefined {
  const start = text.indexOf(START_MARKER);
  const end = text.indexOf(END_MARKER);
  if (start === -1 && end === -1) return undefined;
  if (start === -1 || end === -1 || end < start) {
    throw new BrainError("Malformed Brain Kit marker block", EXIT.POLICY);
  }
  const secondStart = text.indexOf(START_MARKER, start + START_MARKER.length);
  const secondEnd = text.indexOf(END_MARKER, end + END_MARKER.length);
  if (secondStart !== -1 || secondEnd !== -1) {
    throw new BrainError("Multiple Brain Kit marker blocks found", EXIT.POLICY);
  }
  return text.slice(start, end + END_MARKER.length);
}

export function upsertManagedBlock(text: string, block: string): string {
  const existing = extractManagedBlock(text);
  if (existing !== undefined) return text.replace(existing, block);
  const separator = text && !text.endsWith("\n") ? "\n" : "";
  return `${text}${separator}${block}\n`;
}

export function removeManagedBlock(text: string): string {
  const existing = extractManagedBlock(text);
  if (existing === undefined) return text;
  const start = text.indexOf(existing);
  const end = start + existing.length;
  const before = text.slice(0, start);
  let after = text.slice(end);
  if (after.startsWith("\r\n")) after = after.slice(2);
  else if (after.startsWith("\n")) after = after.slice(1);
  return `${before}${after}`;
}

export async function backupOnce(
  projectRoot: string,
  brainDir: string,
  relativePath: string,
  backups: Record<string, string>,
): Promise<void> {
  if (backups[relativePath] || !(await exists(path.join(projectRoot, relativePath)))) return;
  await mkdir(brainDir, { recursive: true });
  const source = await safeResolve(projectRoot, relativePath);
  const stamp = new Date().toISOString().replace(/[:.]/g, "-");
  const backupRelative = path.posix.join("backups", stamp, `${relativePath.replace(/[\\/]/g, "__")}.bak`);
  const target = await safeResolve(brainDir, backupRelative);
  await mkdir(path.dirname(target), { recursive: true });
  await copyFile(source, target);
  backups[relativePath] = normalizeBackupPath(backupRelative);
}

function normalizeBackupPath(value: string): string {
  return value.replace(/\\/g, "/");
}

export async function writeManagedBlock(
  projectRoot: string,
  brainDir: string,
  relativePath: string,
  block: string,
  backups: Record<string, string>,
): Promise<string> {
  const target = await safeResolve(projectRoot, relativePath);
  let document: TextDocument = { text: "", bom: false, eol: "\n" };
  if (await exists(target)) {
    document = await readTextDocument(target);
    await backupOnce(projectRoot, brainDir, relativePath, backups);
  }
  document.text = upsertManagedBlock(document.text, block);
  await writeTextDocument(target, document);
  return sha256(block);
}

export async function deleteManagedBlock(
  projectRoot: string,
  brainDir: string,
  relativePath: string,
  backups: Record<string, string>,
): Promise<void> {
  const target = await safeResolve(projectRoot, relativePath);
  if (!(await exists(target))) return;
  const document = await readTextDocument(target);
  if (extractManagedBlock(document.text) === undefined) return;
  await backupOnce(projectRoot, brainDir, relativePath, backups);
  document.text = removeManagedBlock(document.text);
  if (!document.text && !backups[relativePath]) await rm(target, { force: true });
  else await writeTextDocument(target, document);
}

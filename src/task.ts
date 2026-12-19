import { randomUUID } from "node:crypto";
import path from "node:path";
import { EXIT } from "./constants.js";
import { contextAtom } from "./context.js";
import { BrainError } from "./errors.js";
import { readJsonIfExists, writeJson } from "./fs-safe.js";
import type { TaskPlanStatus, TaskRecord, VerificationItem } from "./types.js";

const taskPath = (brainDir: string): string => path.join(brainDir, "state", "task.json");
const MAX_PLAN_STEPS = 20;
const MAX_PLAN_STEP_CHARS = 200;

export async function loadTask(brainDir: string): Promise<TaskRecord | undefined> {
  return readJsonIfExists<TaskRecord>(taskPath(brainDir));
}

export async function saveTask(brainDir: string, task: TaskRecord): Promise<void> {
  task.updatedAt = new Date().toISOString();
  await writeJson(taskPath(brainDir), task);
}

export async function startTask(
  brainDir: string,
  input: { goal: string; scope?: string[]; acceptanceCriteria?: string[]; mutation?: boolean },
): Promise<TaskRecord> {
  if (!input.goal.trim()) throw new BrainError("Task goal is required / Cần mục tiêu task", EXIT.INVALID);
  const current = await loadTask(brainDir);
  if (current && current.status !== "complete") throw new BrainError(`Task ${current.id} is unfinished; complete or clear it first`, EXIT.POLICY);
  const now = new Date().toISOString();
  const task: TaskRecord = {
    version: 1,
    id: `task-${randomUUID().slice(0, 8)}`,
    goal: input.goal.trim(),
    scope: input.scope?.filter(Boolean) ?? [],
    acceptanceCriteria: input.acceptanceCriteria?.filter(Boolean) ?? [],
    mutation: input.mutation ?? true,
    status: "active",
    plan: [],
    verification: (input.acceptanceCriteria ?? []).filter(Boolean).map((check) => ({
      check,
      result: "pending",
      updatedAt: now,
    })),
    stopContinuations: 0,
    createdAt: now,
    updatedAt: now,
  };
  await saveTask(brainDir, task);
  return task;
}

function normalizePlanSteps(input: string[]): string[] {
  const steps = input.map((step) => step.trim()).filter(Boolean);
  if (steps.length === 0) throw new BrainError("Plan requires at least one step", EXIT.INVALID);
  if (steps.length > MAX_PLAN_STEPS) throw new BrainError(`Plan may contain at most ${MAX_PLAN_STEPS} steps`, EXIT.INVALID);
  if (steps.some((step) => step.length > MAX_PLAN_STEP_CHARS)) {
    throw new BrainError(`Plan steps may contain at most ${MAX_PLAN_STEP_CHARS} characters`, EXIT.INVALID);
  }
  if (new Set(steps).size !== steps.length) throw new BrainError("Plan steps must be unique", EXIT.INVALID);
  return steps;
}

export async function setTaskPlan(brainDir: string, input: string[]): Promise<TaskRecord> {
  const task = await requireTask(brainDir);
  if (task.status === "complete") throw new BrainError("Completed task cannot be changed", EXIT.POLICY);
  const steps = normalizePlanSteps(input);
  const previous = new Map((task.plan ?? []).map((item) => [item.step, item]));
  const now = new Date().toISOString();
  let activeSeen = false;
  task.plan = steps.map((step) => {
    const prior = previous.get(step);
    let status: TaskPlanStatus = prior?.status ?? "pending";
    if (status === "in_progress") {
      if (activeSeen) status = "pending";
      activeSeen = true;
    }
    return { step, status, updatedAt: prior?.updatedAt ?? now };
  });
  await saveTask(brainDir, task);
  return task;
}

export async function updateTaskPlanStep(
  brainDir: string,
  step: string,
  status: TaskPlanStatus,
): Promise<TaskRecord> {
  const task = await requireTask(brainDir);
  if (task.status === "complete") throw new BrainError("Completed task cannot be changed", EXIT.POLICY);
  if (!(["pending", "in_progress", "completed"] as const).includes(status)) {
    throw new BrainError("Plan step status must be pending, in_progress, or completed", EXIT.INVALID);
  }
  const target = step.trim();
  const plan = task.plan ?? [];
  const item = plan.find((candidate) => candidate.step === target);
  if (!item) throw new BrainError(`Plan step not found: ${target || "(empty)"}`, EXIT.INVALID);
  const now = new Date().toISOString();
  if (status === "in_progress") {
    for (const candidate of plan) {
      if (candidate !== item && candidate.status === "in_progress") {
        candidate.status = "pending";
        candidate.updatedAt = now;
      }
    }
  }
  item.status = status;
  item.updatedAt = now;
  task.plan = plan;
  await saveTask(brainDir, task);
  return task;
}

export function compactTask(task: TaskRecord): string {
  const plan = task.plan ?? [];
  const completed = plan.filter((item) => item.status === "completed").length;
  const current = plan.find((item) => item.status === "in_progress");
  const next = plan.find((item) => item.status === "pending");
  const passed = task.verification.filter((item) => item.result === "pass").length;
  const failed = task.verification.filter((item) => item.result === "fail").length;
  const parts = [
    `id=${contextAtom(task.id, 40)}`,
    `status=${task.status}`,
    `mutation=${task.mutation}`,
    `goal=${contextAtom(task.goal)}`,
  ];
  if (task.scope.length) parts.push(`scope=[${task.scope.map((item) => contextAtom(item, 120)).join(", ")}]`);
  if (plan.length) parts.push(`plan=${completed}/${plan.length} completed`);
  if (current) parts.push(`current=${contextAtom(current.step, MAX_PLAN_STEP_CHARS)}`);
  if (next) parts.push(`next=${contextAtom(next.step, MAX_PLAN_STEP_CHARS)}`);
  if (task.verification.length) parts.push(`verification=${passed} pass, ${failed} fail, ${task.verification.length - passed - failed} pending`);
  if (task.blocker) parts.push(`blocker=${contextAtom(task.blocker)}`);
  return `Task data: ${parts.join("; ")}.`;
}

export async function checkpointTask(
  brainDir: string,
  check: string,
  result: VerificationItem["result"],
  evidence?: string,
): Promise<TaskRecord> {
  const task = await requireTask(brainDir);
  if (task.status === "complete") throw new BrainError("Completed task cannot be changed", EXIT.POLICY);
  if (!check.trim()) throw new BrainError("Checkpoint name is required", EXIT.INVALID);
  if (!(["pending", "pass", "fail"] as const).includes(result)) throw new BrainError("Checkpoint result must be pending, pass, or fail", EXIT.INVALID);
  const now = new Date().toISOString();
  const current = task.verification.find((item) => item.check === check);
  if (current) {
    current.result = result;
    current.updatedAt = now;
    if (evidence) current.evidence = evidence;
  } else {
    const item: VerificationItem = { check, result, updatedAt: now };
    if (evidence) item.evidence = evidence;
    task.verification.push(item);
  }
  if (task.status === "blocked") {
    task.status = "active";
    delete task.blocker;
    task.stopContinuations = 0;
  }
  await saveTask(brainDir, task);
  return task;
}

export function isTaskVerified(task: TaskRecord): boolean {
  if ((task.plan ?? []).some((item) => item.status !== "completed")) return false;
  if (!task.mutation) return task.verification.every((item) => item.result !== "fail");
  return task.verification.length > 0 && task.verification.every((item) => item.result === "pass");
}

export async function completeTask(brainDir: string): Promise<TaskRecord> {
  const task = await requireTask(brainDir);
  if (!isTaskVerified(task)) {
    throw new BrainError("Task is not verified; record passing evidence first / Task chưa được kiểm chứng", EXIT.POLICY);
  }
  task.status = "complete";
  task.completedAt = new Date().toISOString();
  delete task.blocker;
  await saveTask(brainDir, task);
  return task;
}

export async function blockTask(brainDir: string, blocker: string): Promise<TaskRecord> {
  const task = await requireTask(brainDir);
  if (task.status === "complete") throw new BrainError("Completed task cannot be blocked", EXIT.POLICY);
  if (!blocker.trim()) throw new BrainError("Blocker is required", EXIT.INVALID);
  task.status = "blocked";
  task.blocker = blocker.trim();
  await saveTask(brainDir, task);
  return task;
}

export async function resumeTask(brainDir: string): Promise<TaskRecord> {
  const task = await requireTask(brainDir);
  if (task.status === "complete") throw new BrainError("Completed task cannot be resumed", EXIT.POLICY);
  task.status = "active";
  task.stopContinuations = 0;
  delete task.blocker;
  await saveTask(brainDir, task);
  return task;
}

export async function clearTask(brainDir: string): Promise<void> {
  const { rm } = await import("node:fs/promises");
  await rm(taskPath(brainDir), { force: true });
}

export async function requireTask(brainDir: string): Promise<TaskRecord> {
  const task = await loadTask(brainDir);
  if (!task) throw new BrainError("No task record / Chưa có task", EXIT.INVALID);
  return task;
}

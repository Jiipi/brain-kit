export type Host = "codex" | "claude" | "antigravity";
export type PackName =
  | "context-intelligence"
  | "web-ui"
  | "security"
  | "release"
  | "integrations"
  | "personal-context";

export interface BrainConfig {
  version: 1;
  hosts: Host[];
  guardedMode: boolean;
  requireMutationTask: boolean;
  coreSkills: string[];
  packs: Record<PackName, boolean>;
  memory: {
    mode: "hybrid" | "local" | "shared";
    searchLimit: number;
  };
  personalContext: {
    catalogMaxChars: number;
    searchLimit: number;
    excerptMaxChars: number;
  };
  context: {
    alwaysOnMaxBytes: number;
    sessionMaxChars: number;
  };
  stopGate: {
    enabled: boolean;
    maxContinuations: number;
  };
}

export interface OwnedOutput {
  path: string;
  hash: string;
  kind: "generated-skill" | "generated-file";
}

export interface OwnedBlock {
  path: string;
  hash: string;
  marker: string;
}

export interface OwnedHook {
  path: string;
  host: Host;
  hash: string;
}

export interface InstallManifest {
  version: 1;
  generatedAt: string;
  outputs: OwnedOutput[];
  blocks: OwnedBlock[];
  hooks: OwnedHook[];
  backups: Record<string, string>;
}

export type TaskStatus = "active" | "blocked" | "complete";
export type TaskPlanStatus = "pending" | "in_progress" | "completed";
export interface TaskPlanItem {
  step: string;
  status: TaskPlanStatus;
  updatedAt: string;
}

export interface VerificationItem {
  check: string;
  result: "pending" | "pass" | "fail";
  evidence?: string;
  updatedAt: string;
}

export interface TaskRecord {
  version: 1;
  id: string;
  goal: string;
  scope: string[];
  acceptanceCriteria: string[];
  mutation: boolean;
  status: TaskStatus;
  plan?: TaskPlanItem[];
  verification: VerificationItem[];
  blocker?: string;
  stopContinuations: number;
  createdAt: string;
  updatedAt: string;
  completedAt?: string;
}

export type MemoryScope = "local" | "shared";
export interface MemoryRecord {
  version: 1;
  id: string;
  title: string;
  body: string;
  scope: MemoryScope;
  tags: string[];
  status: "active" | "superseded" | "forgotten";
  supersedes?: string;
  supersededBy?: string;
  createdAt: string;
  updatedAt: string;
}

export interface RepoProfile {
  version: 1;
  fingerprint: string;
  generatedAt: string;
  root: string;
  manifests: string[];
  languages: Record<string, number>;
  scripts: Record<string, string>;
  suggestedChecks: string[];
  tools?: string[];
  instructions: string[];
  git: {
    available: boolean;
    branch?: string;
    dirty?: boolean;
  };
}

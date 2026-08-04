// ---------- Enums (must match backend entity enums exactly) ----------

export type ProjectStatus =
  | "PLANNED"
  | "IN_PROGRESS"
  | "ON_HOLD"
  | "COMPLETED"
  | "CANCELLED";

export type ProjectPriority = "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";

export type TaskStatus = "TODO" | "IN_PROGRESS" | "BLOCKED" | "COMPLETED";

export type TaskPriority = "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";

export type MilestoneStatus =
  | "NOT_STARTED"
  | "IN_PROGRESS"
  | "COMPLETED"
  | "DELAYED";

export type DependencyType = "FINISH_TO_START";

export type BlockerSeverity = "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";

export type BlockerStatus = "OPEN" | "RESOLVED";

// ---------- Project ----------

export interface Project {
  id: number;
  projectName: string;
  description: string | null;
  projectManagerId: number;
  status: ProjectStatus;
  priority: ProjectPriority;
  startDate: string;
  plannedEndDate: string;
  actualEndDate: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ProjectRequest {
  projectName: string;
  description?: string;
  projectManagerId: number;
  status: ProjectStatus;
  priority: ProjectPriority;
  startDate: string;
  plannedEndDate: string;
}

// ---------- Task ----------

export interface Task {
  id: number;
  taskName: string;
  description: string | null;
  projectId: number;
  assigneeId: number;
  status: TaskStatus;
  priority: TaskPriority;
  startDate: string | null;
  dueDate: string;
  completionDate: string | null;
  progressPercentage: number;
  createdAt: string;
  updatedAt: string;
}

export interface TaskRequest {
  taskName: string;
  description?: string;
  projectId: number;
  assigneeId: number;
  status: TaskStatus;
  priority: TaskPriority;
  startDate?: string;
  dueDate: string;
  progressPercentage?: number;
}

// ---------- Milestone ----------

export interface Milestone {
  id: number;
  milestoneName: string;
  description: string | null;
  targetDate: string;
  status: MilestoneStatus;
  projectId: number;
  createdAt: string;
  updatedAt: string;
}

export interface CreateMilestoneRequest {
  milestoneName: string;
  description?: string;
  targetDate: string;
  status: MilestoneStatus;
}

export interface UpdateMilestoneRequest extends CreateMilestoneRequest {}

// ---------- Task Dependency ----------

export interface TaskDependency {
  id: number;
  sourceTaskId: number;
  sourceTaskName: string;
  dependentTaskId: number;
  dependentTaskName: string;
  dependencyType: DependencyType;
  createdAt: string;
}

export interface CreateTaskDependencyRequest {
  sourceTaskId: number;
  dependentTaskId: number;
  dependencyType: DependencyType;
}

// ---------- Blocker ----------

export interface Blocker {
  id: number;
  taskId: number;
  taskName: string;
  projectId: number;
  description: string;
  severity: BlockerSeverity;
  status: BlockerStatus;
  raisedByUserId: number;
  raisedAt: string;
  resolvedAt: string | null;
  ageInDays: number;
  aging: boolean;
}

export interface CreateBlockerRequest {
  description: string;
  severity: BlockerSeverity;
  raisedByUserId: number;
}

// ---------- Critical Path ----------

export interface TaskSchedule {
  taskId: number;
  taskName: string;
  durationDays: number;
  earliestStartDay: number;
  earliestFinishDay: number;
  latestStartDay: number;
  latestFinishDay: number;
  slackDays: number;
  critical: boolean;
}

export interface CriticalPathResponse {
  projectId: number;
  projectDurationDays: number;
  projectedFinishDate: string | null;
  criticalTaskIds: number[];
  taskSchedule: TaskSchedule[];
}

// ---------- Shared API error shape (from GlobalExceptionHandler) ----------

export interface ApiErrorResponse {
  timestamp: string;
  status: number;
  error: string;
  message: string | Record<string, string>;
}

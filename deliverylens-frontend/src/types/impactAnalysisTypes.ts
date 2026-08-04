// ---------- Enums ----------

export type ChangeRequestStatus =
  | "SUBMITTED"
  | "ASSESSED"
  | "APPROVED"
  | "REJECTED";

// ---------- Delay Impact ----------

export interface DelayImpact {
  id: number;
  projectId: number;
  delayedTaskId: number;
  delayDays: number;
  affectedTaskIds: number[];
  estimatedScheduleImpactDays: number;
  criticalPathAffected: boolean;
  highImpact: boolean;
  impactSummary: string;
  analyzedByUserId: number;
  analyzedAt: string;
}

export interface AnalyzeDelayImpactRequest {
  projectId: number;
  delayedTaskId: number;
  delayDays: number;
  analyzedByUserId: number;
}

// ---------- Change Request ----------

export interface ChangeRequest {
  id: number;
  projectId: number;
  title: string;
  description: string;
  status: ChangeRequestStatus;
  estimatedEffortHours: number | null;
  estimatedScheduleImpactDays: number | null;
  criticalPathAffected: boolean | null;
  highImpact: boolean | null;
  submittedByUserId: number;
  assessedByUserId: number | null;
  decidedByUserId: number | null;
  decisionDate: string | null;
  assessmentSummary: string | null;
  decisionComment: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateChangeRequestRequest {
  projectId: number;
  title: string;
  description: string;
  submittedByUserId: number;
}

export interface AssessChangeRequestRequest {
  estimatedEffortHours: number;
  estimatedScheduleImpactDays: number;
  criticalPathAffected: boolean;
  assessmentSummary: string;
  assessedByUserId: number;
}

export interface ChangeRequestDecisionRequest {
  status: "APPROVED" | "REJECTED";
  decidedByUserId: number;
  decisionComment?: string;
}

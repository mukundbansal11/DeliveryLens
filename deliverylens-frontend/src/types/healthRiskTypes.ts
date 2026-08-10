export type HealthStatus =
  | "GREEN"
  | "YELLOW"
  | "RED";

export interface CategoryDeductions {
  taskScheduleDeduction: number;
  blockerDeduction: number;
  criticalPathDeduction: number;
  delayImpactDeduction: number;
  totalDeduction: number;
}

export interface RiskFactor {
  title: string;
  severity: "CRITICAL" | "HIGH" | "MEDIUM" | "LOW";
  impactDescription: string;
  sourceCategory: string;
  rankScore: number;
}

export interface HealthRisk {
  projectId: number;
  healthScore: number;
  healthStatus: HealthStatus;
  categoryDeductions?: CategoryDeductions;
  riskFactors?: RiskFactor[];
}

export interface ProjectHealthHistory {
  projectId: number;
  healthScore: number;
  healthStatus: HealthStatus;
}
export type HealthStatus =
  | "GREEN"
  | "YELLOW"
  | "RED";

export interface HealthRisk {
  projectId: number;
  healthScore: number;
  healthStatus: HealthStatus;
}

export interface ProjectHealthHistory {
  projectId: number;
  healthScore: number;
  healthStatus: HealthStatus;
}
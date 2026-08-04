export interface GenerateInsightRequest {
  projectId: number;
}

export interface AiInsight {
  projectId: number;
  healthScore: number;
  healthStatus: string;
  explanation: string;
  recommendation: string;
  fallbackUsed: boolean;
}
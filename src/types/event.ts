export type RiskLevel = "LOW" | "MEDIUM" | "HIGH";

export interface IAMEvent {
  user: string;
  action: string;
  riskLevel: RiskLevel;
  alerts: string[];
  time: string;
  id?: string;
}

export interface AnalysisResponse {
  user: string;
  action: string;
  riskLevel: RiskLevel;
  alerts: string[];
  time: string;
}

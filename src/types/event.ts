export type RiskLevel = "LOW" | "MEDIUM" | "HIGH";
export type CloudProvider = "AWS" | "Azure" | "GCP";
export type CloudRegion = string;

export interface IAMEvent {
  user: string;
  action: string;
  riskLevel: RiskLevel;
  alerts: string[];
  time: string;
  id?: string;
  cloudProvider?: CloudProvider;
  region?: CloudRegion;
  sourceIP?: string;
  resourceId?: string;
}

export interface AnalysisResponse {
  user: string;
  action: string;
  riskLevel: RiskLevel;
  alerts: string[];
  time: string;
  cloudProvider?: CloudProvider;
  region?: CloudRegion;
  sourceIP?: string;
  resourceId?: string;
}

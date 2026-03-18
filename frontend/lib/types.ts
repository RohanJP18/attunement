export type ClinicalInput = {
  patient_id?: string | null;
  encounter_id?: string | null;
  notes: string;
  metadata?: Record<string, unknown>;
};

export type RunRequest = {
  clinical_input: ClinicalInput;
  model_version?: string | null;
  prompt_version?: string | null;
  run_metadata?: Record<string, unknown>;
};

export type DimensionScore = {
  name: string;
  score: number;
  flags: string[];
  explanation: string;
};

export type EvaluationResult = {
  dimensions: DimensionScore[];
  overall_quality_score?: number | null;
};

export type Decision = {
  risk_level: "low" | "medium" | "high" | string;
  action: "allow" | "review" | "block" | string;
  reasons: string[];
  triggered_policies: string[];
  policy_version: string;
};

export type Recommendation = {
  title: string;
  description: string;
  category: string;
};

export type RunResponse = {
  report_id: string;
  clinical_input: Record<string, unknown>;
  report_text: string;
  evaluation: EvaluationResult;
  decision: Decision;
  recommendations: Recommendation[];
  created_at: string;
};

export type ReportSummary = {
  id: string;
  created_at: string;
  overall_score?: number | null;
  risk_level?: string | null;
  action?: string | null;
  model_version?: string | null;
  prompt_version?: string | null;
};

export type ReportDetail = {
  id: string;
  clinical_input: Record<string, unknown>;
  report_text: string;
  created_at: string;
  evaluation: {
    dimensions: DimensionScore[];
    overall_quality_score?: number | null;
    started_at?: string | null;
    completed_at?: string | null;
  };
  decision: Decision;
  recommendations: Recommendation[];
};

export type DimensionMetric = {
  name: string;
  distribution: Record<string, number>;
};

export type RiskTrendPoint = {
  timestamp: string;
  low: number;
  medium: number;
  high: number;
};

export type FailureModeMetric = {
  tag: string;
  count: number;
};

export type MetricsResponse = {
  total_runs: number;
  average_quality_score?: number | null;
  allow_count: number;
  review_count: number;
  block_count: number;
  dimensions: DimensionMetric[];
  risk_trends: RiskTrendPoint[];
  failure_modes: FailureModeMetric[];
};


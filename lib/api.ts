export const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export type RiskFactorItem = string | Record<string, unknown>;

export interface ExtractedReportData {
  name?: string;
  age?: number | string;
  gender?: string;
  glucose?: number | string;
  [key: string]: unknown;
}

export interface AnalysisRequest {
  name: string;
  age: number;
  gender: string;
  glucose: number;
  weight_kg: number;
  height_cm: number;
  systolic_bp: number;
  diastolic_bp: number;
  is_smoker: boolean;
  had_stroke_history?: boolean;
  has_heart_disease?: boolean;
  has_diabetes_history?: boolean;
  has_hypertension_history?: boolean;
  family_history_diabetes?: boolean;
  family_history_hypertension?: boolean;
  family_history_stroke?: boolean;
  physical_activity_level?: string;
  sleep_duration?: number;
  stress_score?: number;
  salt_intake_level?: string;
}

export interface AnalysisResponse {
  name: string;
  bmi: number;
  bp_status: string;
  diabetes_risk: string;
  stroke_probability: number;
  ai_recommendation: string;
  top_risk_factors: RiskFactorItem[];
  risk_factors: RiskFactorItem[];
  results: Record<string, unknown>;
  [key: string]: unknown;
}

export interface ChatRequest {
  message: string;
  patient_name?: string;
  glucose?: number;
  bp_status?: string;
  bmi?: number;
  risk_summary?: string;
}

export interface ReportRequest {
  name: string;
  age?: number;
  gender?: string;
  glucose?: number;
  bmi: number;
  bp_status?: string;
  weight_kg?: number;
  height_cm?: number;
  systolic_bp?: number;
  diastolic_bp?: number;
  physical_activity_level?: string;
  salt_intake_level?: string;
  sleep_duration?: number;
  stress_score?: number;
  is_smoker?: boolean;
  had_stroke_history?: boolean;
  has_heart_disease?: boolean;
  has_diabetes_history?: boolean;
  has_hypertension_history?: boolean;
  family_history_diabetes?: boolean;
  family_history_hypertension?: boolean;
  family_history_stroke?: boolean;
  input_summary?: Record<string, unknown>;
  processing_notes?: string[];
  results: Record<string, unknown>;
  ai_recommendation: string;
  input_parameters?: Record<string, unknown>;
  disease_breakdown?: Record<string, unknown>;
}

export const api = {
  healthCheck: async () => {
    const res = await fetch(`${API_BASE_URL}/health`);
    if (!res.ok) throw new Error("Backend is offline");
    return res.json();
  },

  extractReport: async (file: File) => {
    const formData = new FormData();
    formData.append("file", file);
    const res = await fetch(`${API_BASE_URL}/extract-report`, {
      method: "POST",
      body: formData,
    });
    if (!res.ok) throw new Error("Failed to extract report");
    return res.json();
  },

  extractImageReport: async (file: File) => {
    const formData = new FormData();
    formData.append("file", file);
    const res = await fetch(`${API_BASE_URL}/extract-image-report`, {
      method: "POST",
      body: formData,
    });
    if (!res.ok) throw new Error("Failed to extract image report");
    return res.json();
  },

  analyzeHealth: async (data: AnalysisRequest): Promise<AnalysisResponse> => {
    const res = await fetch(`${API_BASE_URL}/analyze`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error("Failed to analyze health");
    return res.json();
  },

  chat: async (data: ChatRequest) => {
    const res = await fetch(`${API_BASE_URL}/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error("Chat request failed");
    return res.json();
  },

  generateReport: async (data: ReportRequest) => {
    const res = await fetch(`${API_BASE_URL}/generate-report`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error("Failed to generate report");
    return res.json();
  },
};

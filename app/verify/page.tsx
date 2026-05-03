"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useStore } from "@/store/useStore";
import { api, AnalysisRequest } from "@/lib/api";
import { Activity, ArrowRight, Loader2, Check } from "lucide-react";

export default function VerifyPage() {
  const router = useRouter();
  const { extractedData, setAnalysisResult, setClinicalInputs } = useStore();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Fallback to empty if not navigated via upload
  useEffect(() => {
    if (!extractedData) {
      // For testing without upload, uncomment next line or redirect
      // router.push("/upload");
    }
  }, [extractedData, router]);

  const [formData, setFormData] = useState({
    weight_kg: "",
    height_cm: "",
    systolic_bp: "",
    diastolic_bp: "",
    sleep_duration: "7",
    stress_score: "5",
    is_smoker: false,
    physical_activity_level: "Moderate",
    salt_intake_level: "Moderate",
    family_history_diabetes: false,
    family_history_hypertension: false,
    family_history_stroke: false,
    has_heart_disease: false,
    has_diabetes_history: false,
    has_hypertension_history: false,
    had_stroke_history: false,
  });

  type FamilyHistoryKey =
    | "family_history_diabetes"
    | "family_history_hypertension"
    | "family_history_stroke";
  type ExistingConditionKey =
    | "has_heart_disease"
    | "has_diabetes_history"
    | "has_hypertension_history"
    | "had_stroke_history";
  const familyHistoryKeys: Array<{ label: string; key: FamilyHistoryKey }> = [
    { label: "diabetes", key: "family_history_diabetes" },
    { label: "hypertension", key: "family_history_hypertension" },
    { label: "stroke", key: "family_history_stroke" },
  ];
  const existingConditionKeys: Array<{ label: string; key: ExistingConditionKey }> = [
    { label: "heart disease", key: "has_heart_disease" },
    { label: "diabetes", key: "has_diabetes_history" },
    { label: "hypertension", key: "has_hypertension_history" },
    { label: "stroke", key: "had_stroke_history" },
  ];

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    const val = type === "checkbox" ? (e.target as HTMLInputElement).checked : value;
    setFormData((prev) => ({ ...prev, [name]: val }));
  };

  const handleAnalyze = async () => {
    if (!formData.weight_kg || !formData.height_cm || !formData.systolic_bp || !formData.diastolic_bp) {
      setError("Please fill in all physical vitals and blood pressure fields.");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const payload: AnalysisRequest = {
        name: extractedData?.name || "Guest",
        age: Number(extractedData?.age) || 30,
        gender: extractedData?.gender || "Unknown",
        glucose: Number(extractedData?.glucose) || 100,
        weight_kg: Number(formData.weight_kg),
        height_cm: Number(formData.height_cm),
        systolic_bp: Number(formData.systolic_bp),
        diastolic_bp: Number(formData.diastolic_bp),
        is_smoker: formData.is_smoker,
        physical_activity_level: formData.physical_activity_level,
        sleep_duration: Number(formData.sleep_duration),
        stress_score: Number(formData.stress_score),
        salt_intake_level: formData.salt_intake_level,
        family_history_diabetes: formData.family_history_diabetes,
        family_history_hypertension: formData.family_history_hypertension,
        family_history_stroke: formData.family_history_stroke,
        has_heart_disease: formData.has_heart_disease,
        has_diabetes_history: formData.has_diabetes_history,
        has_hypertension_history: formData.has_hypertension_history,
        had_stroke_history: formData.had_stroke_history,
      };

      const result = await api.analyzeHealth(payload);
      setAnalysisResult(result);
      setClinicalInputs({
        weight_kg: Number(formData.weight_kg),
        height_cm: Number(formData.height_cm),
        systolic_bp: Number(formData.systolic_bp),
        diastolic_bp: Number(formData.diastolic_bp),
        sleep_duration: Number(formData.sleep_duration),
        stress_score: Number(formData.stress_score),
        is_smoker: formData.is_smoker,
        physical_activity_level: formData.physical_activity_level,
        salt_intake_level: formData.salt_intake_level,
        family_history_diabetes: formData.family_history_diabetes,
        family_history_hypertension: formData.family_history_hypertension,
        family_history_stroke: formData.family_history_stroke,
        has_heart_disease: formData.has_heart_disease,
        has_diabetes_history: formData.has_diabetes_history,
        has_hypertension_history: formData.has_hypertension_history,
        had_stroke_history: formData.had_stroke_history,
      });
      router.push("/results");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to analyze health data.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative flex flex-col items-center justify-center p-4 sm:p-8 flex-1 w-full min-h-[calc(100vh-130px)] overflow-hidden">
      {/* Orb glows */}
      <div className="absolute top-1/4 left-1/4 w-[400px] h-[400px] bg-[rgba(160,80,255,0.25)] rounded-full blur-[100px] pointer-events-none fixed" />
      <div className="absolute bottom-1/4 right-1/4 w-[500px] h-[500px] bg-[rgba(200,160,255,0.15)] rounded-full blur-[120px] pointer-events-none fixed" />

      <div className="relative z-10 max-w-2xl w-full flex flex-col gap-6">
        
        <div className="text-center mb-4">
          <h1 className="text-3xl font-bold text-text-primary">Verify Clinical Data</h1>
          <p className="text-text-muted mt-2">
            Confirm extracted data and complete missing clinical inputs for a comprehensive risk analysis.
          </p>
        </div>

        {/* Extracted Data Card */}
        <div className="panel-glass rounded-2xl p-6 border-brand/40">
          <div className="flex items-center gap-3 mb-4">
            <Check className="w-6 h-6 text-emerald-400" />
            <h2 className="text-xl font-semibold text-text-primary">Extracted from Report</h2>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 bg-surface-focus p-4 rounded-xl border border-border-default">
            <div>
              <p className="text-xs text-text-muted">Patient</p>
              <p className="font-medium text-text-primary truncate">{extractedData?.name || "N/A"}</p>
            </div>
            <div>
              <p className="text-xs text-text-muted">Glucose (RBS)</p>
              <p className="font-medium text-brand">{extractedData?.glucose || "N/A"} <span className="text-xs">mg/dL</span></p>
            </div>
            <div>
              <p className="text-xs text-text-muted">Age</p>
              <p className="font-medium text-text-primary">{extractedData?.age || "N/A"} <span className="text-xs">yrs</span></p>
            </div>
            <div>
              <p className="text-xs text-text-muted">Gender</p>
              <p className="font-medium text-text-primary capitalize">{extractedData?.gender || "N/A"}</p>
            </div>
          </div>
        </div>

        {/* Clinical Inputs Form */}
        <div className="panel-glass rounded-2xl p-6 sm:p-8 space-y-8">
          
          {/* Vitals & BP */}
          <div>
            <h3 className="text-lg font-semibold text-text-primary mb-4 flex items-center gap-2">
              <Activity className="w-5 h-5 text-brand" /> Physical Vitals & Blood Pressure
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-sm text-text-muted">Weight (kg)</label>
                <input type="number" name="weight_kg" value={formData.weight_kg} onChange={handleChange} className="field-surface w-full rounded-xl p-3 transition-all" placeholder="70" />
              </div>
              <div className="space-y-1">
                <label className="text-sm text-text-muted">Height (cm)</label>
                <input type="number" name="height_cm" value={formData.height_cm} onChange={handleChange} className="field-surface w-full rounded-xl p-3 transition-all" placeholder="175" />
              </div>
              <div className="space-y-1">
                <label className="text-sm text-text-muted">Systolic BP</label>
                <input type="number" name="systolic_bp" value={formData.systolic_bp} onChange={handleChange} className="field-surface w-full rounded-xl p-3 transition-all" placeholder="120" />
              </div>
              <div className="space-y-1">
                <label className="text-sm text-text-muted">Diastolic BP</label>
                <input type="number" name="diastolic_bp" value={formData.diastolic_bp} onChange={handleChange} className="field-surface w-full rounded-xl p-3 transition-all" placeholder="80" />
              </div>
            </div>
          </div>

          <hr className="border-border-default" />

          {/* Lifestyle */}
          <div>
            <h3 className="text-lg font-semibold text-text-primary mb-4 flex items-center gap-2">
              <Activity className="w-5 h-5 text-brand" /> Lifestyle Factors
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              
              <div className="space-y-1">
                <label className="text-sm text-text-muted">Physical Activity</label>
                <select name="physical_activity_level" value={formData.physical_activity_level} onChange={handleChange} className="field-surface w-full rounded-xl p-3">
                  <option className="select-option" value="Low">Low</option>
                  <option className="select-option" value="Moderate">Moderate</option>
                  <option className="select-option" value="High">High</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-sm text-text-muted">Salt Intake</label>
                <select name="salt_intake_level" value={formData.salt_intake_level} onChange={handleChange} className="field-surface w-full rounded-xl p-3">
                  <option className="select-option" value="Low">Low</option>
                  <option className="select-option" value="Moderate">Moderate</option>
                  <option className="select-option" value="High">High</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-sm text-text-muted">Sleep (hours)</label>
                <input type="number" name="sleep_duration" value={formData.sleep_duration} onChange={handleChange} className="field-surface w-full rounded-xl p-3" />
              </div>

              <div className="space-y-1">
                <label className="text-sm text-text-muted">Stress Score (1-10)</label>
                <input type="number" name="stress_score" value={formData.stress_score} onChange={handleChange} className="field-surface w-full rounded-xl p-3" min="1" max="10" />
              </div>

              <label className="flex items-center gap-3 p-3 bg-surface-focus border border-border-default rounded-xl cursor-pointer hover:border-brand/50 transition-colors">
                <input type="checkbox" name="is_smoker" checked={formData.is_smoker} onChange={handleChange} className="w-5 h-5 accent-brand" />
                <span className="text-text-primary">Currently Smokes</span>
              </label>

            </div>
          </div>

          <hr className="border-border-default" />

          {/* History */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
            <div>
              <h3 className="text-sm font-semibold text-text-muted mb-3 uppercase tracking-wider">Family History</h3>
              <div className="space-y-3">
                {familyHistoryKeys.map((item) => (
                  <label key={item.key} className="flex items-center justify-between p-2 hover:bg-surface-focus rounded-lg cursor-pointer transition-colors">
                    <span className="text-text-primary capitalize">{item.label}</span>
                    <input type="checkbox" name={item.key} checked={formData[item.key]} onChange={handleChange} className="w-5 h-5 accent-brand" />
                  </label>
                ))}
              </div>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-text-muted mb-3 uppercase tracking-wider">Existing Conditions</h3>
              <div className="space-y-3">
                {existingConditionKeys.map((item) => (
                  <label key={item.key} className="flex items-center justify-between p-2 hover:bg-surface-focus rounded-lg cursor-pointer transition-colors">
                    <span className="text-text-primary capitalize">{item.label}</span>
                    <input type="checkbox" name={item.key} checked={formData[item.key]} onChange={handleChange} className="w-5 h-5 accent-brand" />
                  </label>
                ))}
              </div>
            </div>
          </div>

          {error && (
            <div className="p-4 bg-badge-red-bg text-badge-red border border-[rgba(248,113,113,0.3)] rounded-xl text-sm">
              {error}
            </div>
          )}

          <button
            onClick={handleAnalyze}
            disabled={loading}
            className="w-full bg-gradient-to-r from-brand-dark to-brand hover:brightness-110 text-white py-4 rounded-xl font-bold transition-all shadow-[0_0_15px_rgba(160,80,255,0.4)] hover:shadow-[0_0_25px_rgba(160,80,255,0.6)] flex items-center justify-center gap-2 text-lg mt-4"
          >
            {loading ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" /> Analyzing Risk...
              </>
            ) : (
              <>
                Analyze Risk <ArrowRight className="w-5 h-5" />
              </>
            )}
          </button>

        </div>
      </div>
    </div>
  );
}

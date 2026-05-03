"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useStore } from "@/store/useStore";
import { Activity, Download, Home, CheckCircle2, Loader2, MessageSquareHeart } from "lucide-react";
import { api, ReportRequest } from "@/lib/api";

export default function ResultsPage() {
  const router = useRouter();
  const { analysisResult, extractedData, clinicalInputs } = useStore();
  const [downloading, setDownloading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!analysisResult) {
      // If there's no result, redirect back to upload or home
      // router.push("/upload");
    }
  }, [analysisResult, router]);

  const handleDownload = async () => {
    if (!analysisResult) return;
    setDownloading(true);
    setError(null);
    try {
      const payload: ReportRequest = {
        name: analysisResult.name,
        age: Number(extractedData?.age) || undefined,
        gender: extractedData?.gender || undefined,
        glucose: Number(extractedData?.glucose) || undefined,
        bmi: analysisResult.bmi,
        bp_status: analysisResult.bp_status,
        weight_kg: Number(clinicalInputs?.weight_kg) || undefined,
        height_cm: Number(clinicalInputs?.height_cm) || undefined,
        systolic_bp: Number(clinicalInputs?.systolic_bp) || undefined,
        diastolic_bp: Number(clinicalInputs?.diastolic_bp) || undefined,
        physical_activity_level: typeof clinicalInputs?.physical_activity_level === "string" ? clinicalInputs.physical_activity_level : undefined,
        salt_intake_level: typeof clinicalInputs?.salt_intake_level === "string" ? clinicalInputs.salt_intake_level : undefined,
        sleep_duration: Number(clinicalInputs?.sleep_duration) || undefined,
        stress_score: Number(clinicalInputs?.stress_score) || undefined,
        is_smoker: Boolean(clinicalInputs?.is_smoker),
        had_stroke_history: Boolean(clinicalInputs?.had_stroke_history),
        has_heart_disease: Boolean(clinicalInputs?.has_heart_disease),
        has_diabetes_history: Boolean(clinicalInputs?.has_diabetes_history),
        has_hypertension_history: Boolean(clinicalInputs?.has_hypertension_history),
        family_history_diabetes: Boolean(clinicalInputs?.family_history_diabetes),
        family_history_hypertension: Boolean(clinicalInputs?.family_history_hypertension),
        family_history_stroke: Boolean(clinicalInputs?.family_history_stroke),
        input_summary:
          analysisResult.input_summary && typeof analysisResult.input_summary === "object"
            ? (analysisResult.input_summary as Record<string, unknown>)
            : undefined,
        processing_notes: Array.isArray(analysisResult.processing_notes)
          ? (analysisResult.processing_notes as string[])
          : undefined,
        results: analysisResult.results || analysisResult,
        ai_recommendation: analysisResult.ai_recommendation || "No specific recommendations available.",
      };

      const res = await api.generateReport(payload);
      if (res.download_path) {
        // Construct the full URL to the backend
        const baseUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";
        window.open(`${baseUrl}${res.download_path}`, "_blank");
      } else {
        throw new Error("Report URL not found in the response.");
      }
    } catch (err) {
      console.error(err);
      setError("Failed to generate the PDF report.");
    } finally {
      setDownloading(false);
    }
  };

  if (!analysisResult) {
    return (
      <div className="flex flex-col items-center justify-center flex-1 min-h-[calc(100vh-130px)]">
        <Loader2 className="w-8 h-8 animate-spin text-brand" />
        <p className="mt-4 text-text-muted">Loading your results...</p>
      </div>
    );
  }

  return (
    <div className="relative flex flex-col items-center justify-center p-4 sm:p-8 flex-1 w-full min-h-[calc(100vh-130px)] overflow-hidden">
      {/* Orb glows */}
      <div className="absolute top-1/4 left-1/4 w-[400px] h-[400px] bg-[rgba(160,80,255,0.25)] rounded-full blur-[100px] pointer-events-none fixed" />
      <div className="absolute bottom-1/4 right-1/4 w-[500px] h-[500px] bg-[rgba(200,160,255,0.15)] rounded-full blur-[120px] pointer-events-none fixed" />

      <div className="relative z-10 max-w-3xl w-full flex flex-col gap-6">
        
        <div className="text-center mb-4">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-[rgba(160,80,255,0.2)] mb-4 border-2 border-brand/50">
            <CheckCircle2 className="w-8 h-8 text-brand" />
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold text-text-primary">Analysis Complete!</h1>
          <p className="text-text-muted mt-2 text-lg">
            Your comprehensive health risk assessment is ready, {analysisResult.name}.
          </p>
        </div>

        {/* Results Summary Card */}
        <div className="panel-glass rounded-2xl p-6 sm:p-8 border-brand/40">
          <div className="flex items-center gap-2 mb-6 border-b border-border-default pb-4">
            <Activity className="w-6 h-6 text-brand" />
            <h2 className="text-xl font-bold text-text-primary">Health Summary</h2>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            <div className="bg-surface-focus p-4 rounded-xl border border-border-default flex flex-col items-center text-center">
              <span className="text-xs text-text-muted uppercase tracking-wider font-semibold mb-1">BMI</span>
              <span className="text-2xl font-bold text-text-primary">{analysisResult.bmi.toFixed(1)}</span>
            </div>
            <div className="bg-surface-focus p-4 rounded-xl border border-border-default flex flex-col items-center text-center">
              <span className="text-xs text-text-muted uppercase tracking-wider font-semibold mb-1">Blood Pressure</span>
              <span className={`text-sm font-bold mt-1 ${analysisResult.bp_status.includes("High") ? "text-badge-red" : "text-emerald-400"}`}>
                {analysisResult.bp_status}
              </span>
            </div>
            <div className="bg-surface-focus p-4 rounded-xl border border-border-default flex flex-col items-center text-center">
              <span className="text-xs text-text-muted uppercase tracking-wider font-semibold mb-1">Diabetes Risk</span>
              <span className={`text-sm font-bold mt-1 ${analysisResult.diabetes_risk === "High" ? "text-badge-red" : "text-emerald-400"}`}>
                {analysisResult.diabetes_risk || "Low"}
              </span>
            </div>
            <div className="bg-surface-focus p-4 rounded-xl border border-border-default flex flex-col items-center text-center">
              <span className="text-xs text-text-muted uppercase tracking-wider font-semibold mb-1">Stroke Risk</span>
              <span className="text-lg font-bold text-text-primary">{(analysisResult.stroke_probability * 100).toFixed(1)}%</span>
            </div>
          </div>

          <div className="rounded-xl border border-brand/30 bg-brand/10 p-5">
            <h3 className="text-sm font-bold text-brand uppercase tracking-wider mb-2">AI Recommendation</h3>
            <p className="text-text-primary text-sm leading-relaxed">
              {analysisResult.ai_recommendation || "Maintain a balanced diet, exercise regularly, and monitor your vitals."}
            </p>
          </div>
        </div>

        {error && (
          <div className="p-4 bg-badge-red-bg text-badge-red border border-[rgba(248,113,113,0.3)] rounded-xl text-center text-sm font-medium">
            {error}
          </div>
        )}

        {/* Action Buttons */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-2">
          <button
            onClick={handleDownload}
            disabled={downloading}
            className="btn-secondary flex items-center justify-center gap-2 rounded-xl px-6 py-4 font-bold transition-all"
          >
            {downloading ? <Loader2 className="w-5 h-5 animate-spin text-brand" /> : <Download className="w-5 h-5 text-brand" />}
            {downloading ? "Generating PDF..." : "Download Report"}
          </button>
          
          <button
            onClick={() => router.push("/chat")}
            className="flex items-center justify-center gap-2 py-4 px-6 rounded-xl font-bold bg-gradient-to-r from-brand-dark to-brand hover:brightness-110 text-white transition-all shadow-[0_0_15px_rgba(160,80,255,0.4)]"
          >
            <MessageSquareHeart className="w-5 h-5" /> Chat with AI
          </button>
        </div>

        <button
          onClick={() => router.push("/")}
          className="flex items-center justify-center gap-2 py-3 mt-4 text-text-muted hover:text-text-primary transition-colors font-medium"
        >
          <Home className="w-4 h-4" /> Return to Home Page
        </button>

      </div>
    </div>
  );
}

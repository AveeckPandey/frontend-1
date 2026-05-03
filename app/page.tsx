"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  Activity,
  ArrowRight,
  Brain,
  Download,
  Droplets,
  HeartPulse,
  Loader2,
  ShieldCheck,
  Upload,
} from "lucide-react";
import { useStore } from "@/store/useStore";
import { api, type ReportRequest } from "@/lib/api";

type RiskLevel = "Low" | "Moderate" | "High";

type DiseaseCard = {
  key: string;
  title: string;
  risk: RiskLevel;
  score?: string;
  icon: React.ReactNode;
  reasoning: string;
  factors: string[];
};

function composeExecutiveSummary(
  baseSummary: string | undefined,
  cards: DiseaseCard[],
  values: { systolic?: number; diastolic?: number }
) {
  const summary =
    baseSummary?.trim() ||
    "Clinical follow-up is recommended to review the risk findings in detail.";
  const normalizedSummary = summary.toLowerCase();
  const additions: string[] = [];

  const hypertensionCard = cards.find((card) => card.key === "hypertension");
  if (
    hypertensionCard?.risk === "High" &&
    !normalizedSummary.includes("hypertension") &&
    !normalizedSummary.includes("blood pressure")
  ) {
    const bpText =
      values.systolic && values.diastolic
        ? ` Your blood pressure reading of ${values.systolic}/${values.diastolic} mmHg is consistent with Stage 2 hypertension and should be treated as an urgent cardiovascular risk.`
        : " Your blood pressure status is consistent with Stage 2 hypertension and should be treated as an urgent cardiovascular risk.";
    additions.push(bpText);
  }

  const diabetesCard = cards.find((card) => card.key === "diabetes");
  if (
    diabetesCard?.risk === "High" &&
    !normalizedSummary.includes("diabetes") &&
    !normalizedSummary.includes("glucose")
  ) {
    additions.push(" Diabetes risk is also high and should be reviewed promptly with confirmatory testing and metabolic follow-up.");
  }

  const strokeCard = cards.find((card) => card.key === "stroke");
  if (
    strokeCard?.risk === "High" &&
    !normalizedSummary.includes("stroke")
  ) {
    additions.push(" Stroke risk is elevated as well, so blood pressure and vascular risk management should not be delayed.");
  }

  return `${summary}${additions.join("")}`;
}

function normalizeRisk(value: string | undefined): RiskLevel {
  const text = (value || "").toLowerCase();
  if (
    text.includes("high") ||
    text.includes("stage 2") ||
    text.includes("stage ii") ||
    text.includes("crisis")
  ) {
    return "High";
  }
  if (
    text.includes("moderate") ||
    text.includes("medium") ||
    text.includes("elevated") ||
    text.includes("stage 1") ||
    text.includes("stage i") ||
    text.includes("prehypertension")
  ) {
    return "Moderate";
  }
  return "Low";
}

function getRiskClasses(level: RiskLevel) {
  if (level === "High") {
    return "border-rose-500/25 bg-rose-500/10 text-rose-300";
  }
  if (level === "Moderate") {
    return "border-amber-500/25 bg-amber-500/10 text-amber-300";
  }
  return "border-emerald-500/25 bg-emerald-500/10 text-emerald-300";
}

function toNumber(value: unknown) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : undefined;
}

function readFactorLabels(value: unknown): string[] {
  if (!Array.isArray(value)) return [];

  return value
    .map((item) => {
      if (typeof item === "string") return item;
      if (item && typeof item === "object") {
        const record = item as Record<string, unknown>;
        const label =
          record.feature ||
          record.name ||
          record.factor ||
          record.parameter ||
          record.label;
        const impact = record.impact || record.value || record.contribution;
        if (typeof label === "string" && typeof impact === "number") {
          return `${label.replaceAll("_", " ")} (${impact > 0 ? "+" : ""}${impact.toFixed(2)})`;
        }
        if (typeof label === "string") {
          return label.replaceAll("_", " ");
        }
      }
      return null;
    })
    .filter((item): item is string => Boolean(item))
    .slice(0, 4);
}

function buildReasoning({
  disease,
  glucose,
  bmi,
  age,
  systolic,
  diastolic,
  smoker,
  familyHistory,
  risk,
}: {
  disease: "diabetes" | "stroke" | "hypertension";
  glucose?: number;
  bmi?: number;
  age?: number;
  systolic?: number;
  diastolic?: number;
  smoker?: boolean;
  familyHistory?: boolean;
  risk: RiskLevel;
}) {
  if (disease === "diabetes") {
    if (glucose && glucose >= 140) {
      if (bmi && bmi >= 30) {
        return "Your glucose level is above the normal range, and your BMI is also elevated, which together strongly increase your risk of developing diabetes.";
      }
      return "Your glucose level is above the normal range, which significantly increases your risk of developing diabetes.";
    }
    if (glucose && glucose >= 110) {
      if (bmi && bmi >= 27) {
        return "Your glucose level is trending above ideal levels and your BMI is elevated, suggesting a meaningful diabetes risk that should be monitored closely.";
      }
      return "Your glucose level is trending above ideal levels, suggesting moderate diabetes risk that should be monitored closely.";
    }
    if (bmi && bmi >= 30) {
      return "Your BMI is in a higher range, which can increase insulin resistance and diabetes risk over time.";
    }
    return risk === "Low"
      ? "Your current glucose and body metrics do not show strong signs of diabetes risk."
      : "Your current metabolic markers suggest some diabetes risk and should be reviewed with follow-up testing.";
  }

  if (disease === "stroke") {
    if ((systolic && systolic >= 140) || (diastolic && diastolic >= 90)) {
      return "Elevated blood pressure is one of the strongest contributors to stroke risk in your profile.";
    }
    if (smoker) {
      return "Smoking can damage blood vessels and substantially increase stroke risk when combined with other factors.";
    }
    if (age && age >= 55) {
      return "Age-related vascular changes can raise stroke risk, especially when paired with blood pressure or lifestyle risks.";
    }
    return risk === "Low"
      ? "Your current profile shows a relatively low short-term stroke risk."
      : "Your current cardiovascular profile suggests a meaningful stroke risk that deserves preventive attention.";
  }

  if ((systolic && systolic >= 140) || (diastolic && diastolic >= 90)) {
    return "Your blood pressure readings are above the healthy range, which is consistent with a higher hypertension risk.";
  }
  if (familyHistory) {
    return "Your family history may raise the likelihood of hypertension even when current readings are only mildly elevated.";
  }
  return risk === "Low"
    ? "Your blood pressure pattern currently looks stable and does not suggest a high hypertension burden."
    : "Your blood pressure and lifestyle pattern suggest you may be moving toward hypertension and should monitor regularly.";
}

export default function Home() {
  const { analysisResult, extractedData, clinicalInputs } = useStore();
  const [downloading, setDownloading] = useState(false);
  const [downloadError, setDownloadError] = useState<string | null>(null);

  const glucose = toNumber(extractedData?.glucose);
  const age = toNumber(extractedData?.age);
  const bmi = toNumber(analysisResult?.bmi);
  const systolic = toNumber(clinicalInputs?.systolic_bp);
  const diastolic = toNumber(clinicalInputs?.diastolic_bp);

  const diseaseCards = useMemo<DiseaseCard[]>(() => {
    if (!analysisResult) return [];

    const factorPool = readFactorLabels(analysisResult.top_risk_factors).length
      ? readFactorLabels(analysisResult.top_risk_factors)
      : readFactorLabels(analysisResult.risk_factors);

    const diabetesRisk = normalizeRisk(analysisResult.diabetes_risk);
    const strokeRiskValue = toNumber(analysisResult.stroke_probability) ?? 0;
    const strokeRisk: RiskLevel =
      strokeRiskValue >= 0.65 ? "High" : strokeRiskValue >= 0.35 ? "Moderate" : "Low";
    const hypertensionRisk = normalizeRisk(analysisResult.bp_status);

    return [
      {
        key: "diabetes",
        title: "Diabetes",
        risk: diabetesRisk,
        icon: <Droplets className="h-5 w-5" />,
        reasoning: buildReasoning({
          disease: "diabetes",
          glucose,
          bmi,
          age,
          risk: diabetesRisk,
        }),
        factors:
          [
            glucose ? `Glucose: ${glucose} mg/dL` : "Glucose pattern",
            bmi
              ? bmi >= 30
                ? `BMI: ${bmi.toFixed(1)} (high)`
                : `BMI: ${bmi.toFixed(1)}`
              : "Body mass index",
            clinicalInputs?.family_history_diabetes ? "Family history of diabetes" : "Metabolic history",
            ...factorPool,
          ]
            .filter((factor, index, arr) => arr.indexOf(factor) === index)
            .slice(0, 4),
      },
      {
        key: "stroke",
        title: "Stroke",
        risk: strokeRisk,
        score: `${(strokeRiskValue * 100).toFixed(0)}%`,
        icon: <Brain className="h-5 w-5" />,
        reasoning: buildReasoning({
          disease: "stroke",
          age,
          systolic,
          diastolic,
          smoker: Boolean(clinicalInputs?.is_smoker),
          risk: strokeRisk,
        }),
        factors:
          factorPool.length > 0
            ? factorPool.slice(0, 4)
            : [
                systolic ? `Systolic BP: ${systolic}` : "Blood pressure trend",
                diastolic ? `Diastolic BP: ${diastolic}` : "Vascular pressure",
                clinicalInputs?.is_smoker ? "Smoking status" : "Lifestyle pattern",
              ],
      },
      {
        key: "hypertension",
        title: "Hypertension",
        risk: hypertensionRisk,
        icon: <HeartPulse className="h-5 w-5" />,
        reasoning: buildReasoning({
          disease: "hypertension",
          systolic,
          diastolic,
          familyHistory: Boolean(clinicalInputs?.family_history_hypertension),
          risk: hypertensionRisk,
        }),
        factors: [
          analysisResult.bp_status ? `BP status: ${analysisResult.bp_status}` : "Blood pressure status",
          systolic ? `Systolic BP: ${systolic} mmHg` : "Systolic pressure",
          diastolic ? `Diastolic BP: ${diastolic} mmHg` : "Diastolic pressure",
          clinicalInputs?.salt_intake_level
            ? `Salt intake: ${String(clinicalInputs.salt_intake_level)}`
            : "Lifestyle and intake history",
        ],
      },
    ];
  }, [age, analysisResult, bmi, clinicalInputs, diastolic, glucose, systolic]);

  const overallRisk = useMemo<RiskLevel>(() => {
    if (!diseaseCards.length) return "Low";
    if (diseaseCards.some((card) => card.risk === "High")) return "High";
    if (diseaseCards.some((card) => card.risk === "Moderate")) return "Moderate";
    return "Low";
  }, [diseaseCards]);

  const executiveSummary = useMemo(
    () =>
      composeExecutiveSummary(analysisResult?.ai_recommendation, diseaseCards, {
        systolic,
        diastolic,
      }),
    [analysisResult?.ai_recommendation, diseaseCards, systolic, diastolic]
  );

  const snapshotMetrics = [
    { label: "Patient", value: extractedData?.name || "Awaiting upload" },
    { label: "Age", value: age ? `${age} yrs` : "Not available" },
    { label: "Glucose", value: glucose ? `${glucose} mg/dL` : "Not available" },
    { label: "BMI", value: bmi ? bmi.toFixed(1) : "Not available" },
    {
      label: "Blood Pressure",
      value:
        systolic && diastolic
          ? `${systolic}/${diastolic} mmHg`
          : analysisResult?.bp_status || "Not available",
    },
    {
      label: "Lifestyle",
      value: clinicalInputs?.physical_activity_level
        ? `${String(clinicalInputs.physical_activity_level)} activity`
        : "Not verified",
    },
  ];

  async function handleDownload() {
    if (!analysisResult) return;

    setDownloading(true);
    setDownloadError(null);

    try {
      const payload: ReportRequest = {
        name: analysisResult.name || extractedData?.name || "Patient",
        age,
        gender: extractedData?.gender || undefined,
        glucose,
        bmi: bmi || 0,
        bp_status: analysisResult.bp_status,
        weight_kg: toNumber(clinicalInputs?.weight_kg),
        height_cm: toNumber(clinicalInputs?.height_cm),
        systolic_bp: systolic,
        diastolic_bp: diastolic,
        physical_activity_level:
          typeof clinicalInputs?.physical_activity_level === "string"
            ? clinicalInputs.physical_activity_level
            : undefined,
        salt_intake_level:
          typeof clinicalInputs?.salt_intake_level === "string"
            ? clinicalInputs.salt_intake_level
            : undefined,
        sleep_duration: toNumber(clinicalInputs?.sleep_duration),
        stress_score: toNumber(clinicalInputs?.stress_score),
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
        ai_recommendation:
          analysisResult.ai_recommendation ||
          "Clinical follow-up is recommended to review the risk findings in detail.",
        input_parameters: {
          extracted: extractedData,
          verified: clinicalInputs,
        },
        disease_breakdown: diseaseCards.map((card) => ({
          condition: card.title,
          risk_level: card.risk,
          score: card.score,
          key_contributing_factors: card.factors,
          reasoning: card.reasoning,
        })) as unknown as Record<string, unknown>,
      };

      const res = await api.generateReport(payload);
      if (res.download_path) {
        const baseUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";
        window.open(`${baseUrl}${res.download_path}`, "_blank");
      } else {
        throw new Error("Report URL not found in the response.");
      }
    } catch (err) {
      console.error(err);
      setDownloadError("Failed to generate the PDF report.");
    } finally {
      setDownloading(false);
    }
  }

  if (!analysisResult) {
    return (
      <div className="relative flex min-h-[calc(100vh-130px)] flex-1 items-center justify-center overflow-hidden px-4 py-10 sm:px-8">
        <div className="absolute left-[8%] top-[12%] h-72 w-72 rounded-full bg-[rgba(124,110,245,0.16)] blur-[110px]" />
        <div className="absolute bottom-[10%] right-[12%] h-80 w-80 rounded-full bg-[rgba(96,165,250,0.12)] blur-[120px]" />

        <div className="panel-glass relative z-10 w-full max-w-6xl rounded-[32px] p-8 sm:p-12">
          <div className="grid gap-8 lg:grid-cols-[1.15fr_0.85fr] lg:items-end">
            <div>
              <div className="eyebrow-badge mb-5 px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.16em]">
                <ShieldCheck className="h-4 w-4" />
                AI Health Risk Dashboard
              </div>
              <h1 className="max-w-3xl font-serif text-4xl leading-tight tracking-[-0.04em] text-text-primary sm:text-5xl lg:text-6xl">
                Transform lab values into a structured disease risk report.
              </h1>
              <p className="mt-6 max-w-2xl text-base leading-8 text-text-secondary sm:text-lg">
                Upload a report, verify the patient parameters, and receive a professional snapshot
                covering diabetes, stroke, and hypertension risk with plain-language reasoning and
                downloadable documentation.
              </p>
              <div className="mt-8 flex flex-col gap-4 sm:flex-row">
                <Link
                  href="/upload"
                  className="btn-primary inline-flex h-14 items-center justify-center gap-2 rounded-[18px] px-7 text-sm font-semibold transition"
                >
                  <Upload className="h-4 w-4" />
                  Upload Patient Report
                </Link>
                <Link
                  href="/verify"
                  className="btn-secondary inline-flex h-14 items-center justify-center gap-2 rounded-[18px] px-7 text-sm font-semibold transition"
                >
                  Continue Verification
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              {[
                ["Diabetes risk scoring", "Glucose trends, BMI, and relevant metabolic context."],
                ["Stroke probability", "Blood pressure, lifestyle markers, and vascular history."],
                ["Hypertension snapshot", "Clear pressure status and contributing factor review."],
                ["Downloadable report", "Patient details, inputs, risks, and explanations in PDF."],
              ].map(([title, copy]) => (
                <div
                  key={title}
                  className="panel-soft rounded-2xl p-5"
                >
                  <p className="text-sm font-semibold text-text-primary">{title}</p>
                  <p className="mt-2 text-sm leading-6 text-text-muted">{copy}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="relative flex min-h-[calc(100vh-130px)] flex-1 overflow-hidden px-4 py-6 sm:px-6 lg:px-8">
      <div className="absolute left-[8%] top-[10%] h-80 w-80 rounded-full bg-[rgba(124,110,245,0.14)] blur-[120px]" />
      <div className="absolute bottom-[5%] right-[10%] h-96 w-96 rounded-full bg-[rgba(96,165,250,0.10)] blur-[120px]" />

      <div className="relative z-10 mx-auto flex w-full max-w-7xl flex-col gap-6">
        <section className="panel-glass rounded-[30px] p-6 sm:p-8">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
            <div>
              <div className="eyebrow-badge px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.16em]">
                <Activity className="h-4 w-4" />
                Overall Health Risk Snapshot
              </div>
              <h1 className="mt-4 font-serif text-4xl leading-tight tracking-[-0.04em] text-text-primary sm:text-5xl">
                Patient dashboard for {analysisResult.name || extractedData?.name || "current assessment"}
              </h1>
              <p className="mt-4 max-w-3xl text-base leading-8 text-text-secondary">
                This summary consolidates extracted report data, verified clinical inputs, and
                model predictions into a clinician-friendly dashboard with human-readable reasoning.
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <button
                onClick={handleDownload}
                disabled={downloading}
                className="btn-secondary inline-flex h-13 items-center justify-center gap-2 rounded-[16px] px-5 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-50"
              >
                {downloading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
                {downloading ? "Generating report..." : "Download Report"}
              </button>
              <Link
                href="/upload"
                className="btn-primary inline-flex h-13 items-center justify-center gap-2 rounded-[16px] px-5 text-sm font-semibold transition"
              >
                <Upload className="h-4 w-4" />
                Upload New Report
              </Link>
            </div>
          </div>

          {downloadError && (
            <div className="mt-5 rounded-2xl border border-rose-500/20 bg-rose-500/10 px-4 py-3 text-sm text-rose-300">
              {downloadError}
            </div>
          )}

          <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <div className="panel-soft rounded-2xl p-5">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-text-muted">Overall risk</p>
              <div className={`mt-4 inline-flex rounded-full border px-3 py-1 text-sm font-semibold ${getRiskClasses(overallRisk)}`}>
                {overallRisk}
              </div>
              <p className="mt-4 text-sm leading-6 text-text-muted">
                Highest detected concern across diabetes, stroke, and hypertension models.
              </p>
            </div>

            {snapshotMetrics.slice(1, 4).map((metric) => (
              <div key={metric.label} className="panel-soft rounded-2xl p-5">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-text-muted">{metric.label}</p>
                <p className="mt-4 text-2xl font-semibold text-text-primary">{metric.value}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="grid gap-6 xl:grid-cols-[1.25fr_0.75fr]">
          <div className="panel-glass rounded-[28px] p-6 sm:p-8">
            <div className="mb-6 flex items-center justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-zinc-500">
                  Individual Disease Risk Cards
                </p>
                <h2 className="mt-2 text-2xl font-semibold text-white">Condition breakdown</h2>
              </div>
            </div>

            <div className="grid gap-4">
              {diseaseCards.map((card) => (
                <article
                  key={card.key}
                  className="panel-soft rounded-[24px] p-5 sm:p-6"
                >
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                    <div>
                      <div className="flex items-center gap-3 text-text-primary">
                        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#7c6ef5]/12 text-[#a78bfa]">
                          {card.icon}
                        </span>
                        <div>
                          <h3 className="text-xl font-semibold">{card.title}</h3>
                          <p className="text-sm text-text-muted">
                            {card.score ? `Predicted score: ${card.score}` : "Predicted risk category"}
                          </p>
                        </div>
                      </div>
                    </div>
                    <span className={`inline-flex rounded-full border px-3 py-1 text-sm font-semibold ${getRiskClasses(card.risk)}`}>
                      {card.risk}
                    </span>
                  </div>

                  <div className="mt-5 grid gap-5 lg:grid-cols-[1.2fr_0.8fr]">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-[0.14em] text-text-muted">
                        Brief medical reasoning
                      </p>
                      <p className="mt-3 text-sm leading-7 text-text-secondary">{card.reasoning}</p>
                    </div>

                    <div>
                      <p className="text-xs font-semibold uppercase tracking-[0.14em] text-text-muted">
                        Key contributing factors
                      </p>
                      <div className="mt-3 flex flex-wrap gap-2">
                        {card.factors.map((factor) => (
                          <span
                            key={`${card.key}-${factor}`}
                            className="rounded-full border border-[#7c6ef5]/18 bg-[#7c6ef5]/10 px-3 py-2 text-xs font-medium text-[#c4b8fc]"
                          >
                            {factor}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-6">
            <section className="panel-glass rounded-[28px] p-6 sm:p-8">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-text-muted">
                Patient details & input parameters
              </p>
              <div className="mt-5 grid gap-4">
                {snapshotMetrics.map((metric) => (
                  <div
                    key={metric.label}
                    className="panel-soft flex items-center justify-between gap-4 rounded-2xl px-4 py-3"
                  >
                    <span className="text-sm text-text-muted">{metric.label}</span>
                    <span className="text-sm font-medium text-text-primary">{metric.value}</span>
                  </div>
                ))}
              </div>

              <div className="panel-soft mt-6 rounded-2xl p-4">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-text-muted">
                  AI summary
                </p>
                <p className="mt-3 text-sm leading-7 text-text-secondary">
                  {executiveSummary}
                </p>
              </div>
            </section>

            <section className="panel-glass rounded-[28px] p-6 sm:p-8">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-text-muted">
                Recommended workflow
              </p>
              <div className="mt-5 space-y-4">
                {[
                  "Review the highest-risk card first and compare it against the supporting factors.",
                  "Use the patient detail panel to confirm extracted inputs before sharing the report.",
                  "Download the PDF report for documentation, handoff, or follow-up consultation.",
                ].map((item, index) => (
                  <div key={item} className="panel-soft flex gap-3 rounded-2xl p-4">
                    <span className="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full bg-[#7c6ef5]/12 text-xs font-semibold text-[#a78bfa]">
                      {index + 1}
                    </span>
                    <p className="text-sm leading-6 text-text-secondary">{item}</p>
                  </div>
                ))}
              </div>
              <Link
                href="/results"
                className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-brand transition hover:text-text-primary"
              >
                Open detailed results page
                <ArrowRight className="h-4 w-4" />
              </Link>
            </section>
          </div>
        </section>
      </div>
    </div>
  );
}

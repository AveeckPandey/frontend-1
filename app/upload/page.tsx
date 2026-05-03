"use client";

import { useEffect, useMemo, useState } from "react";
import { useStore } from "@/store/useStore";
import { api } from "@/lib/api";
import {
  AlertCircle,
  CheckCircle,
  ChevronRight,
  FileType,
  FolderOpen,
  HeartPulse,
  Loader2,
  Sparkles,
  Upload as UploadIcon,
} from "lucide-react";
import { useRouter } from "next/navigation";

const HEALTH_FACTS = [
  {
    title: "Stroke fact",
    body: "Controlling blood pressure is one of the most effective ways to reduce stroke risk over time.",
  },
  {
    title: "Hypertension fact",
    body: "High blood pressure often has no obvious symptoms, which is why regular screening matters.",
  },
  {
    title: "Diabetes fact",
    body: "Sleep quality, daily activity, and glucose patterns can all shape long-term diabetes risk.",
  },
  {
    title: "Stroke fact",
    body: "Smoking and unmanaged hypertension can increase stroke risk together more than either factor alone.",
  },
  {
    title: "Hypertension fact",
    body: "Reducing excess dietary salt can help support healthier blood pressure levels for many patients.",
  },
  {
    title: "Diabetes fact",
    body: "Family history can raise diabetes risk even before symptoms appear, so early monitoring is valuable.",
  },
];

const SAMPLE_REPORTS = [
  {
    name: "Blood Report Sample 1",
    fileName: "dummy-1.pdf",
    description: "Sample blood report containing standard testing parameters.",
  },
  {
    name: "Blood Report Sample 2",
    fileName: "dummy-2.pdf",
    description: "Sample blood report focused on metabolic panels.",
  },
  {
    name: "Blood Report Sample 3",
    fileName: "dummy-3.pdf",
    description: "Sample blood report with various health indicators.",
  },
];

function formatElapsed(seconds: number) {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  if (!mins) return `${secs}s`;
  return `${mins}m ${secs}s`;
}

export default function UploadPage() {
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<boolean>(false);
  const [activeFactIndex, setActiveFactIndex] = useState(0);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [loadingSampleName, setLoadingSampleName] = useState<string | null>(null);
  const { setExtractedData, addDocumentUrl } = useStore();
  const router = useRouter();

  useEffect(() => {
    if (!loading) return;

    const factTimer = window.setInterval(() => {
      setActiveFactIndex((current) => (current + 1) % HEALTH_FACTS.length);
    }, 4200);
    const elapsedTimer = window.setInterval(() => {
      setElapsedSeconds((current) => current + 1);
    }, 1000);

    return () => {
      window.clearInterval(factTimer);
      window.clearInterval(elapsedTimer);
    };
  }, [loading]);

  const activeFact = HEALTH_FACTS[activeFactIndex];

  const uploadHelperText = useMemo(() => {
    if (!file) return "Click or drag file to this area to upload";
    return file.name;
  }, [file]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
      setError(null);
      setSuccess(false);
    }
  };

  const handleSampleSelect = async (sampleFileName: string, sampleName: string) => {
    setLoadingSampleName(sampleFileName);
    setError(null);
    setSuccess(false);

    try {
      const response = await fetch(`/assets/${sampleFileName}`);
      if (!response.ok) {
        throw new Error("Unable to load the selected sample report.");
      }

      const blob = await response.blob();
      const sampleFile = new File([blob], sampleFileName, { type: "application/pdf" });
      setFile(sampleFile);
    } catch (err) {
      setError(err instanceof Error ? err.message : `Unable to load ${sampleName}.`);
    } finally {
      setLoadingSampleName(null);
    }
  };

  const handleUpload = async () => {
    if (!file) return;
    setElapsedSeconds(0);
    setActiveFactIndex(0);
    setLoading(true);
    setError(null);
    try {
      const cloudFormData = new FormData();
      cloudFormData.append("file", file);
      cloudFormData.append("folder", "health_reports");

      const cloudRes = await fetch("/api/upload/cloudinary", {
        method: "POST",
        body: cloudFormData,
      });

      if (!cloudRes.ok) {
        console.warn("Failed to upload to Cloudinary. Proceeding with extraction anyway.");
      } else {
        const cloudData = await cloudRes.json();
        if (cloudData.secure_url) {
          addDocumentUrl(cloudData.secure_url);
        }
      }

      let result;
      if (file.type.includes("pdf")) {
        result = await api.extractReport(file);
      } else if (file.type.includes("image")) {
        result = await api.extractImageReport(file);
      } else {
        throw new Error("Unsupported file format. Please upload PDF or Images.");
      }

      setExtractedData(result);
      setSuccess(true);
      router.push("/verify");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to extract report.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative flex min-h-[calc(100vh-130px)] w-full flex-1 items-center justify-center overflow-hidden px-4 py-8 sm:px-8">
      <div className="absolute right-0 top-0 h-[500px] w-[500px] rounded-full bg-[rgba(160,80,255,0.18)] blur-[120px] pointer-events-none" />
      <div className="absolute bottom-0 left-0 h-[400px] w-[400px] rounded-full bg-[rgba(90,160,255,0.14)] blur-[100px] pointer-events-none" />

      {loading && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-[rgba(9,12,22,0.55)] px-4 backdrop-blur-md">
          <div className="panel-glass w-full max-w-2xl rounded-[30px] p-8 text-center sm:p-10">
            <div className="mx-auto flex h-18 w-18 items-center justify-center rounded-full border border-brand/20 bg-brand/10 text-brand">
              <Loader2 className="h-9 w-9 animate-spin" />
            </div>
            <p className="mt-6 text-xs font-semibold uppercase tracking-[0.18em] text-text-muted">
              Waking up backend service
            </p>
            <h2 className="mt-3 text-3xl font-semibold text-text-primary">
              Preparing your report extraction
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-sm leading-7 text-text-secondary sm:text-base">
              The backend runs on a free Render tier and may need around 1 to 2 minutes to wake up.
              We&apos;ll keep this screen active while your report is being processed.
            </p>

            <div className="mt-8 rounded-[24px] border border-border-default bg-surface-soft p-6 text-left">
              <div className="flex items-start gap-4">
                <div className="mt-1 flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-2xl bg-brand/10 text-brand">
                  <HeartPulse className="h-5 w-5" />
                </div>
                <div className="min-h-[88px]">
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-brand">
                    {activeFact.title}
                  </p>
                  <p className="mt-3 text-base leading-7 text-text-primary">{activeFact.body}</p>
                </div>
              </div>
            </div>

            <div className="mt-6 flex flex-col items-center justify-center gap-3 sm:flex-row sm:gap-6">
              <div className="rounded-full border border-border-default bg-surface-soft px-4 py-2 text-sm text-text-secondary">
                Elapsed time: <span className="font-semibold text-text-primary">{formatElapsed(elapsedSeconds)}</span>
              </div>
              <div className="rounded-full border border-border-default bg-surface-soft px-4 py-2 text-sm text-text-secondary">
                Status: <span className="font-semibold text-text-primary">Waiting for backend response</span>
              </div>
            </div>

            <div className="mt-6 flex justify-center gap-2">
              {HEALTH_FACTS.map((fact, index) => (
                <span
                  key={`${fact.title}-${index}`}
                  className={`h-2.5 rounded-full transition-all ${
                    index === activeFactIndex ? "w-8 bg-brand" : "w-2.5 bg-border-default"
                  }`}
                />
              ))}
            </div>
          </div>
        </div>
      )}

      <div className="relative z-10 grid w-full max-w-6xl gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <section className="panel-glass rounded-[30px] p-8 sm:p-10">
          <div className="eyebrow-badge px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.16em]">
            <Sparkles className="h-4 w-4" />
            Report extraction
          </div>

          <h1 className="mt-6 text-4xl font-semibold tracking-[-0.04em] text-text-primary sm:text-5xl">
            Upload a report or open the built-in test folder.
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-8 text-text-secondary">
            Add a patient PDF or image, or pick one of the bundled dummy reports to test the full
            extraction flow before using real files.
          </p>

          <div className="mt-8 rounded-[28px] border-2 border-dashed border-border-default bg-surface-soft p-8 transition-all hover:border-brand/50 hover:bg-surface-focus">
            <label className="relative flex cursor-pointer flex-col items-center justify-center text-center">
              <input
                type="file"
                accept=".pdf,.jpg,.jpeg,.png"
                onChange={handleFileChange}
                className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
              />
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-brand/10 text-brand">
                {file ? <FileType className="h-8 w-8" /> : <UploadIcon className="h-8 w-8" />}
              </div>
              <p className="mt-5 text-base font-medium text-text-primary">{uploadHelperText}</p>
              <p className="mt-2 text-sm text-text-muted">
                Supports PDF, JPG, PNG up to 10MB
              </p>
            </label>
          </div>

          {error && (
            <div className="mt-6 flex items-start gap-3 rounded-2xl border border-[rgba(248,113,113,0.3)] bg-badge-red-bg p-4 text-sm text-badge-red">
              <AlertCircle className="mt-0.5 h-5 w-5 flex-shrink-0" />
              <p>{error}</p>
            </div>
          )}

          {success && (
            <div className="mt-6 flex items-start gap-3 rounded-2xl border border-[rgba(16,185,129,0.28)] bg-success-bg p-4 text-sm text-success">
              <CheckCircle className="mt-0.5 h-5 w-5 flex-shrink-0" />
              <p>Report extracted successfully. Redirecting to verification.</p>
            </div>
          )}

          <button
            onClick={handleUpload}
            disabled={!file || loading}
            className="btn-primary mt-8 flex w-full items-center justify-center gap-2 rounded-2xl py-4 text-base font-semibold transition-all disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? (
              <>
                <Loader2 className="h-5 w-5 animate-spin" />
                Extracting data...
              </>
            ) : (
              <>
                Analyze report
                <ChevronRight className="h-5 w-5" />
              </>
            )}
          </button>
        </section>

        <aside className="panel-glass rounded-[30px] p-8 sm:p-10">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand/10 text-brand">
              <FolderOpen className="h-6 w-6" />
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-text-muted">Test folder</p>
              <h2 className="mt-1 text-2xl font-semibold text-text-primary">Sample reports</h2>
            </div>
          </div>

          <p className="mt-4 text-sm leading-7 text-text-secondary">
            Use these dummy reports to test uploads without needing a real patient file. Selecting
            one will load it into the uploader above.
          </p>

          <div className="mt-6 space-y-4">
            {SAMPLE_REPORTS.map((sample) => (
              <button
                key={sample.fileName}
                type="button"
                onClick={() => handleSampleSelect(sample.fileName, sample.name)}
                disabled={loadingSampleName === sample.fileName}
                className="panel-soft flex w-full items-start justify-between rounded-[24px] p-5 text-left transition hover:border-brand/35 hover:bg-surface-focus disabled:cursor-not-allowed disabled:opacity-60"
              >
                <div>
                  <p className="text-sm font-semibold text-text-primary">{sample.name}</p>
                  <p className="mt-2 text-sm leading-6 text-text-muted">{sample.description}</p>
                  <p className="mt-3 text-xs uppercase tracking-[0.14em] text-brand">
                    public/assets/{sample.fileName}
                  </p>
                </div>
                {loadingSampleName === sample.fileName ? (
                  <Loader2 className="mt-1 h-5 w-5 flex-shrink-0 animate-spin text-brand" />
                ) : (
                  <ChevronRight className="mt-1 h-5 w-5 flex-shrink-0 text-text-muted" />
                )}
              </button>
            ))}
          </div>

          <div className="mt-6 rounded-[24px] border border-border-default bg-surface-soft p-5">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-text-muted">
              Suggested flow
            </p>
            <div className="mt-4 space-y-3 text-sm text-text-secondary">
              <p>1. Pick a report from the test folder or upload your own PDF/image.</p>
              <p>2. Wait while the backend wakes up and the health facts rotate on screen.</p>
              <p>3. Continue to verification once extraction completes.</p>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}

"use client";

import { useState } from "react";
import { Send, CheckCircle, AlertCircle, Loader2, Mail, Phone, Clock } from "lucide-react";

const DEPARTMENTS = [
  "General Inquiry",
  "Technical Support",
  "Billing & Accounts",
  "Partnerships",
  "Medical Team",
  "Press & Media",
];

export default function ContactPage() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    department: "",
    subject: "",
    message: "",
  });
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [errorMessage, setErrorMessage] = useState("");
  const [charCount, setCharCount] = useState(0);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (name === "message") setCharCount(value.length);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus("loading");
    setErrorMessage("");

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const data = await res.json();

      if (res.ok) {
        setStatus("success");
        setFormData({ name: "", email: "", department: "", subject: "", message: "" });
        setCharCount(0);
      } else {
        setStatus("error");
        setErrorMessage(data.error || "Something went wrong.");
      }
    } catch {
      setStatus("error");
      setErrorMessage("Failed to send message. Please check your connection.");
    }
  };

  return (
    <div className="relative min-h-[calc(100vh-56px)] bg-transparent">
      {/* Background */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -top-32 left-1/2 h-[500px] w-[700px] -translate-x-1/2 rounded-full bg-[radial-gradient(ellipse,rgba(124,110,245,0.1)_0%,transparent_70%)]" />
        <div className="absolute bottom-0 left-0 h-[300px] w-[400px] rounded-full bg-[radial-gradient(ellipse,rgba(124,110,245,0.06)_0%,transparent_70%)]" />
      </div>

      <div className="relative z-10 mx-auto max-w-6xl px-6 py-16 lg:py-24">
        {/* Page header */}
        <div className="mb-14">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-[rgba(124,110,245,0.25)] bg-[rgba(124,110,245,0.08)] px-4 py-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-[#7c6ef5]" />
            <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#9d8ff5]">
              Get in touch
            </span>
          </div>
          <h1 className="font-serif text-5xl font-light leading-tight tracking-tight text-text-primary lg:text-6xl">
            We&apos;d love to{" "}
            <em className="font-normal not-italic text-[#a78bfa]">hear from you.</em>
          </h1>
          <p className="mt-4 max-w-md text-base leading-relaxed text-text-secondary">
            Whether you need technical support, have a partnership inquiry, or just want to say
            hello — our team is ready.
          </p>
        </div>

        <div className="grid gap-8 lg:grid-cols-[1fr_380px]">
          {/* ── FORM ── */}
          <div className="panel-glass rounded-2xl p-8">
            {status === "success" ? (
              <div className="flex h-full min-h-[420px] flex-col items-center justify-center text-center">
                <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-full border border-emerald-500/20 bg-emerald-500/10">
                  <CheckCircle className="h-7 w-7 text-emerald-400" />
                </div>
                <h3 className="mb-3 font-serif text-3xl font-light text-text-primary">Message sent.</h3>
                <p className="mb-8 max-w-xs text-sm leading-relaxed text-text-secondary">
                  Thank you for reaching out. Check your inbox for a confirmation — we&apos;ll respond
                  within 1–2 business days.
                </p>
                <button
                  onClick={() => setStatus("idle")}
                  className="text-sm text-[#9d8ff5] underline underline-offset-4 transition hover:text-text-primary"
                >
                  Send another message
                </button>
              </div>
            ) : (
              <>
                <div className="mb-7">
                  <p className="text-sm font-medium text-text-primary">Send us a message</p>
                  <p className="mt-1 text-xs text-text-muted">
                    Fill out the form and we&apos;ll be in touch shortly.
                  </p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-5">
                  {/* Name + Email */}
                  <div className="grid gap-5 sm:grid-cols-2">
                    <Field label="Full name" htmlFor="name">
                      <input
                        id="name"
                        name="name"
                        required
                        value={formData.name}
                        onChange={handleChange}
                        placeholder="Sherwin Carter"
                        className={inputCls}
                      />
                    </Field>
                    <Field label="Email address" htmlFor="email">
                      <input
                        id="email"
                        name="email"
                        type="email"
                        required
                        value={formData.email}
                        onChange={handleChange}
                        placeholder="name@example.com"
                        className={inputCls}
                      />
                    </Field>
                  </div>

                  {/* Department + Subject */}
                  <div className="grid gap-5 sm:grid-cols-2">
                    <Field label="Department" htmlFor="department">
                      <select
                        id="department"
                        name="department"
                        value={formData.department}
                        onChange={handleChange}
                        className={`${inputCls} cursor-pointer appearance-none`}
                        style={{
                          backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 12 12'%3E%3Cpath fill='rgba(255,255,255,0.25)' d='M6 8L1 3h10z'/%3E%3C/svg%3E")`,
                          backgroundRepeat: "no-repeat",
                          backgroundPosition: "right 16px center",
                          paddingRight: "40px",
                        }}
                      >
                        <option value="" disabled>
                          Select department
                        </option>
                        {DEPARTMENTS.map((d) => (
                          <option key={d} value={d} className="select-option">
                            {d}
                          </option>
                        ))}
                      </select>
                    </Field>
                    <Field label="Subject" htmlFor="subject">
                      <input
                        id="subject"
                        name="subject"
                        value={formData.subject}
                        onChange={handleChange}
                        placeholder="Brief description"
                        className={inputCls}
                      />
                    </Field>
                  </div>

                  {/* Message */}
                  <Field label="Message" htmlFor="message">
                    <textarea
                      id="message"
                      name="message"
                      required
                      rows={6}
                      maxLength={1000}
                      value={formData.message}
                      onChange={handleChange}
                      placeholder="Describe your question or concern in detail…"
                      className={`${inputCls} resize-none`}
                    />
                    <div className="mt-1.5 text-right text-[11px] text-text-muted">
                      {charCount} / 1000
                    </div>
                  </Field>

                  {/* Error */}
                  {status === "error" && (
                    <div className="flex items-center gap-3 rounded-xl border border-rose-500/20 bg-rose-500/10 p-4">
                      <AlertCircle className="h-4 w-4 flex-shrink-0 text-rose-400" />
                      <p className="text-sm text-rose-300">{errorMessage}</p>
                    </div>
                  )}

                  {/* Submit */}
                  <button
                    type="submit"
                    disabled={status === "loading"}
                    className="btn-primary flex h-12 w-full items-center justify-center gap-2.5 rounded-xl text-sm font-semibold transition-all active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {status === "loading" ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <>
                        <Send className="h-4 w-4" />
                        Send message
                      </>
                    )}
                  </button>
                </form>
              </>
            )}
          </div>

          {/* ── SIDEBAR ── */}
          <div className="flex flex-col gap-4">
            {/* Info cards */}
            {[
              {
                icon: <Mail className="h-4 w-4" />,
                label: "Email",
                value: "support@neuroriskxai.com",
                sub: "For general inquiries",
              },
              {
                icon: <Phone className="h-4 w-4" />,
                label: "Phone",
                value: "+1 (800) 555-0198",
                sub: "Mon–Fri, 9am–6pm EST",
              },
              {
                icon: <Clock className="h-4 w-4" />,
                label: "Response time",
                value: "1–2 business days",
                sub: "We reply to every message",
              },
            ].map(({ icon, label, value, sub }) => (
              <div
                key={label}
                className="panel-soft flex items-start gap-4 rounded-xl p-5 transition-colors hover:border-[rgba(124,110,245,0.2)] hover:bg-[rgba(124,110,245,0.05)]"
              >
                <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg border border-[rgba(124,110,245,0.2)] bg-[rgba(124,110,245,0.1)] text-[#a78bfa]">
                  {icon}
                </div>
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-text-muted">
                    {label}
                  </p>
                  <p className="mt-0.5 text-sm font-medium text-text-primary">{value}</p>
                  <p className="mt-0.5 text-xs text-text-muted">{sub}</p>
                </div>
              </div>
            ))}

            {/* Status bar */}
            <div className="panel-soft mt-auto rounded-xl p-5">
              <div className="mb-3 flex items-center gap-2">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-50" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
                </span>
                <span className="text-xs font-medium text-text-secondary">All systems operational</span>
              </div>
              <p className="text-[11px] leading-relaxed text-text-muted">
                NeuroRiskXAI platform is running normally. No incidents reported.
              </p>
            </div>

            {/* Trust badge */}
            <div className="rounded-xl border border-[rgba(124,110,245,0.15)] bg-[rgba(124,110,245,0.06)] p-5">
              <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.1em] text-[#9d8ff5]">
                Trusted & Secure
              </p>
              <div className="flex flex-wrap gap-2">
                {["HIPAA-aware", "End-to-end secure", "AI-powered", "SOC 2 ready"].map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full border border-[rgba(124,110,245,0.2)] bg-[rgba(124,110,245,0.1)] px-3 py-1 text-[11px] font-medium text-[#c4b8fc]"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ── Helpers ────────────────────────────────────────────────────────────────

const inputCls =
  "field-surface w-full rounded-xl px-4 py-3 text-sm transition";

function Field({
  label,
  htmlFor,
  children,
}: {
  label: string;
  htmlFor: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label
        htmlFor={htmlFor}
        className="text-[11px] font-semibold uppercase tracking-[0.1em] text-text-muted"
      >
        {label}
      </label>
      {children}
    </div>
  );
}

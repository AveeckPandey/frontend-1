"use client";

import Link from "next/link";

const LINKS = {
  Platform: [
    { label: "Home", href: "/" },
    { label: "Upload Report", href: "/upload" },
    { label: "Chat with AI", href: "/chat" },
  ],
  Company: [
    { label: "About", href: "/about" },
    { label: "Contact", href: "/contact" },
    { label: "Press & Media", href: "/press" },
  ],
  Legal: [
    { label: "Privacy Policy", href: "/privacy" },
    { label: "Terms of Service", href: "/terms" },
    { label: "HIPAA Notice", href: "/hipaa" },
  ],
};

const BADGES = ["HIPAA-aware", "SOC 2 Ready", "End-to-end Secure", "AI-powered"];

export function Footer() {
  return (
    <footer className="relative mt-auto border-t border-border-default bg-surface-strong">
      {/* Subtle top glow */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[rgba(124,110,245,0.4)] to-transparent" />

      <div className="mx-auto max-w-6xl px-6">
        {/* ── Main grid ── */}
        <div className="grid gap-12 py-16 lg:grid-cols-[1.8fr_1fr_1fr_1fr]">
          {/* Brand column */}
          <div className="flex flex-col gap-5">
            <Link href="/" className="inline-flex items-center gap-2.5 no-underline">
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-transparent">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/assets/Navbar-icon.png" alt="NeuroRiskXAI Logo" className="w-full h-full object-contain" />
              </div>
              <span className="text-sm font-semibold tracking-[-0.2px] text-text-primary">
                NeuroRiskXAI
              </span>
            </Link>

            <p className="max-w-[220px] text-[13px] leading-relaxed text-text-secondary">
              Empowering individuals with AI-guided health insights and instant medical report
              analysis.
            </p>

            {/* Trust badges */}
            <div className="flex flex-wrap gap-1.5">
              {BADGES.map((b) => (
                <span
                  key={b}
                  className="rounded-full border border-[rgba(124,110,245,0.18)] bg-[rgba(124,110,245,0.07)] px-2.5 py-1 text-[10px] font-medium tracking-wide text-[#9d8ff5]"
                >
                  {b}
                </span>
              ))}
            </div>

            {/* Status */}
            <div className="inline-flex items-center gap-2">
              <span className="relative flex h-1.5 w-1.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-40" />
                <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-400" />
              </span>
              <span className="text-[11px] text-text-secondary">All systems operational</span>
            </div>
          </div>

          {/* Link columns */}
          {Object.entries(LINKS).map(([group, links]) => (
            <div key={group} className="flex flex-col gap-4">
              <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-text-muted">
                {group}
              </p>
              <ul className="flex flex-col gap-2.5">
                {links.map(({ label, href }) => (
                  <li key={href}>
                    <Link
                      href={href}
                      className="text-[13px] text-text-secondary transition-colors duration-150 hover:text-text-primary no-underline"
                    >
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* ── Bottom bar ── */}
        <div className="flex flex-col items-center justify-between gap-3 border-t border-border-default py-6 sm:flex-row">
          <p className="text-[12px] text-text-muted">
            © {new Date().getFullYear()} NeuroRiskXAI. All rights reserved.
          </p>

          <p className="text-[12px] text-text-muted2">
            Not a substitute for professional medical advice.
          </p>
        </div>
      </div>
    </footer>
  );
}
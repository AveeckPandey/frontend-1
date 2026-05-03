import type { ReactNode } from "react";
import Link from "next/link";
import { Sparkles } from "lucide-react";

type AuthShellProps = {
  title: string;
  subtitle: string;
  children: ReactNode;
};

export function AuthShell({ title, subtitle, children }: AuthShellProps) {
  return (
    <main className="relative min-h-screen overflow-hidden bg-[#09090b] px-3 pb-4 pt-4 sm:px-6 sm:pb-8 sm:pt-6 lg:px-8">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(139,92,246,0.12),_transparent_30%),radial-gradient(circle_at_bottom_right,_rgba(99,102,241,0.10),_transparent_32%)]" />

      <div className="relative mx-auto flex min-h-[calc(100vh-2rem)] w-full max-w-[1440px] overflow-hidden rounded-[24px] border border-white/8 bg-[#0a0a0d] shadow-[0_30px_120px_rgba(0,0,0,0.55)] sm:min-h-[calc(100vh-3rem)] sm:rounded-[30px] lg:min-h-[calc(100vh-4rem)] lg:rounded-[34px]">
        <section className="flex w-full flex-col justify-center border-b border-white/6 px-5 py-8 sm:px-8 sm:py-10 md:px-10 lg:w-1/2 lg:border-b-0 lg:border-r lg:border-white/6 lg:px-20 xl:px-24">
          <Link href="/" className="mb-8 flex items-center gap-3 text-white transition-opacity hover:opacity-85 sm:mb-10 lg:mb-12">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#8b5cf6]/15 text-[#9f86ff] shadow-[0_0_24px_rgba(139,92,246,0.32)]">
              <Sparkles className="h-4 w-4" />
            </span>
            <span className="text-[13px] font-semibold uppercase tracking-[0.18em] text-[#9f86ff] sm:text-[15px]">
              NeuroRiskXAI
            </span>
          </Link>

          <div className="max-w-md">
            <h1 className="max-w-sm font-serif text-4xl leading-[1.02] tracking-[-0.04em] text-white sm:text-5xl lg:text-6xl">
              {title}
            </h1>
            <p className="mt-4 max-w-md text-base leading-8 text-zinc-500 sm:mt-6 sm:text-lg sm:leading-9">
              {subtitle}
            </p>

            <div className="mt-8 lg:hidden">
              <div className="rounded-[22px] border border-white/8 bg-[linear-gradient(180deg,rgba(31,24,53,0.88),rgba(20,17,34,0.94))] p-5 shadow-[0_18px_40px_rgba(0,0,0,0.22)]">
                <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-[#a78bfa]">
                  Secure workspace
                </p>
                <p className="mt-3 text-lg leading-7 text-white">
                  Reports, uploads, and AI insights stay connected in one protected account.
                </p>
                <div className="mt-4 flex flex-wrap gap-2.5">
                  {["HIPAA-aware", "AI-powered", "Real-time results"].map((item) => (
                    <span
                      key={item}
                      className="rounded-full border border-[#6754c8] bg-[#4b3f88]/25 px-3 py-2 text-xs font-medium text-[#c4b5fd]"
                    >
                      {item}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-8 sm:mt-10 lg:mt-12">{children}</div>
          </div>
        </section>

        <aside className="relative hidden lg:block lg:w-1/2">
          <div className="absolute inset-0 bg-[linear-gradient(180deg,#16112b_0%,#140f24_100%)]" />
          <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.045)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.045)_1px,transparent_1px)] bg-[size:80px_80px] opacity-60" />
          <div className="absolute inset-x-0 top-0 h-52 bg-[radial-gradient(circle_at_top,_rgba(167,139,250,0.18),_transparent_58%)]" />

          <div className="absolute left-1/2 top-1/2 h-[96px] w-[96px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,#9f86ff_0%,#8b5cf6_55%,rgba(139,92,246,0.18)_100%)] shadow-[0_0_80px_rgba(139,92,246,0.42)]" />
          <div className="absolute left-1/2 top-1/2 h-[120px] w-[120px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#8b5cf6]/45" />
          <div className="absolute left-1/2 top-1/2 h-[240px] w-[240px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#6d54d7]/40" />
          <div className="absolute left-1/2 top-1/2 h-[420px] w-[420px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#4e3aa5]/35" />
          <div className="absolute left-1/2 top-1/2 h-[640px] w-[640px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#352872]/28" />

          <div className="absolute inset-x-8 bottom-12 rounded-[30px] border border-white/10 bg-[linear-gradient(180deg,rgba(38,31,64,0.92),rgba(27,23,46,0.95))] p-10 text-white shadow-[0_24px_64px_rgba(0,0,0,0.28)] backdrop-blur-sm">
            <p className="text-xs font-semibold uppercase tracking-[0.28em] text-[#a78bfa]">
              NeuroRiskXAI
            </p>
            <p className="mt-6 max-w-lg font-serif text-5xl leading-[1.18] tracking-[-0.03em] text-white">
              Secure access for reports, uploads, and AI-guided health insights.
            </p>
            <div className="mt-10 flex flex-wrap gap-4">
              {["HIPAA-aware", "End-to-end secure", "AI-powered analysis", "Real-time results"].map((item) => (
                <span
                  key={item}
                  className="rounded-full border border-[#6754c8] bg-[#4b3f88]/25 px-6 py-3 text-sm font-medium text-[#c4b5fd]"
                >
                  {item}
                </span>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </main>
  );
}

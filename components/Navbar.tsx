"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTheme } from "next-themes";
import { useAuth } from "@/components/AuthProvider";
import { useStore } from "@/store/useStore";
import { useIsClient } from "@/lib/useIsClient";

const NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "Upload", href: "/upload" },
  { label: "Chat", href: "/chat" },
  { label: "Contact", href: "/contact" },
];

// Compute initials from name or email
function getInitials(name?: string | null, email?: string | null) {
  if (name) {
    const parts = name.trim().split(" ");
    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return name.slice(0, 2).toUpperCase();
  }
  if (email) {
    return email.slice(0, 2).toUpperCase();
  }
  return "??";
}

export function Navbar() {
  const pathname = usePathname();
  const { resolvedTheme, setTheme } = useTheme();
  const { user, signOut, isSignedIn, loading } = useAuth();
  const { customProfilePhoto } = useStore();
  const isClient = useIsClient();
  
  const isDark = resolvedTheme === "dark";
  const profilePhoto = customProfilePhoto || user?.photoURL;

  return (
    <header className="fixed top-4 left-1/2 -translate-x-1/2 w-[calc(100%-48px)] max-w-6xl z-50">
      <nav className="nb">
        {/* ── Logo ── */}
        <Link href="/" className="nb-logo">
          <div className="nb-logo-mark">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/assets/Navbar-icon.png" alt="NeuroRiskXAI Logo" className="w-full h-full object-contain" />
          </div>
          <span className="nb-brand">NeuroRiskXAI</span>
        </Link>

        <div className="nb-divider" />

        {/* ── Nav links ── */}
        <div className="nb-links">
          {NAV_LINKS.map(({ label, href }) => (
            <Link
              key={href}
              href={href}
              className={`nb-link ${pathname === href ? "active" : ""}`}
            >
              {label}
            </Link>
          ))}
        </div>

        {/* ── Right side ── */}
        <div className="nb-right">
          {/* Notification bell */}
          <button className="nb-icon-btn" title="Notifications" type="button">
            <svg
              viewBox="0 0 16 16"
              fill="none"
              strokeWidth="1.4"
              strokeLinecap="round"
              strokeLinejoin="round"
              width={15}
              height={15}
            >
              <path d="M8 2a4.5 4.5 0 00-4.5 4.5c0 2.5-.5 4-1.5 4.5h12c-1-.5-1.5-2-1.5-4.5A4.5 4.5 0 008 2zM6.5 11.5a1.5 1.5 0 003 0" />
            </svg>
            <span className="nb-notif-dot" />
          </button>

          {/* Theme toggle */}
          {isClient && (
            <button
              className="nb-icon-btn"
              title="Toggle theme"
              type="button"
              onClick={() => setTheme(isDark ? "light" : "dark")}
            >
            {isDark ? (
              <svg
                viewBox="0 0 16 16"
                fill="none"
                strokeWidth="1.4"
                strokeLinecap="round"
                strokeLinejoin="round"
                width={15}
                height={15}
              >
                <path d="M13.5 10A6 6 0 016 2.5a6 6 0 100 11 6 6 0 007.5-3.5z" />
              </svg>
            ) : (
              <svg
                viewBox="0 0 16 16"
                fill="none"
                strokeWidth="1.4"
                strokeLinecap="round"
                strokeLinejoin="round"
                width={15}
                height={15}
              >
                <path d="M8 3V1M8 15v-2M3 8H1m14 0h-2M4.93 4.93L3.51 3.51M12.49 12.49l-1.42-1.42M4.93 11.07l-1.42 1.42M12.49 3.51l-1.42 1.42" />
                <circle cx="8" cy="8" r="3" />
              </svg>
            )}
          </button>
          )}

          <div className="nb-sep" />

          {/* Sign out */}
          {!loading && isSignedIn ? (
            <>
              <button className="nb-signout" type="button" onClick={signOut}>
                <svg
                  viewBox="0 0 14 14"
                  fill="none"
                  strokeWidth="1.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  width={13}
                  height={13}
                >
                  <path d="M5 2H2a1 1 0 00-1 1v8a1 1 0 001 1h3M9 10l3-3-3-3M13 7H5" />
                </svg>
                <span>Sign out</span>
              </button>

              {/* Avatar */}
              <Link href="/profile" className="nb-avatar" title="View Profile">
                {profilePhoto ? (
                  <>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={profilePhoto} alt="Profile" className="w-full h-full rounded-[8px] object-cover" />
                  </>
                ) : (
                  getInitials(user?.displayName, user?.email)
                )}
              </Link>
            </>
          ) : !loading && !isSignedIn ? (
            <Link href="/sign-in" className="nb-signout bg-[#8b5cf6]/10 border-[#8b5cf6]/20 text-[#a78bfa] hover:text-white hover:bg-[#8b5cf6]/20">
              <span>Sign in</span>
            </Link>
          ) : null}
        </div>
      </nav>

      <style jsx global>{`
        .nb {
          font-family: "DM Sans", sans-serif;
          background: var(--nav);
          border: 1px solid var(--border-default);
          box-shadow: 0 16px 45px rgba(15, 23, 42, 0.12);
          border-radius: 14px;
          height: 56px;
          display: flex;
          align-items: center;
          padding: 0 20px;
          gap: 0;
          backdrop-filter: blur(20px);
        }

        .nb-logo {
          display: flex;
          align-items: center;
          gap: 9px;
          text-decoration: none;
          flex-shrink: 0;
        }

        .nb-logo-mark {
          width: 28px;
          height: 28px;
          border-radius: 8px;
          background: transparent;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }

        .nb-brand {
          font-size: 14px;
          font-weight: 600;
          color: var(--text-primary);
          letter-spacing: -0.2px;
        }

        .nb-divider {
          width: 1px;
          height: 20px;
          background: var(--border-default);
          margin: 0 24px;
          flex-shrink: 0;
        }

        .nb-links {
          display: flex;
          align-items: center;
          gap: 2px;
          flex: 1;
        }

        .nb-link {
          font-size: 13.5px;
          font-weight: 400;
          color: var(--text-muted);
          text-decoration: none;
          padding: 6px 12px;
          border-radius: 7px;
          transition: color 0.15s, background 0.15s;
          letter-spacing: -0.1px;
        }

        .nb-link:hover {
          color: var(--text-primary);
          background: var(--surface-focus);
        }

        .nb-link.active {
          color: var(--text-primary);
          background: color-mix(in srgb, var(--accent) 12%, transparent);
        }

        .nb-right {
          display: flex;
          align-items: center;
          gap: 6px;
          flex-shrink: 0;
        }

        .nb-icon-btn {
          width: 34px;
          height: 34px;
          border-radius: 8px;
          border: 1px solid var(--border-default);
          background: transparent;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition: background 0.15s, border-color 0.15s;
          position: relative;
          stroke: var(--text-muted);
          color: var(--text-muted);
        }

        .nb-icon-btn:hover {
          background: var(--surface-focus);
          border-color: var(--border-focus);
        }

        .nb-notif-dot {
          position: absolute;
          top: 7px;
          right: 7px;
          width: 6px;
          height: 6px;
          border-radius: 50%;
          background: #7c6ef5;
          border: 1.5px solid var(--nav);
        }

        .nb-sep {
          width: 1px;
          height: 20px;
          background: var(--border-default);
          margin: 0 6px;
        }

        .nb-signout {
          display: flex;
          align-items: center;
          gap: 7px;
          font-size: 13px;
          font-weight: 500;
          color: var(--text-secondary);
          padding: 7px 14px;
          border-radius: 8px;
          border: 1px solid var(--border-default);
          background: transparent;
          cursor: pointer;
          font-family: inherit;
          transition: color 0.15s, background 0.15s, border-color 0.15s;
          letter-spacing: -0.1px;
          stroke: currentColor;
        }

        .nb-signout:hover {
          color: var(--text-primary);
          background: var(--surface-focus);
          border-color: var(--border-focus);
        }

        .nb-avatar {
          width: 32px;
          height: 32px;
          border-radius: 8px;
          background: linear-gradient(135deg, #7c6ef5, #a78bfa);
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 12px;
          font-weight: 600;
          color: #fff;
          cursor: pointer;
          letter-spacing: 0.02em;
          transition: opacity 0.15s;
          user-select: none;
        }

        .nb-avatar:hover {
          opacity: 0.85;
        }

        @media (max-width: 640px) {
          .nb {
            padding: 0 14px;
            width: 100%;
            overflow-x: auto;
          }
          .nb-divider {
            margin: 0 14px;
          }
          .nb-link {
            padding: 6px 8px;
            font-size: 13px;
          }
          .nb-signout span {
            display: none;
          }
        }
      `}</style>
    </header>
  );
}

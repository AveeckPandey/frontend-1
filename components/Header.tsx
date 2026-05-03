"use client";

import Link from "next/link";
import { useTheme } from "next-themes";
import { Moon, Sun, Bell, Activity, FileText, MessageSquareHeart, Home as HomeIcon } from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import { useIsClient } from "@/lib/useIsClient";

export function Header() {
  const { resolvedTheme, setTheme } = useTheme();
  const { isSignedIn, loading, user } = useAuth();
  const isClient = useIsClient();
  const initials =
    user?.displayName
      ?.split(" ")
      .map((part) => part[0])
      .join("")
      .slice(0, 2)
      .toUpperCase() || user?.email?.[0]?.toUpperCase() || "U";

  return (
    <header className="fixed top-0 w-full z-50 border-b border-border-default bg-nav backdrop-blur-md">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2 text-brand font-bold text-xl tracking-tight transition-transform hover:scale-105">
          <Activity className="w-6 h-6" />
          <span className="hidden sm:block">Health AI</span>
        </Link>

        <nav className="flex items-center gap-1 sm:gap-6 mx-auto absolute left-1/2 -translate-x-1/2">
          <Link href="/" className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium text-text-muted hover:text-text-primary hover:bg-surface-focus transition-all">
            <HomeIcon className="w-4 h-4" /> <span className="hidden md:block">Home</span>
          </Link>
          <Link href="/upload" className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium text-text-muted hover:text-text-primary hover:bg-surface-focus transition-all">
            <FileText className="w-4 h-4" /> <span className="hidden md:block">Upload</span>
          </Link>
          <Link href="/chat" className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium text-text-muted hover:text-text-primary hover:bg-surface-focus transition-all">
            <MessageSquareHeart className="w-4 h-4" /> <span className="hidden md:block">Chat</span>
          </Link>
        </nav>

        <div className="flex items-center gap-3 sm:gap-4">
          {!loading && isSignedIn && (
            <>
              <Link href="/profile" className="text-sm font-medium text-text-muted hover:text-brand transition-colors hidden sm:block mr-2">
                My Profile
              </Link>
              <button className="p-2 rounded-full hover:bg-surface-focus transition-colors text-text-muted hover:text-text-primary">
                <Bell className="w-5 h-5" />
              </button>
            </>
          )}

          {isClient && (
            <button
              onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
              className="p-2 rounded-full hover:bg-surface-focus transition-colors text-text-muted hover:text-text-primary"
            >
              {resolvedTheme === "dark" ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>
          )}

          {!loading && isSignedIn ? (
            <div className="ml-2">
              <Link
                href="/profile"
                className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-border-default bg-surface text-xs font-semibold text-text-primary"
              >
                {initials}
              </Link>
            </div>
          ) : !loading && !isSignedIn ? (
            <Link
              href="/sign-in"
              className="px-4 py-2 rounded-full bg-brand hover:bg-brand-mid text-white font-medium transition-colors text-sm shadow-[0_0_15px_rgba(160,80,255,0.35)]"
            >
              Sign In
            </Link>
          ) : null}
        </div>
      </div>
    </header>
  );
}

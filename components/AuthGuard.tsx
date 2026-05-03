"use client";

import type { ReactNode } from "react";
import { useEffect } from "react";
import { Loader2 } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/components/AuthProvider";

const PUBLIC_PATHS = new Set(["/", "/sign-in", "/sign-up"]);

export function AuthGuard({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { isSignedIn, loading } = useAuth();

  useEffect(() => {
    if (loading || !pathname) {
      return;
    }

    if (!PUBLIC_PATHS.has(pathname) && !isSignedIn) {
      router.replace(`/sign-in?redirect=${encodeURIComponent(pathname)}`);
    }
  }, [isSignedIn, loading, pathname, router]);

  if (!pathname) {
    return <>{children}</>;
  }

  if (!PUBLIC_PATHS.has(pathname) && (loading || !isSignedIn)) {
    return (
      <div className="flex min-h-[calc(100vh-64px)] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-brand" />
      </div>
    );
  }

  return <>{children}</>;
}

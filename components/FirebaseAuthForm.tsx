"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Loader2 } from "lucide-react";
import { useAuth } from "@/components/AuthProvider";

type FirebaseAuthFormProps = {
  mode: "sign-in" | "sign-up";
};

function mapAuthError(message: string) {
  if (message.includes("auth/invalid-credential")) {
    return "Invalid email or password.";
  }

  if (message.includes("auth/email-already-in-use")) {
    return "That email is already in use.";
  }

  if (message.includes("auth/weak-password")) {
    return "Password should be at least 6 characters.";
  }

  if (message.includes("auth/popup-closed-by-user")) {
    return "The Google sign-in popup was closed before finishing.";
  }

  return "Something went wrong. Please try again.";
}

export function FirebaseAuthForm({ mode }: FirebaseAuthFormProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTo = searchParams.get("redirect") || "/profile";
  const { signIn, signUp, signInWithGoogle, hasFirebaseConfig } = useAuth();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const isSignUp = mode === "sign-up";

  async function handleEmailAuth(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      if (isSignUp) {
        await signUp({ name, email, password });
      } else {
        await signIn(email, password);
      }

      router.replace(redirectTo);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Authentication failed.";
      setError(mapAuthError(message));
    } finally {
      setSubmitting(false);
    }
  }

  async function handleGoogleAuth() {
    setError("");
    setSubmitting(true);

    try {
      await signInWithGoogle();
      router.replace(redirectTo);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Google sign-in failed.";
      setError(mapAuthError(message));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-5 sm:space-y-6">
      {!hasFirebaseConfig && (
        <div className="rounded-[20px] border border-amber-500/25 bg-amber-500/10 px-4 py-3 text-sm text-amber-200">
          Firebase auth is not configured yet. Add the `NEXT_PUBLIC_FIREBASE_*` keys in `.env.local`.
        </div>
      )}

      <button
        type="button"
        onClick={handleGoogleAuth}
        disabled={submitting || !hasFirebaseConfig}
        className="flex h-14 w-full items-center justify-center gap-3 rounded-[16px] border border-white/18 bg-transparent px-4 text-[15px] font-medium text-white transition-colors hover:border-white/28 hover:bg-white/4 disabled:cursor-not-allowed disabled:opacity-60 sm:h-16 sm:gap-4 sm:rounded-[18px] sm:px-6 sm:text-[17px]"
      >
        {submitting ? (
          <Loader2 className="h-5 w-5 animate-spin" />
        ) : (
          <svg className="h-5 w-5 sm:h-6 sm:w-6" viewBox="0 0 24 24">
            <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
            <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
            <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
            <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
            <path d="M1 1h22v22H1z" fill="none" />
          </svg>
        )}
        Continue with Google
      </button>

      <div className="flex items-center gap-4">
        <div className="h-px flex-1 bg-white/10" />
        <span className="text-[10px] font-medium uppercase tracking-[0.2em] text-zinc-600 sm:text-xs sm:tracking-[0.24em]">
          {isSignUp ? "or sign up with email" : "or sign in with email"}
        </span>
        <div className="h-px flex-1 bg-white/10" />
      </div>

      <form className="space-y-5 sm:space-y-7" onSubmit={handleEmailAuth}>
        {isSignUp && (
          <div className="space-y-2">
            <label htmlFor="name" className="text-[13px] font-medium uppercase tracking-[0.08em] text-zinc-500 sm:text-[15px]">
              Full name
            </label>
            <input
              id="name"
              type="text"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Sherwin Carter"
              className="h-14 w-full rounded-[14px] border border-white/12 bg-white/14 px-4 text-base text-white outline-none transition placeholder:text-zinc-500 focus:border-[#8b5cf6] focus:bg-white/16 sm:h-18 sm:rounded-[16px] sm:px-6 sm:text-[18px]"
            />
          </div>
        )}

        <div className="space-y-2">
          <label htmlFor="email" className="text-[13px] font-medium uppercase tracking-[0.08em] text-zinc-500 sm:text-[15px]">
            Email address
          </label>
          <input
            id="email"
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="name@example.com"
            required
            className="h-14 w-full rounded-[14px] border border-white/12 bg-white/14 px-4 text-base text-white outline-none transition placeholder:text-zinc-500 focus:border-[#8b5cf6] focus:bg-white/16 sm:h-18 sm:rounded-[16px] sm:px-6 sm:text-[18px]"
          />
        </div>

        <div className="space-y-2">
          <label htmlFor="password" className="text-[13px] font-medium uppercase tracking-[0.08em] text-zinc-500 sm:text-[15px]">
            Password
          </label>
          <input
            id="password"
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder={isSignUp ? "Minimum 6 characters" : "Enter your password"}
            required
            minLength={6}
            className="h-14 w-full rounded-[14px] border border-white/12 bg-white/14 px-4 text-base text-white outline-none transition placeholder:text-zinc-500 focus:border-[#8b5cf6] focus:bg-white/16 sm:h-18 sm:rounded-[16px] sm:px-6 sm:text-[18px]"
          />
        </div>

        {error && (
          <p className="rounded-[18px] border border-rose-500/20 bg-rose-500/10 px-4 py-3 text-sm text-rose-300">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={submitting || !hasFirebaseConfig}
          className="flex h-14 w-full items-center justify-center rounded-[16px] border border-white/18 bg-transparent text-base font-semibold text-white transition-colors hover:bg-white/5 disabled:cursor-not-allowed disabled:opacity-60 sm:h-16 sm:rounded-[18px] sm:text-[18px]"
        >
          {submitting ? (
            <span className="flex items-center gap-2">
              <Loader2 className="h-4 w-4 animate-spin" />
              Please wait
            </span>
          ) : isSignUp ? (
            "Create account"
          ) : (
            "Sign in"
          )}
        </button>
      </form>

      <p className="pt-1 text-center text-sm text-zinc-500 sm:pt-2 sm:text-[16px]">
        {isSignUp ? "Already have an account? " : "Don't have an account? "}
        <Link
          href={isSignUp ? "/sign-in" : "/sign-up"}
          className="font-semibold text-[#9f86ff] hover:text-[#b6a0ff]"
        >
          {isSignUp ? "Sign in" : "Sign up"}
        </Link>
      </p>
    </div>
  );
}

"use client";

import { useState } from "react";
import { updateProfile } from "firebase/auth";
import { useTheme } from "next-themes";
import { Camera, Download, Loader2, Bell } from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import { auth } from "@/lib/firebase";
import { useStore } from "@/store/useStore";
import { useIsClient } from "@/lib/useIsClient";

function fileToDataUrl(file: File) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("Failed to read the selected image."));
    reader.readAsDataURL(file);
  });
}

export default function ProfilePage() {
  const { user, loading, signOut } = useAuth();
  const { resolvedTheme, setTheme } = useTheme();
  const { documentUrls, customProfilePhoto, setCustomProfilePhoto, analysisResult } = useStore();
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const isClient = useIsClient();

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || !e.target.files[0]) return;

    setUploadError(null);
    setUploadingPhoto(true);
    const file = e.target.files[0];
    const formData = new FormData();
    formData.append("file", file);
    formData.append("folder", "profile_photos");

    try {
      const res = await fetch("/api/upload/cloudinary", {
        method: "POST",
        body: formData,
      });

      if (res.ok) {
        const data = await res.json();
        setCustomProfilePhoto(data.secure_url);
        if (auth?.currentUser) {
          await updateProfile(auth.currentUser, { photoURL: data.secure_url });
        }
      } else {
        const errorData = await res.json().catch(() => null);
        const fallbackPhoto = await fileToDataUrl(file);
        setCustomProfilePhoto(fallbackPhoto);
        setUploadError(
          errorData?.error || `Cloud upload was denied (${res.status}). The photo was saved locally on this device instead.`
        );
      }
    } catch (err) {
      console.error("Failed to upload photo", err);
      try {
        const fallbackPhoto = await fileToDataUrl(file);
        setCustomProfilePhoto(fallbackPhoto);
        setUploadError("Cloud upload failed, so the photo was saved locally on this device instead.");
      } catch (fileError) {
        setUploadError(
          fileError instanceof Error ? fileError.message : (err instanceof Error ? err.message : "Failed to upload profile photo.")
        );
      }
    } finally {
      setUploadingPhoto(false);
      e.target.value = "";
    }
  };

  const latestReport = documentUrls.length > 0 ? documentUrls[documentUrls.length - 1] : null;

  if (loading || !isClient) {
    return (
      <div className="flex-1 flex items-center justify-center min-h-[calc(100vh-130px)]">
        <Loader2 className="w-8 h-8 animate-spin text-brand" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex-1 flex items-center justify-center text-text-muted min-h-[calc(100vh-130px)]">
        Please sign in to view your profile.
      </div>
    );
  }

  const isDarkMode = resolvedTheme === "dark";
  const displayName = user.displayName || "User";
  const email = user.email || "No email available";
  const initials = (displayName || email)
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const profilePhoto = customProfilePhoto || user.photoURL;

  return (
    <div className="relative flex flex-col items-center p-4 sm:p-8 flex-1 w-full min-h-[calc(100vh-130px)] overflow-hidden">
      <div className="absolute top-[-10%] right-[-10%] w-[500px] h-[500px] bg-[rgba(160,80,255,0.25)] rounded-full blur-[120px] pointer-events-none fixed" />
      <div className="absolute bottom-[10%] left-[-10%] w-[400px] h-[400px] bg-[rgba(200,160,255,0.15)] rounded-full blur-[100px] pointer-events-none fixed" />

      <div className="relative z-10 max-w-xl w-full flex flex-col gap-6 pb-20">
        <div className="relative">
          <p className="text-brand font-bold tracking-[0.2em] text-xs uppercase mb-2">Profile</p>
          <h1 className="text-4xl font-extrabold text-text-primary mb-3">Manage your space</h1>
          <p className="text-text-muted text-sm leading-relaxed max-w-sm">
            Theme, notifications, downloads, and your account details live here now.
          </p>

          <button className="absolute top-0 right-0 p-3 bg-surface-focus border border-border-default rounded-full text-brand shadow-sm">
            <Bell className="w-5 h-5" />
          </button>
        </div>

        <div className="panel-glass rounded-3xl p-6 flex items-center gap-5 mt-4">
          <div className="relative">
            <div className="w-20 h-20 rounded-full bg-surface-focus overflow-hidden border-2 border-border-default">
              {profilePhoto ? (
                <>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={profilePhoto} alt="Profile" className="w-full h-full object-cover" />
                </>
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-brand/10 text-lg font-semibold text-brand">
                  {initials}
                </div>
              )}
            </div>
            <label className="absolute -bottom-1 -right-1 w-8 h-8 bg-brand text-white rounded-full flex items-center justify-center cursor-pointer shadow-md border-2 border-surface hover:brightness-110 transition-all">
              <input type="file" accept="image/*" className="hidden" onChange={handlePhotoUpload} disabled={uploadingPhoto} />
              {uploadingPhoto ? <Loader2 className="w-4 h-4 animate-spin" /> : <Camera className="w-4 h-4" />}
            </label>
          </div>
          <div>
            <h2 className="text-xl font-bold text-text-primary">{displayName}</h2>
            <p className="text-xs text-text-muted mt-1 tracking-wider opacity-70">{email}</p>
            <p className="text-sm text-brand mt-2 font-medium">Add profile picture</p>
            {uploadError && (
              <p className="mt-2 text-xs text-amber-300">{uploadError}</p>
            )}
          </div>
        </div>

        <div className="mt-2">
          <h3 className="text-lg font-bold text-text-primary mb-3 px-1">Appearance</h3>
          <div className="panel-glass rounded-3xl p-5 px-6 flex items-center justify-between">
            <div className="pr-4">
              <p className="font-bold text-text-primary mb-1 text-base">Dark mode</p>
              <p className="text-sm text-text-muted">Switch the full application between light and dark mode.</p>
            </div>

            <button
              onClick={() => setTheme(isDarkMode ? "light" : "dark")}
              className={`relative inline-flex h-8 w-14 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out ${isDarkMode ? "bg-brand" : "bg-slate-300 dark:bg-surface-focus border-border-default"}`}
            >
              <span className={`pointer-events-none inline-block h-7 w-7 transform rounded-full bg-surface shadow ring-0 transition duration-200 ease-in-out ${isDarkMode ? "translate-x-6" : "translate-x-0"}`} />
            </button>
          </div>
        </div>

        <div className="mt-2">
          <h3 className="text-lg font-bold text-text-primary mb-3 px-1">Reports</h3>
          <div className="panel-glass rounded-3xl p-6 flex flex-col gap-4">
            <a
              href={latestReport || "#"}
              target={latestReport ? "_blank" : "_self"}
              rel="noopener noreferrer"
              className={`flex items-center justify-center gap-2 w-full py-4 rounded-2xl font-bold text-white transition-all shadow-md ${latestReport ? "bg-gradient-to-r from-brand-mid to-brand hover:brightness-110" : "bg-surface-focus text-text-muted pointer-events-none"}`}
            >
              <Download className="w-5 h-5" /> Download latest report
            </a>

            <p className="text-sm text-text-muted px-1">
              {latestReport
                ? `Latest report ready for ${analysisResult?.name || displayName || "you"}.`
                : "No reports uploaded yet."}
            </p>
          </div>
        </div>

        <div className="mt-2">
          <h3 className="text-lg font-bold text-text-primary mb-3 px-1">Account</h3>
          <div className="panel-glass rounded-3xl overflow-hidden flex flex-col">
            <button
              onClick={() => void signOut()}
              className="w-full text-left px-6 py-5 font-bold text-text-primary hover:bg-surface-focus transition-colors"
            >
              Sign out
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

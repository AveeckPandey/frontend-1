"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

type AppChromeProps = {
  children: ReactNode;
};

export function AppChrome({ children }: AppChromeProps) {
  const pathname = usePathname();
  const isAuthPage = pathname === "/sign-in" || pathname === "/sign-up";

  return (
    <>
      {!isAuthPage && <Navbar />}
      <main className={`flex-grow flex flex-col ${isAuthPage ? "" : "pt-16"}`}>
        {children}
      </main>
      {!isAuthPage && <Footer />}
    </>
  );
}

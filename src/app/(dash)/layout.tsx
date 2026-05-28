"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { sectionFromPath } from "@/lib/routes";
import { DashboardShell } from "@/components/nexa/DashboardShell";
import { ToastContainer } from "@/components/nexa/ToastContainer";
import { useNexaStore } from "@/hooks/useNexaStore";

export default function DashLayout({ children }: { children: React.ReactNode }) {
  const { data, view, setView, setActiveSection, hydrated } = useNexaStore();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    const section = sectionFromPath(pathname);
    if (section) setActiveSection(section);
  }, [pathname, setActiveSection]);

  useEffect(() => {
    if (!hydrated) return;
    if (!data.session) {
      router.replace("/login");
    }
  }, [data.session, router, hydrated]);

  if (!hydrated || !data.session) {
    return (
      <div className="fixed inset-0 flex items-center justify-center bg-[#050505] z-[9999]">
        {/* Centered Logo like TikTok Splash */}
        <div className="relative flex items-center justify-center animate-pulse" style={{ animationDuration: "2s" }}>
          {/* Subtle neon backglow */}
          <div className="absolute inset-0 bg-[#39FF14] blur-[60px] opacity-10 rounded-full scale-150"></div>
          
          <img 
            src="/logo.png" 
            alt="Nexa Logo" 
            className="relative z-10 w-32 md:w-40 h-auto drop-shadow-[0_0_15px_rgba(57,255,20,0.4)] object-contain"
          />
        </div>
      </div>
    );
  }

  return (
    <>
      <ToastContainer />
      <DashboardShell />
      {children}
    </>
  );
}

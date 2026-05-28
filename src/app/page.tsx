"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { SplashView } from "@/components/nexa/SplashView";
import { ToastContainer } from "@/components/nexa/ToastContainer";
import { useNexaStore } from "@/hooks/useNexaStore";

export default function Home() {
  const { view, data, hydrated } = useNexaStore();
  const router = useRouter();

  useEffect(() => {
    if (!hydrated) return;
    if (data.session) {
      router.replace("/feed");
    } else if (view !== "splash") {
      router.replace("/login");
    }
  }, [hydrated, view, data.session, router]);

  // Full-screen logo splash while hydrating
  if (!hydrated) {
    return (
      <div className="fixed inset-0 flex items-center justify-center bg-[#050505] z-[9999]">
        <div className="relative flex items-center justify-center" style={{ animation: "pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite" }}>
          {/* Ambient Glow */}
          <div className="absolute inset-0 bg-[#39FF14] blur-[80px] opacity-20 rounded-full scale-150 transition-all duration-1000"></div>
          
          <img
            src="/logo.png"
            alt="Nexa Logo"
            className="relative z-10 w-[55vw] max-w-[220px] md:max-w-[340px] h-auto drop-shadow-[0_0_25px_rgba(57,255,20,0.5)] object-contain transition-transform duration-700 ease-out"
          />
        </div>
      </div>
    );
  }

  return (
    <>
      <ToastContainer />
      {view === "splash" && <SplashView />}
    </>
  );
}

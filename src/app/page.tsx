"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { AuthView } from "@/components/nexa/AuthView";
import { SplashView } from "@/components/nexa/SplashView";
import { ToastContainer } from "@/components/nexa/ToastContainer";
import { useNexaStore } from "@/hooks/useNexaStore";

export default function Home() {
  const { view, data, hydrated } = useNexaStore();
  const router = useRouter();

  useEffect(() => {
    if (hydrated && view === "dashboard" && data.session) {
      router.replace("/feed");
    }
  }, [hydrated, view, data.session, router]);

  if (!hydrated) {
    return <div className="view" style={{ display: "grid", placeItems: "center" }}><p className="muted">Loading node data...</p></div>;
  }

  return (
    <>
      <ToastContainer />
      {view === "splash" && <SplashView />}
      {view === "auth" && <AuthView />}
    </>
  );
}

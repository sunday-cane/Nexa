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
      if (view !== "splash" && view !== "auth") setView("auth");
      router.replace("/");
    }
  }, [data.session, router, setView, view, hydrated]);

  if (!hydrated || !data.session) {
    return (
      <div className="view" style={{ display: "grid", placeItems: "center" }}>
        <p className="muted">Redirecting to secure access…</p>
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

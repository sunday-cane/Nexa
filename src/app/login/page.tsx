"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { AuthView } from "@/components/nexa/AuthView";
import { useNexaStore } from "@/hooks/useNexaStore";

export default function LoginPage() {
  const { hydrated, data, setAuthMode } = useNexaStore();
  const router = useRouter();

  useEffect(() => {
    setAuthMode("login");
  }, [setAuthMode]);

  useEffect(() => {
    if (hydrated && data.session) {
      router.replace("/feed");
    }
  }, [hydrated, data.session, router]);

  return <AuthView />;
}

"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { AuthView } from "@/components/nexa/AuthView";
import { useNexaStore } from "@/hooks/useNexaStore";

export default function SignupPage() {
  const { hydrated, data, setAuthMode } = useNexaStore();
  const router = useRouter();

  useEffect(() => {
    setAuthMode("register");
  }, [setAuthMode]);

  useEffect(() => {
    if (hydrated && data.session) {
      router.replace("/feed");
    }
  }, [hydrated, data.session, router]);

  return <AuthView />;
}

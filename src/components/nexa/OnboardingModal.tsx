"use client";

import { useNexaStore } from "@/hooks/useNexaStore";
import { useEffect } from "react";

export function OnboardingModal() {
  const { data, completeOnboarding } = useNexaStore();

  useEffect(() => {
    if (!data.onboardingComplete && data.session) {
      completeOnboarding();
    }
  }, [data.onboardingComplete, data.session, completeOnboarding]);

  return null;
}

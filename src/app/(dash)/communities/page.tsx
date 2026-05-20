"use client";

import { useEffect } from "react";
import { useNexaStore } from "@/hooks/useNexaStore";

export default function CommunitiesPage() {
  const { setActiveSection } = useNexaStore();
  useEffect(() => setActiveSection("communities"), [setActiveSection]);
  return null;
}

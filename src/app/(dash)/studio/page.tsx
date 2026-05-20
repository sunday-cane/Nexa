"use client";

import { useEffect } from "react";
import { useNexaStore } from "@/hooks/useNexaStore";

export default function StudioPage() {
  const { setActiveSection } = useNexaStore();
  useEffect(() => setActiveSection("studio"), [setActiveSection]);
  return null;
}

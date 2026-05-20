"use client";

import { useEffect } from "react";
import { useNexaStore } from "@/hooks/useNexaStore";

export default function ExplorePage() {
  const { setActiveSection } = useNexaStore();
  useEffect(() => setActiveSection("explore"), [setActiveSection]);
  return null;
}

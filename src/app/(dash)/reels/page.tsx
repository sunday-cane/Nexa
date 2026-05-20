"use client";

import { useEffect } from "react";
import { useNexaStore } from "@/hooks/useNexaStore";

export default function ReelsPage() {
  const { setActiveSection } = useNexaStore();
  useEffect(() => setActiveSection("reels"), [setActiveSection]);
  return null;
}

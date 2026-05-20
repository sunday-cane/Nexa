"use client";

import { useEffect } from "react";
import { useNexaStore } from "@/hooks/useNexaStore";

export default function FeedPage() {
  const { setActiveSection } = useNexaStore();
  useEffect(() => setActiveSection("feed"), [setActiveSection]);
  return null;
}

"use client";

import { useEffect } from "react";
import { useNexaStore } from "@/hooks/useNexaStore";

export default function SettingsPage() {
  const { setActiveSection } = useNexaStore();
  useEffect(() => setActiveSection("settings"), [setActiveSection]);
  return null;
}

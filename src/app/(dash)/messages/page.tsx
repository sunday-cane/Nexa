"use client";

import { useEffect } from "react";
import { useNexaStore } from "@/hooks/useNexaStore";

export default function MessagesPage() {
  const { setActiveSection } = useNexaStore();
  useEffect(() => setActiveSection("messages"), [setActiveSection]);
  return null;
}

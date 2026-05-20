"use client";

import { useEffect } from "react";
import { useNexaStore } from "@/hooks/useNexaStore";

export default function NotificationsPage() {
  const { setActiveSection } = useNexaStore();
  useEffect(() => setActiveSection("notifications"), [setActiveSection]);
  return null;
}

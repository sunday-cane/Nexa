"use client";

import { useEffect } from "react";
import { useNexaStore } from "@/hooks/useNexaStore";

export default function ProfilePage() {
  const { setActiveSection } = useNexaStore();
  useEffect(() => setActiveSection("profile"), [setActiveSection]);
  return null;
}

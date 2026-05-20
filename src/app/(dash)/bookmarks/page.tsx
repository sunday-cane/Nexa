"use client";

import { useEffect } from "react";
import { useNexaStore } from "@/hooks/useNexaStore";

export default function BookmarksPage() {
  const { setActiveSection } = useNexaStore();
  useEffect(() => setActiveSection("bookmarks"), [setActiveSection]);
  return null;
}

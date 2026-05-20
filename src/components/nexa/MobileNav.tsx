"use client";

import Link from "next/link";
import type { DashboardSection } from "@/lib/types";
import { SECTION_PATHS } from "@/lib/routes";
import { useNexaStore } from "@/hooks/useNexaStore";

const ITEMS: { section: DashboardSection; label: string; icon: string }[] = [
  { section: "feed", label: "Home", icon: "⌂" },
  { section: "explore", label: "Explore", icon: "◎" },
  { section: "reels", label: "Reels", icon: "▶" },
  { section: "messages", label: "DMs", icon: "✉" },
  { section: "profile", label: "Ghost", icon: "◈" },
];

export function MobileNav() {
  const { activeSection, setActiveSection, data } = useNexaStore();
  const unread = data.notifications.filter((n) => n.unread).length;

  return (
    <nav className="mobile-nav" aria-label="Main navigation">
      {ITEMS.map(({ section, label, icon }) => (
        <Link
          key={section}
          href={SECTION_PATHS[section]}
          className={`mobile-nav-item ${activeSection === section ? "active" : ""}`}
          onClick={() => setActiveSection(section)}
        >
          <span className="mobile-nav-icon">{icon}</span>
          <span>{label}</span>
          {section === "messages" && unread > 0 && (
            <span className="mobile-nav-badge">{unread}</span>
          )}
        </Link>
      ))}
    </nav>
  );
}

"use client";

import Link from "next/link";
import type { DashboardSection } from "@/lib/types";
import { SECTION_PATHS } from "@/lib/routes";
import { useNexaStore } from "@/hooks/useNexaStore";
import { Home, Compass, PlaySquare, MessageSquare } from "lucide-react";

function ghostColor(id: string) {
  const colors = [
    ["#39FF14", "#0d1117"],
    ["#ff3b5c", "#1a0008"],
    ["#22d3ee", "#001a1f"],
    ["#bf5af2", "#12001f"],
    ["#ff9f0a", "#1f0f00"],
    ["#30d158", "#001209"],
  ];
  if (!id) return colors[0];
  const i = id.charCodeAt(0) % colors.length;
  return colors[i];
}

export function MobileNav() {
  const { activeSection, setActiveSection, data } = useNexaStore();
  const unread = data.notifications.filter((n) => n.unread).length;

  const ghostId = data.session?.ghostId || "NX";
  const [fg, bg] = ghostColor(ghostId);
  const initials = ghostId.slice(0, 2).toUpperCase();

  const NAV_ITEMS = [
    { section: "feed" as DashboardSection, icon: Home },
    { section: "explore" as DashboardSection, icon: Compass },
    { section: "reels" as DashboardSection, icon: PlaySquare },
    { section: "messages" as DashboardSection, icon: MessageSquare, badge: unread },
  ];

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: `
        @media (min-width: 1080px) {
          .strict-mobile-nav {
            display: none !important;
          }
        }
      `}} />
      <div 
        className="strict-mobile-nav"
        style={{
          position: "fixed",
          bottom: 0,
          left: 0,
          right: 0,
          zIndex: 9999,
          background: "rgba(3, 5, 10, 0.9)",
          backdropFilter: "blur(16px)",
          WebkitBackdropFilter: "blur(16px)",
          borderTop: "1px solid rgba(57, 255, 20, 0.2)",
          boxShadow: "0 -4px 30px rgba(0, 0, 0, 0.5), 0 0 10px rgba(57, 255, 20, 0.05)",
          paddingBottom: "env(safe-area-inset-bottom, 0px)",
        }}
      >
      <nav 
        style={{
          display: "flex",
          flexDirection: "row",
          justifyContent: "space-around",
          alignItems: "center",
          height: "60px",
          width: "100%",
          padding: "0 10px",
        }}
      >
        {NAV_ITEMS.map(({ section, icon: Icon, badge }) => {
          const isActive = activeSection === section;
          return (
            <Link
              key={section}
              href={SECTION_PATHS[section]}
              onClick={() => setActiveSection(section)}
              style={{
                position: "relative",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                width: "48px",
                height: "48px",
                color: isActive ? "#39FF14" : "rgba(255, 255, 255, 0.5)",
                textDecoration: "none",
                WebkitTapHighlightColor: "transparent",
              }}
            >
              <Icon 
                size={26} 
                strokeWidth={isActive ? 2.5 : 2} 
                style={{
                  transition: "all 0.2s ease",
                  filter: isActive ? "drop-shadow(0 0 8px rgba(57,255,20,0.5))" : "none",
                  transform: isActive ? "scale(1.05)" : "scale(1)",
                }}
              />
              
              {/* Notification Badge */}
              {badge !== undefined && badge > 0 && (
                <div 
                  style={{
                    position: "absolute",
                    top: "6px",
                    right: "6px",
                    background: "#ff3b5c",
                    color: "white",
                    fontSize: "10px",
                    fontWeight: "bold",
                    height: "16px",
                    minWidth: "16px",
                    padding: "0 4px",
                    borderRadius: "8px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    border: "2px solid #050505",
                    lineHeight: 1,
                  }}
                >
                  {badge > 9 ? "9+" : badge}
                </div>
              )}
            </Link>
          );
        })}

        {/* Profile / Ghost Avatar */}
        <Link
          href={SECTION_PATHS.profile}
          onClick={() => setActiveSection("profile")}
          style={{
            position: "relative",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            width: "48px",
            height: "48px",
            textDecoration: "none",
            WebkitTapHighlightColor: "transparent",
          }}
        >
          <div 
            style={{
              width: "28px", 
              height: "28px", 
              borderRadius: "50%",
              background: `radial-gradient(circle at 30% 30%, ${fg}44, ${bg})`,
              border: activeSection === "profile" ? `2px solid ${fg}` : `2px solid rgba(255,255,255,0.3)`,
              display: "flex", 
              alignItems: "center", 
              justifyContent: "center",
              fontSize: "10px", 
              fontWeight: 800, 
              color: fg,
              transition: "all 0.2s ease",
              boxShadow: activeSection === "profile" ? `0 0 10px ${fg}66` : "none",
            }}
          >
            {initials}
          </div>
        </Link>
      </nav>
    </div>
    </>
  );
}

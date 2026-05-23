"use client";

import React from "react";
import { Home, Compass, Bell, User } from "lucide-react";
import { useNexaStore } from "@/hooks/useNexaStore";

export function BottomNavigation() {
  const { activeSection, setActiveSection, data } = useNexaStore();
  
  const unreadCount = data.notifications.filter((n) => n.unread).length;

  type NavItem = {
    id: "feed" | "explore" | "notifications" | "profile";
    icon: typeof Home;
    label: string;
    badge?: number;
  };

  const navItems: NavItem[] = [
    { id: "feed", icon: Home, label: "Feed" },
    { id: "explore", icon: Compass, label: "Explore" },
    { id: "notifications", icon: Bell, label: "Alerts", badge: unreadCount },
    { id: "profile", icon: User, label: "Identity" },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 bg-black border-t border-white/20 pb-safe md:hidden transition-transform duration-300">
      <div className="flex items-center justify-around h-16 px-2">
        {navItems.map((item) => {
          const isActive = activeSection === item.id;
          const Icon = item.icon;
          
          return (
            <button
              key={item.id}
              onClick={() => setActiveSection(item.id as any)}
              className="relative flex flex-col items-center justify-center w-full h-full space-y-1 text-xs font-mono transition-colors"
            >
              <div className={`relative p-1 transition-all duration-300 ${isActive ? 'text-white scale-110' : 'text-neutral-500 hover:text-neutral-300'}`}>
                <Icon size={22} strokeWidth={isActive ? 2.5 : 2} />
                
                {/* Notification Badge */}
                {item.badge ? (
                  <span className="absolute top-0 right-0 w-2 h-2 bg-white rounded-full animate-pulse" />
                ) : null}
              </div>
              <span className={`text-[9px] uppercase tracking-wider ${isActive ? 'text-white font-bold' : 'text-neutral-500'}`}>
                {item.label}
              </span>
              
              {/* Active Indicator Line */}
              {isActive && (
                <span className="absolute bottom-1 w-8 h-0.5 bg-white rounded-full" />
              )}
            </button>
          );
        })}
      </div>
      
      {/* CSS for safe-area-inset on modern mobile devices (iPhone notch etc) */}
      <style dangerouslySetInnerHTML={{__html: `
        .pb-safe { padding-bottom: env(safe-area-inset-bottom); }
      `}} />
    </nav>
  );
}

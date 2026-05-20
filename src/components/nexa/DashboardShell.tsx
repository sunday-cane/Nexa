"use client";

import { Sidebar } from "@/components/nexa/Sidebar";
import { MobileNav } from "@/components/nexa/MobileNav";
import { OnboardingModal } from "@/components/nexa/OnboardingModal";
import { RightPanel } from "@/components/nexa/RightPanel";
import { BookmarksSection } from "@/components/nexa/sections/BookmarksSection";
import { CommunitiesSection } from "@/components/nexa/sections/CommunitiesSection";
import { ExploreSection } from "@/components/nexa/sections/ExploreSection";
import { FeedSection } from "@/components/nexa/sections/FeedSection";
import { MessagesSection } from "@/components/nexa/sections/MessagesSection";
import { NotificationsSection } from "@/components/nexa/sections/NotificationsSection";
import { ProfileSection } from "@/components/nexa/sections/ProfileSection";
import { ReelsSection } from "@/components/nexa/sections/ReelsSection";
import { SettingsSection } from "@/components/nexa/sections/SettingsSection";
import { StudioSection } from "@/components/nexa/sections/StudioSection";
import { useNexaStore } from "@/hooks/useNexaStore";

export function DashboardShell() {
  const { activeSection } = useNexaStore();

  return (
    <section className="view dashboard-view">
      <OnboardingModal />
      <div className="dashboard-layout">
        <Sidebar />
        <main className="dashboard-main signal-stage">
          {activeSection === "feed" && <FeedSection />}
          {activeSection === "explore" && <ExploreSection />}
          {activeSection === "reels" && <ReelsSection />}
          {activeSection === "messages" && <MessagesSection />}
          {activeSection === "notifications" && <NotificationsSection />}
          {activeSection === "bookmarks" && <BookmarksSection />}
          {activeSection === "communities" && <CommunitiesSection />}
          {activeSection === "studio" && <StudioSection />}
          {activeSection === "profile" && <ProfileSection />}
          {activeSection === "settings" && <SettingsSection />}
        </main>
        <RightPanel />
      </div>
      <MobileNav />
    </section>
  );
}

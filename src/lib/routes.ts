import type { DashboardSection } from "./types";

export const SECTION_PATHS: Record<DashboardSection, string> = {
  feed: "/feed",
  explore: "/explore",
  reels: "/reels",
  messages: "/messages",
  notifications: "/notifications",
  bookmarks: "/bookmarks",
  communities: "/communities",
  studio: "/studio",
  profile: "/profile",
  settings: "/settings",
};

export function sectionFromPath(path: string): DashboardSection | null {
  const entry = Object.entries(SECTION_PATHS).find(([, p]) => p === path);
  return entry ? (entry[0] as DashboardSection) : null;
}

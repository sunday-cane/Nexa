import { expiryToMs, purgeExpiredPosts, purgeExpiredPulses } from "./expiry";
import { postMatchesQuery } from "./hashtags";
import { cryptoRandomId, generateGhostId } from "./ids";
import type { FeedFilter, GhostMode, NexaData, Post, UserSession } from "./types";

export const STORAGE_KEY = "nexa.app.state.v2";

const PULSE_TTL_MS = 24 * 60 * 60 * 1000;

export function createFallbackData(): NexaData {
  const now = Date.now();
  return {
    posts: [
      {
        sender: "NODE-7F3A",
        text: "Signal channel online. #GhostMode #CyberCreators",
        timestamp: now - 3600000,
        audience: "public",
        expiry: "none",
        media: ["IMAGE: neon-feed.png"],
        tags: ["#ghostmode", "#cybercreators"],
        likes: 24,
        reposts: 3,
        saves: 5,
        comments: [{ ghostId: "GHOST-A11", text: "Relay integrity confirmed." }],
        ownerGhostId: "NODE-7F3A",
      },
      {
        sender: "GHOST-10FA",
        text: "Dropped a new build — zero metadata, full ghost mode. #NexaReels",
        timestamp: now - 7200000,
        audience: "public",
        expiry: "none",
        media: ["VIDEO: night-build.mp4"],
        tags: ["#nexareels"],
        likes: 89,
        reposts: 12,
        saves: 31,
        comments: [{ ghostId: "ANON-77AB", text: "This hits different." }],
        ownerGhostId: "GHOST-10FA",
      },
    ],
    pulses: [
      {
        id: "NODE-001",
        title: "Node Beacon",
        description: "Silent beacon pulses in neon cyan.",
        createdAt: now - 3600000,
        expiresAt: now + PULSE_TTL_MS,
      },
      {
        id: "ANOMALY-212",
        title: "Core Fragment",
        description: "Ghost pattern detected in shard matrix.",
        createdAt: now - 1800000,
        expiresAt: now + PULSE_TTL_MS,
      },
    ],
    chat: [],
    trending: ["#GhostMode", "#NexaReels", "#AnonymousStories", "#CyberCreators", "#PrivateCircles"],
    suggestions: ["GHOST-10FA", "NODE-88CC", "VOID-329E", "ANON-77AB"],
    following: [],
    notifications: [
      { id: cryptoRandomId(), text: "GHOST-A11 liked your signal.", unread: true },
      { id: cryptoRandomId(), text: "NODE-3E9 started following you.", unread: true },
    ],
    bookmarks: [],
    reels: [
      { id: cryptoRandomId(), title: "Night Neon Code", views: "1.2M views", duration: "00:21" },
      { id: cryptoRandomId(), title: "Ghost Street Story", views: "846K views", duration: "00:34" },
    ],
    communities: [
      { name: "Privacy Engineers", members: "42K members", status: "Joined" },
      { name: "Reels Studio East", members: "17K members", status: "Join" },
      { name: "Nexa Founder Circle", members: "3.9K members", status: "Invite only" },
    ],
    channels: [
      { name: "Ghost Team", snippet: "Launch checklist updated.", unread: 2 },
      { name: "Creator Lab", snippet: "Video assets uploaded.", unread: 0 },
    ],
    studio: {
      reach: "1.4M",
      engagement: "12.8%",
      watchTime: "83.4h",
      followers: "+12.1K",
    },
    profileHighlights: ["Top Reel this week", "Verified anonymous creator", "Zero metadata uploads"],
    profileBio: "Anonymous creator focused on tech, privacy, and stories.",
    stealthMode: false,
    alwaysRotateGhost: false,
    onboardingComplete: false,
    session: null,
    likedPosts: [],
    repostedPosts: [],
  };
}

function migrateData(parsed: NexaData): NexaData {
  const fallback = createFallbackData();
  const now = Date.now();

  if (!Array.isArray(parsed.following)) parsed.following = fallback.following;
  if (typeof parsed.alwaysRotateGhost !== "boolean") parsed.alwaysRotateGhost = false;
  if (typeof parsed.onboardingComplete !== "boolean") parsed.onboardingComplete = false;
  if (!Array.isArray(parsed.likedPosts)) parsed.likedPosts = [];
  if (!Array.isArray(parsed.repostedPosts)) parsed.repostedPosts = [];

  parsed.pulses = (parsed.pulses ?? []).map((p) => ({
    ...p,
    createdAt: p.createdAt ?? now,
    expiresAt: p.expiresAt ?? now + PULSE_TTL_MS,
  }));

  parsed.posts = (parsed.posts ?? []).map((p) => ({
    ...p,
    expiresAt:
      p.expiresAt ?? expiryToMs(p.expiry ?? "none", p.timestamp) ?? undefined,
    tags: p.tags ?? [],
  }));

  parsed.posts = purgeExpiredPosts(parsed.posts);
  parsed.pulses = purgeExpiredPulses(parsed.pulses);

  return parsed;
}

function isValidData(parsed: unknown): parsed is NexaData {
  if (!parsed || typeof parsed !== "object") return false;
  const d = parsed as NexaData;
  return (
    Array.isArray(d.posts) &&
    Array.isArray(d.pulses) &&
    Array.isArray(d.chat) &&
    Array.isArray(d.trending) &&
    Array.isArray(d.suggestions) &&
    Array.isArray(d.notifications) &&
    Array.isArray(d.bookmarks) &&
    Array.isArray(d.reels) &&
    Array.isArray(d.communities) &&
    Array.isArray(d.channels) &&
    !!d.studio &&
    Array.isArray(d.profileHighlights) &&
    Array.isArray(d.likedPosts) &&
    Array.isArray(d.repostedPosts)
  );
}

export function loadData(): NexaData {
  if (typeof window === "undefined") return createFallbackData();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createFallbackData();
    const parsed = JSON.parse(raw) as NexaData;
    if (!isValidData(parsed)) return createFallbackData();
    if (typeof parsed.profileBio !== "string") parsed.profileBio = createFallbackData().profileBio;
    if (parsed.session === undefined) parsed.session = null;
    return migrateData(parsed);
  } catch {
    return createFallbackData();
  }
}

export function saveData(data: NexaData): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

export function filterPosts(
  posts: Post[],
  filter: FeedFilter,
  following: string[],
  sessionGhostId?: string
) {
  const active = purgeExpiredPosts(posts);
  const publicPosts = active.filter((p) => p.audience === "public");

  switch (filter) {
    case "following":
      return active.filter(
        (p) =>
          following.includes(p.sender) ||
          following.includes(p.ownerGhostId ?? "") ||
          p.ownerGhostId === sessionGhostId
      );
    case "trending":
      return [...publicPosts].sort((a, b) => (b.likes ?? 0) - (a.likes ?? 0));
    case "latest":
      return [...active].sort((a, b) => b.timestamp - a.timestamp);
    case "foryou":
    default:
      return publicPosts.length > 0 ? publicPosts : active;
  }
}

export function filterExplorePosts(
  posts: Post[],
  query: string,
  stealthMode: boolean,
  sessionGhostId?: string
): Post[] {
  let pool = purgeExpiredPosts(posts).filter((p) => p.audience === "public");

  if (stealthMode && sessionGhostId) {
    pool = pool.filter((p) => p.ownerGhostId !== sessionGhostId);
  }

  const q = query.trim();
  if (!q) return pool.slice(0, 8);
  return pool.filter((p) => postMatchesQuery(p, q)).slice(0, 12);
}

export function getVideoPosts(posts: Post[]) {
  return purgeExpiredPosts(posts).filter((p) =>
    (p.media || []).some((m) => m.toUpperCase().startsWith("VIDEO:"))
  );
}

export function resolveSender(
  ghostMode: GhostMode,
  session: UserSession | null,
  alias: string,
  alwaysRotate: boolean
): string {
  const mode = alwaysRotate ? "rotate" : ghostMode;
  if (mode === "off") return alias.toUpperCase().replace(/\s+/g, "-") || "PUBLIC-ALIAS";
  if (mode === "rotate") return generateGhostId("GHOST");
  return session?.ghostId ?? generateGhostId("GHOST");
}

export function getActivePulses(pulses: NexaData["pulses"]) {
  return purgeExpiredPulses(pulses);
}

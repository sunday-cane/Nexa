export type Audience = "public" | "followers" | "circle";
export type GhostMode = "on" | "rotate" | "off";
export type FeedFilter = "foryou" | "following" | "trending" | "latest";
export type DashboardSection =
  | "feed"
  | "explore"
  | "reels"
  | "messages"
  | "notifications"
  | "bookmarks"
  | "communities"
  | "studio"
  | "profile"
  | "settings";

export interface Comment {
  id?: string;
  ghostId: string;
  text: string;
  replies?: Comment[];
  createdAt?: number;
  threadAlias?: string;
}

export interface PostComment {
  id: string;
  post_id: string;
  author_id: string;
  author_ghost_id: string;
  content: string;
  is_op: boolean;
  created_at: string;
}

export interface ContentFlag {
  id: string;
  reporter_id: string;
  target_type: "post" | "comment";
  target_id: string;
  reason: string;
  status: "pending" | "reviewed" | "resolved";
  created_at: string;
}

export interface MediaItem {
  type: "image" | "video" | "audio" | "doc";
  url: string;
  name?: string;
}

export interface Post {
  id?: string;
  sender: string;
  text: string;
  timestamp: number;
  audience: Audience;
  expiry: string;
  expiresAt?: number | null;
  schedule?: string | null;
  media: string[];
  mediaUrls?: MediaItem[];
  tags?: string[];
  authorId?: string;
  likes?: number;
  reposts?: number;
  saves?: number;
  comments?: Comment[];
  ownerGhostId?: string;
}

export interface Pulse {
  id: string;
  dbId?: string;
  title: string;
  description: string;
  createdAt: number;
  expiresAt: number;
  mediaUrl?: string;
  ownerId?: string;
}

export interface Notification {
  id: string;
  text: string;
  unread: boolean;
}

export interface Bookmark {
  sender: string;
  text: string;
}

export interface ChatMessage {
  message: string;
  outgoing: boolean;
}

export interface Reel {
  id: string;
  title: string;
  views: string;
  duration: string;
}

export interface Community {
  name: string;
  members: string;
  status: string;
}

export interface Channel {
  name: string;
  snippet: string;
  unread: number;
}

export interface StudioMetrics {
  reach: string;
  engagement: string;
  watchTime: string;
  followers: string;
}

export interface UserSession {
  alias: string;
  ghostId: string;
  email?: string;
  userId?: string;
  avatarUrl?: string;
}

export interface NexaData {
  posts: Post[];
  pulses: Pulse[];
  chat: ChatMessage[];
  trending: string[];
  suggestions: string[];
  following: string[];
  notifications: Notification[];
  bookmarks: Bookmark[];
  reels: Reel[];
  communities: Community[];
  channels: Channel[];
  studio: StudioMetrics;
  profileHighlights: string[];
  profileBio: string;
  stealthMode: boolean;
  alwaysRotateGhost: boolean;
  onboardingComplete: boolean;
  session: UserSession | null;
  likedPosts: string[];
  repostedPosts: string[];
}

export type AppView = "splash" | "auth" | "dashboard";

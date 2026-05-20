import type { MediaItem, Post, Pulse } from "@/lib/types";

export interface DbPost {
  id: string;
  author_id: string | null;
  sender: string;
  text: string;
  audience: string;
  expiry: string;
  expires_at: string | null;
  media: string[];
  media_urls: MediaItem[];
  tags: string[];
  likes: number;
  reposts: number;
  saves: number;
  comments: any[];
  created_at: string;
}

export interface DbPulse {
  id: string;
  pulse_key: string;
  title: string;
  description: string;
  media_url: string | null;
  expires_at: string;
  created_at: string;
  author_id: string | null;
}

export function mapDbPost(row: DbPost): Post {
  return {
    id: row.id,
    sender: row.sender,
    text: row.text,
    timestamp: new Date(row.created_at).getTime(),
    audience: row.audience as Post["audience"],
    expiry: row.expiry,
    expiresAt: row.expires_at ? new Date(row.expires_at).getTime() : null,
    media: Array.isArray(row.media) ? row.media : [],
    mediaUrls: Array.isArray(row.media_urls) ? row.media_urls : [],
    tags: row.tags ?? [],
    likes: row.likes ?? 0,
    reposts: row.reposts ?? 0,
    saves: row.saves ?? 0,
    comments: Array.isArray(row.comments) ? row.comments : [],
    ownerGhostId: undefined,
    authorId: row.author_id ?? undefined,
  };
}

export function mapDbPulse(row: DbPulse): Pulse {
  return {
    id: row.pulse_key,
    dbId: row.id,
    title: row.title,
    description: row.description,
    createdAt: new Date(row.created_at).getTime(),
    expiresAt: new Date(row.expires_at).getTime(),
    mediaUrl: row.media_url ?? undefined,
    ownerId: row.author_id ?? undefined,
  };
}

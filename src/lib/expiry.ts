import type { Post, Pulse } from "./types";

export function expiryToMs(expiry: string, from = Date.now()): number | null {
  if (expiry === "24h") return from + 24 * 60 * 60 * 1000;
  if (expiry === "7d") return from + 7 * 24 * 60 * 60 * 1000;
  if (expiry === "burn") return from + 60 * 60 * 1000; // 1 hour burn limit
  return null;
}

export function isPostExpired(post: Post, now = Date.now()): boolean {
  if (post.expiresAt != null) return now >= post.expiresAt;
  const ms = expiryToMs(post.expiry, post.timestamp);
  if (ms == null) return false;
  return now >= ms;
}

export function isPulseExpired(pulse: Pulse, now = Date.now()): boolean {
  if (pulse.expiresAt != null) return now >= pulse.expiresAt;
  return false;
}

export function purgeExpiredPosts(posts: Post[]): Post[] {
  return posts.filter((p) => !isPostExpired(p));
}

export function purgeExpiredPulses(pulses: Pulse[]): Pulse[] {
  return pulses.filter((p) => !isPulseExpired(p));
}

export function expiryLabel(post: Post): string | null {
  if (post.expiry === "none" && !post.expiresAt) return null;
  const end = post.expiresAt ?? expiryToMs(post.expiry, post.timestamp);
  if (end == null) return null;
  const left = end - Date.now();
  if (left <= 0) return "Expired";
  if (post.expiry === "burn") return "🔥 Burn pending";
  const h = Math.floor(left / 3600000);
  if (h < 24) return `${h}h left`;
  return `${Math.floor(h / 24)}d left`;
}

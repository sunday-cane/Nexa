export function generateGhostId(prefix: string): string {
  const code = Math.random().toString(16).slice(2, 6).toUpperCase();
  return `${prefix}-${code}`;
}

export function cryptoRandomId(): string {
  return Math.random().toString(16).slice(2, 10);
}

export function relativeTime(timestamp: number): string {
  const seconds = Math.max(1, Math.floor((Date.now() - timestamp) / 1000));
  if (seconds < 60) return `${seconds}s ago`;
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
  return `${Math.floor(seconds / 86400)}d ago`;
}

export function getAvatarInitials(id: string): string {
  const parts = id.split("-");
  if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
  return id.slice(0, 2).toUpperCase();
}

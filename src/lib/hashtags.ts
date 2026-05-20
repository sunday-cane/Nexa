export function extractHashtags(text: string): string[] {
  const matches = text.match(/#[\w\u00C0-\u024F]+/g) ?? [];
  return [...new Set(matches.map((t) => t.toLowerCase()))];
}

export function postMatchesQuery(
  post: { text: string; sender: string; tags?: string[]; media?: string[] },
  query: string
): boolean {
  const q = query.trim().toLowerCase();
  if (!q) return true;

  if (q.startsWith("#")) {
    const tag = q.startsWith("#") ? q : `#${q}`;
    return (post.tags ?? []).some((t) => t === tag || t.includes(q.slice(1)));
  }

  return (
    post.text.toLowerCase().includes(q) ||
    post.sender.toLowerCase().includes(q) ||
    (post.media ?? []).some((m) => m.toLowerCase().includes(q)) ||
    (post.tags ?? []).some((t) => t.includes(q))
  );
}

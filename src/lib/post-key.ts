import type { Post } from "./types";

export function getPostKey(post: Post): string {
  return post.id ?? String(post.timestamp);
}

export function matchPostKey(post: Post, key: string): boolean {
  return getPostKey(post) === key;
}

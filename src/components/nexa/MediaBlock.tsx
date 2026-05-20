/* eslint-disable @next/next/no-img-element */
"use client";

import type { MediaItem, Post } from "@/lib/types";

export function MediaBlock({ post }: { post: Post }) {
  const items = post.mediaUrls ?? [];
  if (items.length === 0) return null;

  return (
    <div className="media-block">
      {items.map((item, i) => (
        <MediaItemView key={`${item.url}-${i}`} item={item} />
      ))}
    </div>
  );
}

function MediaItemView({ item }: { item: MediaItem }) {
  if (item.type === "image") {
    return (
      <img
        src={item.url}
        alt={item.name ?? "Signal media"}
        className="media-block-img"
        loading="lazy"
      />
    );
  }
  if (item.type === "video") {
    return (
      <video src={item.url} controls className="media-block-video" preload="metadata">
        <track kind="captions" />
      </video>
    );
  }
  if (item.type === "audio") {
    return <audio src={item.url} controls className="media-block-audio" />;
  }
  return (
    <a href={item.url} target="_blank" rel="noopener noreferrer" className="media-chip">
      {item.name ?? "Attachment"}
    </a>
  );
}

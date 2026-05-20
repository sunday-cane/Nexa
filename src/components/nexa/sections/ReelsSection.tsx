"use client";

import { useState } from "react";
import { EmptyState } from "@/components/nexa/EmptyState";
import { getVideoPosts } from "@/lib/storage";
import { useNexaStore } from "@/hooks/useNexaStore";

export function ReelsSection() {
  const { data, setActiveSection } = useNexaStore();
  const videoPosts = getVideoPosts(data.posts);
  const [activeUrl, setActiveUrl] = useState<string | null>(null);

  const items = [
    ...videoPosts.map((p) => ({
      key: String(p.id ?? p.timestamp),
      title: p.text.slice(0, 48) || "Video signal",
      subtitle: p.sender,
      url: p.mediaUrls?.find((m) => m.type === "video")?.url,
    })),
    ...data.reels.map((r) => ({
      key: r.id,
      title: r.title,
      subtitle: r.views,
      url: undefined as string | undefined,
    })),
  ];

  return (
    <section className="panel glass">
      <h2>Reels</h2>
      <p className="muted small">Short video signals from the void grid.</p>

      {activeUrl && (
        <div className="reel-player-wrap">
          <video src={activeUrl} controls autoPlay className="reel-player" />
          <button type="button" className="btn btn-outline" onClick={() => setActiveUrl(null)}>
            Close player
          </button>
        </div>
      )}

      <div className="list-grid">
        {items.length === 0 ? (
          <EmptyState
            title="No video signals"
            description="Attach a video when publishing. Reels appear here automatically."
            actionLabel="Create signal"
            onAction={() => setActiveSection("feed")}
          />
        ) : (
          items.map((item) => (
            <article key={item.key} className="mini-card reel-card">
              <h4>{item.title}</h4>
              <p className="muted">{item.subtitle}</p>
              <button
                type="button"
                className="btn btn-outline"
                disabled={!item.url}
                onClick={() => item.url && setActiveUrl(item.url)}
              >
                {item.url ? "Watch" : "No file (demo reel)"}
              </button>
            </article>
          ))
        )}
      </div>
    </section>
  );
}

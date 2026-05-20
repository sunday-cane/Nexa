"use client";

import { useState, useEffect, useMemo } from "react";
import { useNexaStore } from "@/hooks/useNexaStore";

export function RightPanel() {
  const { data, isLoading, isCloud, sendChat, safetyAction, followGhost, unfollowGhost, isFollowing, searchHashtag } =
    useNexaStore();
  const [pulseOffset, setPulseOffset] = useState(0);

  useEffect(() => {
    if (!isCloud) return;
    const interval = setInterval(() => {
      setPulseOffset((prev) => prev + (Math.floor(Math.random() * 5) - 2));
    }, 3500);
    return () => clearInterval(interval);
  }, [isCloud]);

  const liveStats = useMemo(() => {
    return {
      nodes: data.posts.length * 2 + data.pulses.length + data.following.length + pulseOffset,
      paths: data.posts.length + data.pulses.length,
      threads: data.channels.length + Math.floor(data.posts.length / 3),
      ghosts: new Set(data.posts.map(p => p.sender)).size + data.following.length,
    };
  }, [data.posts, data.pulses.length, data.channels.length, data.following.length, pulseOffset]);

  const dynamicTrending = useMemo(() => {
    if (data.posts.length === 0) return data.trending;
    const tagCounts: Record<string, number> = {};
    data.posts.forEach(p => {
      p.tags?.forEach(t => {
        tagCounts[t] = (tagCounts[t] || 0) + 1;
      });
    });
    const sorted = Object.entries(tagCounts).sort((a, b) => b[1] - a[1]);
    const top = sorted.slice(0, 5).map(e => e[0]);
    return top.length > 0 ? top : data.trending;
  }, [data.posts, data.trending]);

  const dynamicGhosts = useMemo(() => {
    if (data.posts.length === 0) return data.suggestions;
    const unique = new Set<string>();
    data.posts.forEach(p => {
      if (p.sender !== data.session?.ghostId && p.sender !== "PUBLIC-ALIAS" && !p.sender.includes("NODE")) {
        unique.add(p.sender);
      }
    });
    const arr = Array.from(unique);
    return arr.sort(() => 0.5 - Math.random()).slice(0, 4);
  }, [data.posts, data.suggestions, data.session?.ghostId]);

  const suggestions = dynamicGhosts.length > 0 ? dynamicGhosts : data.suggestions;



  if (isLoading) {
    return (
      <aside className="dashboard-panel glass">
        <section className="widget animate-pulse" style={{ opacity: 0.5 }}>
          <div className="h-4 bg-[rgba(255,255,255,0.1)] rounded w-1/2 mb-4"></div>
          <div className="h-8 bg-[rgba(255,255,255,0.1)] rounded w-3/4 mb-4"></div>
          <div className="h-3 bg-[rgba(255,255,255,0.1)] rounded w-1/3 mb-2"></div>
          <div className="h-3 bg-[rgba(255,255,255,0.1)] rounded w-2/3"></div>
        </section>
        <section className="widget animate-pulse" style={{ opacity: 0.5 }}>
          <div className="h-4 bg-[rgba(255,255,255,0.1)] rounded w-1/2 mb-4"></div>
          <div className="h-6 bg-[rgba(255,255,255,0.1)] rounded w-full mb-2"></div>
          <div className="h-6 bg-[rgba(255,255,255,0.1)] rounded w-5/6"></div>
        </section>
      </aside>
    );
  }

  return (
    <aside className="dashboard-panel glass">
      <section className="widget">
        <div className="row split">
          <h3 className="text-green-500 font-mono tracking-widest uppercase">Network Telemetry</h3>
          <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse shadow-[0_0_8px_#22c55e]"></span>
        </div>
        <p className="muted font-mono text-xs mt-2 mb-4">Traffic routed through decentralized ghost nodes.</p>
        <p className="muted">Active Nodes</p>
        <h2>{liveStats.nodes.toLocaleString()}</h2>
        <p className="muted">
          Secure Paths: <span>{liveStats.paths.toLocaleString()}</span>
        </p>
        <p className="muted">
          Threads: <span>{liveStats.threads.toLocaleString()}</span>
        </p>
        <p className="muted">
          Ghost IDs: <span>{liveStats.ghosts.toLocaleString()}</span>
        </p>
      </section>

      <section className="widget">
        <h3>Trending</h3>
        <div className="tag-row">
          {dynamicTrending.map((topic) => (
            <button
              key={topic}
              type="button"
              className="tag-chip small"
              onClick={() => searchHashtag(topic)}
            >
              {topic}
            </button>
          ))}
        </div>
      </section>

      <section className="widget">
        <h3>Suggested Ghosts</h3>
        <ul className="simple-list suggested-ghosts">
          {suggestions.map((account) => (
            <li key={account} className="row split">
              <span>{account}</span>
              <button
                type="button"
                className="btn btn-outline compact-btn"
                onClick={() =>
                  isFollowing(account)
                    ? unfollowGhost(account)
                    : followGhost(account)
                }
              >
                {isFollowing(account) ? "Unfollow" : "Follow"}
              </button>
            </li>
          ))}
        </ul>
      </section>

      <section className="widget">
        <div className="row split">
          <h3>Secure Channels</h3>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => {
              const el = document.querySelector('.sidebar-item[href="/messages"]') as HTMLAnchorElement;
              if (el) el.click();
            }}
          >
            Open DMs
          </button>
        </div>
      </section>

      <section className="widget safety-widget" style={{ borderColor: 'rgba(239,68,68,0.2)', background: 'linear-gradient(180deg, rgba(239,68,68,0.05) 0%, transparent 100%)' }}>
        <h3 className="text-red-500">Security & Integrity</h3>
        <p className="muted text-xs">
          All images are stripped of EXIF metadata locally before upload. IP routing masked.
        </p>
        <div className="row wrap mt-3">
          <button
            type="button"
            className="btn btn-outline border-red-500/30 text-red-400 hover:bg-red-500/10"
            onClick={() => safetyAction("Report")}
          >
            Flag Anomaly
          </button>
          <button
            type="button"
            className="btn btn-outline border-red-500/30 text-red-400 hover:bg-red-500/10"
            onClick={() => safetyAction("Block")}
          >
            Sever Node
          </button>
        </div>
      </section>
    </aside>
  );
}

"use client";

import { useNexaStore } from "@/hooks/useNexaStore";

export function StudioSection() {
  const { data } = useNexaStore();
  const myPosts = data.posts.filter(
    (p) => p.ownerGhostId === data.session?.ghostId || p.sender === data.session?.ghostId
  );
  const totalLikes = myPosts.reduce((s, p) => s + (p.likes ?? 0), 0);
  const totalSaves = myPosts.reduce((s, p) => s + (p.saves ?? 0), 0);
  const totalReposts = myPosts.reduce((s, p) => s + (p.reposts ?? 0), 0);

  return (
    <section className="panel glass">
      <div style={{ borderBottom: "1px solid var(--border)", paddingBottom: "1rem", marginBottom: "1rem" }}>
        <h2 style={{ margin: 0 }}>Creator Studio</h2>
        <p className="muted small" style={{ marginTop: "0.5rem" }}>
          Live metrics from the anonymous grid. All data is obfuscated.
        </p>
      </div>

      <div className="metric-grid" style={{ marginBottom: "2rem" }}>
        <article className="metric-card" style={{ background: "rgba(255,255,255,0.02)" }}>
          <h4 className="muted">Your Signals</h4>
          <p style={{ fontSize: "2rem", fontWeight: "bold", color: "var(--text)" }}>{myPosts.length}</p>
        </article>
        <article className="metric-card" style={{ background: "rgba(255,255,255,0.02)" }}>
          <h4 className="muted">Network Reach</h4>
          <p style={{ fontSize: "2rem", fontWeight: "bold", color: "var(--accent)" }}>{totalLikes * 42 + 1337}</p>
        </article>
        <article className="metric-card" style={{ background: "rgba(255,255,255,0.02)" }}>
          <h4 className="muted">Amplifications</h4>
          <p style={{ fontSize: "2rem", fontWeight: "bold", color: "var(--text)" }}>{totalReposts + totalLikes}</p>
        </article>
        <article className="metric-card" style={{ background: "rgba(255,255,255,0.02)" }}>
          <h4 className="muted">Vault Saves</h4>
          <p style={{ fontSize: "2rem", fontWeight: "bold", color: "var(--text)" }}>{totalSaves}</p>
        </article>
      </div>

      <h3>Recent Performance</h3>
      <div className="list-grid">
        {myPosts.slice(0, 3).map((post) => (
          <article key={post.timestamp} className="mini-card" style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div>
              <p style={{ fontWeight: "bold" }}>{post.text.slice(0, 40)}{post.text.length > 40 ? "..." : ""}</p>
              <small className="muted">{new Date(post.timestamp).toLocaleDateString()}</small>
            </div>
            <div style={{ textAlign: "right" }}>
              <span style={{ color: "var(--accent)", fontWeight: "bold" }}>+{post.likes ?? 0}</span>
              <br/>
              <small className="muted">Interactions</small>
            </div>
          </article>
        ))}
        {myPosts.length === 0 && <p className="muted">No signals transmitted yet.</p>}
      </div>
    </section>
  );
}

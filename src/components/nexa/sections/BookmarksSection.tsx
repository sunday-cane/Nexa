"use client";

import { useNexaStore } from "@/hooks/useNexaStore";

export function BookmarksSection() {
  const { data } = useNexaStore();

  return (
    <section className="panel glass" style={{ minHeight: "100%" }}>
      <div style={{ borderBottom: "1px solid var(--border)", paddingBottom: "1rem", marginBottom: "1rem" }}>
        <h2 style={{ margin: 0 }}>Secure Vault</h2>
        <p className="muted small" style={{ marginTop: "0.5rem" }}>Locally encrypted saved posts and bookmarks.</p>
      </div>

      <div className="list-grid">
        {data.bookmarks.length === 0 ? (
          <article className="mini-card" style={{ textAlign: "center", padding: "3rem 1rem" }}>
            <p className="muted">Your vault is empty. Save posts from the feed to encrypt them here.</p>
          </article>
        ) : (
          data.bookmarks.map((b, i) => (
            <article key={i} className="mini-card" style={{ borderLeft: "3px solid var(--accent)" }}>
              <h4 style={{ color: "var(--accent)" }}>{b.sender}</h4>
              <p style={{ margin: "0.5rem 0" }}>{b.text}</p>
              <small className="muted">Decrypted from local storage</small>
            </article>
          ))
        )}
      </div>
    </section>
  );
}

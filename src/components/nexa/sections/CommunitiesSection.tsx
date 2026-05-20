"use client";

import { useNexaStore } from "@/hooks/useNexaStore";

export function CommunitiesSection() {
  const { data, toggleCommunity } = useNexaStore();

  return (
    <section className="panel glass">
      <div style={{ borderBottom: "1px solid var(--border)", paddingBottom: "1rem", marginBottom: "1rem" }}>
        <h2 style={{ margin: 0 }}>Underground Circles</h2>
        <p className="muted small" style={{ marginTop: "0.5rem" }}>
          Private, anonymous enclaves. Access requires an invite or entry fee.
        </p>
      </div>
      
      <div className="list-grid">
        {data.communities.map((community) => {
          const joined = community.status === "Joined";
          return (
            <article key={community.name} className="mini-card" style={{ border: joined ? "1px solid var(--accent)" : "1px solid var(--border)" }}>
              {joined && <span className="soon-tag" style={{ background: "var(--accent)", color: "#000" }}>Member</span>}
              <h4 style={{ marginTop: joined ? "1rem" : "0" }}>{community.name}</h4>
              <p className="muted">{community.members} Members</p>
              <div style={{ display: "flex", gap: "0.5rem", marginTop: "1rem" }}>
                <button
                  type="button"
                  className={`btn btn-outline ${joined ? "active" : ""}`}
                  onClick={() => toggleCommunity(community.name)}
                  style={{ flex: 1 }}
                >
                  {joined ? "Leave" : "Join"}
                </button>
                {joined && (
                  <button type="button" className="btn" style={{ flex: 1 }}>
                    Enter
                  </button>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}

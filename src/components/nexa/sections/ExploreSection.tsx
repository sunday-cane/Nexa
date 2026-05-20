"use client";

import { useNexaStore } from "@/hooks/useNexaStore";

export function ExploreSection() {
  const {
    exploreQuery,
    setExploreQuery,
    exploreResults,
    data,
    searchHashtag,
  } = useNexaStore();

  return (
    <section className="panel glass">
      <h2>Explore</h2>
      {data.stealthMode && (
        <p className="stealth-banner">
          Stealth active — your public signals are hidden from discovery.
        </p>
      )}
      <input
        type="text"
        placeholder="Search posts, #hashtags, creators..."
        value={exploreQuery}
        onChange={(e) => setExploreQuery(e.target.value)}
      />
      {exploreQuery.trim() && (
        <p className="muted">Scanning anonymous network...</p>
      )}
      <div className="tag-row" style={{ marginTop: 12 }}>
        {data.trending.map((topic) => (
          <button
            key={topic}
            type="button"
            className="tag-chip"
            onClick={() => searchHashtag(topic)}
          >
            {topic}
          </button>
        ))}
      </div>
      <div className="list-grid">
        {exploreResults.length === 0 ? (
          <article className="mini-card empty-state">
            <h4>No signals found</h4>
            <p className="muted">
              Try a #hashtag from trending or post a public build from Home.
            </p>
          </article>
        ) : (
          exploreResults.map((post) => (
            <article key={post.timestamp} className="mini-card">
              <h4>{post.sender}</h4>
              <p>{post.text.slice(0, 120)}</p>
              <div className="tag-row">
                {(post.tags ?? []).map((tag) => (
                  <button
                    key={tag}
                    type="button"
                    className="tag-chip small"
                    onClick={() => searchHashtag(tag)}
                  >
                    {tag}
                  </button>
                ))}
              </div>
            </article>
          ))
        )}
      </div>
    </section>
  );
}

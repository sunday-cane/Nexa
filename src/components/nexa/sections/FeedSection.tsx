"use client";

import { FormEvent, useRef, useState, useEffect } from "react";
import { PulseStories } from "@/components/nexa/PulseStories";
import { PostCard } from "@/components/nexa/PostCard";
import { VirtualFeed } from "@/components/nexa/VirtualFeed";
import { getAvatarInitials } from "@/lib/ids";
import { uploadFilesForPost } from "@/lib/media-upload";
import type { Audience, FeedFilter, GhostMode } from "@/lib/types";
import { useNexaStore } from "@/hooks/useNexaStore";

const FEED_TABS: { filter: FeedFilter; label: string }[] = [
  { filter: "foryou", label: "For You" },
  { filter: "following", label: "Following" },
  { filter: "trending", label: "Trending" },
  { filter: "latest", label: "Latest" },
];

export function FeedSection() {
  const {
    data,
    filteredPosts,
    activePulses,
    feedFilter,
    setFeedFilter,
    publishPost,
    addPulse,
    isCloud,
    showToast,
    isLoading,
  } = useNexaStore();

  const [text, setText] = useState("");
  const [audience, setAudience] = useState<Audience>("public");
  const [ghostMode, setGhostMode] = useState<GhostMode>("on");
  const [expiry, setExpiry] = useState("none");
  const [advancedOpen, setAdvancedOpen] = useState(false);
  const [mediaFiles, setMediaFiles] = useState<File[]>([]);
  const [mediaPreviews, setMediaPreviews] = useState<string[]>([]);
  const [storiesOpen, setStoriesOpen] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [pulseUploading, setPulseUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const pulseFileRef = useRef<HTMLInputElement>(null);

  const ghostLabel = data.session?.ghostId ?? "NX";


  useEffect(() => {
    const urls = mediaFiles.map((f) => URL.createObjectURL(f));
    setMediaPreviews(urls);
    return () => urls.forEach((url) => URL.revokeObjectURL(url));
  }, [mediaFiles]);

  function handleMediaChange() {
    const files = Array.from(fileRef.current?.files ?? []);
    setMediaFiles(files);
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const trimmed = text.trim();
    if (!trimmed && mediaFiles.length === 0) return;
    setUploading(true);
    try {
      const { media, mediaUrls } = await uploadFilesForPost(mediaFiles, data.session?.userId);
      await publishPost({ text: trimmed || "New signal", audience, ghostMode, expiry, media, mediaUrls });
      setText("");
      if (fileRef.current) fileRef.current.value = "";
      setMediaFiles([]);
      setAdvancedOpen(false);
    } finally {
      setUploading(false);
    }
  }

  async function handlePulseUpload() {
    const files = Array.from(pulseFileRef.current?.files ?? []);
    if (files.length === 0) {
      await addPulse(); // Just text pulse if no file
      return;
    }
    setPulseUploading(true);
    try {
      const { mediaUrls } = await uploadFilesForPost(files, data.session?.userId);
      await addPulse(mediaUrls[0]?.url);
      if (pulseFileRef.current) pulseFileRef.current.value = "";
    } finally {
      setPulseUploading(false);
    }
  }

  return (
    <>
      {storiesOpen && activePulses.length > 0 && (
        <PulseStories pulses={activePulses} onClose={() => setStoriesOpen(false)} />
      )}

      {isCloud && (
        <div className="cloud-badge" style={{ display: 'flex', alignItems: 'center', gap: '8px', background: 'rgba(34,197,94,0.1)', color: '#22c55e', border: '1px solid rgba(34,197,94,0.2)' }}>
          <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse shadow-[0_0_8px_#22c55e]"></span>
          <span className="font-mono text-xs uppercase tracking-widest">Global Signal Grid Active • Connection Secured</span>
        </div>
      )}

      <nav className="feed-tabs">
        {FEED_TABS.map(({ filter, label }) => (
          <button
            key={filter}
            type="button"
            className={`feed-tab ${feedFilter === filter ? "active" : ""}`}
            onClick={() => setFeedFilter(filter)}
          >
            {label}
          </button>
        ))}
      </nav>

      <section className="naked-panel">
        <div className="insta-rail">
          {/* Add Pulse Button */}
          <div className="insta-ring-wrapper" onClick={() => pulseFileRef.current?.click()}>
             <div className="insta-ring add-pulse">
                <div className="insta-ring-inner">
                   <svg width="24" height="24" fill="none" stroke="var(--muted)" strokeWidth="2" viewBox="0 0 24 24"><path d="M12 5v14m-7-7h14"></path></svg>
                </div>
             </div>
             <span className="muted small" style={{ fontSize: '0.7rem', fontWeight: 600 }}>Your Pulse</span>
          </div>
          
          <input
            ref={pulseFileRef}
            type="file"
            className="media-input-hidden"
            accept="image/*,video/*"
            onChange={handlePulseUpload}
            style={{ display: 'none' }}
          />

          {/* Active Pulses */}
          {activePulses.map((pulse) => (
             <div key={pulse.id} className="insta-ring-wrapper" onClick={() => setStoriesOpen(true)}>
                <div className="insta-ring">
                   <div className="insta-ring-inner">
                      {pulse.mediaUrl ? (
                         <img src={pulse.mediaUrl} alt="Pulse" />
                      ) : (
                         pulse.id.slice(0, 2).toUpperCase()
                      )}
                   </div>
                </div>
                <span className="muted small" style={{ fontSize: '0.7rem', fontWeight: 600 }}>{pulse.id.slice(0, 5)}</span>
             </div>
          ))}
        </div>
      </section>

      {/* Compact Composer (Naked Integration) */}
      <section className="naked-panel" style={{ paddingTop: 0 }}>
        <form onSubmit={handleSubmit}>
          <div className="compact-composer">
            <div className="avatar small-avatar" style={{ border: 'none', background: 'transparent' }}>
               {getAvatarInitials(ghostLabel)}
            </div>
            
            <div className="compact-input-wrapper">
              <input
                type="text"
                placeholder="Share your build… use #hashtags to get discovered"
                value={text}
                onChange={(e) => setText(e.target.value)}
              />
              
              <button type="button" className="icon-btn" onClick={() => fileRef.current?.click()} title="Photo / Video" disabled={uploading}>
                <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect><circle cx="8.5" cy="8.5" r="1.5"></circle><polyline points="21 15 16 10 5 21"></polyline></svg>
              </button>
              
              <button type="button" className="icon-btn" onClick={() => showToast("Polls feature coming in v2.0.", "info")} title="Poll">
                <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><line x1="18" y1="20" x2="18" y2="10"></line><line x1="12" y1="20" x2="12" y2="4"></line><line x1="6" y1="20" x2="6" y2="14"></line></svg>
              </button>
              
              <button type="button" className="icon-btn" onClick={() => setAdvancedOpen((o) => !o)} title="Options">
                <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><line x1="4" y1="21" x2="4" y2="14"></line><line x1="4" y1="10" x2="4" y2="3"></line><line x1="12" y1="21" x2="12" y2="12"></line><line x1="12" y1="8" x2="12" y2="3"></line><line x1="20" y1="21" x2="20" y2="16"></line><line x1="20" y1="12" x2="20" y2="3"></line><line x1="1" y1="14" x2="7" y2="14"></line><line x1="9" y1="8" x2="15" y2="8"></line><line x1="17" y1="16" x2="23" y2="16"></line></svg>
              </button>
            </div>

            <button type="submit" className="btn btn-small" disabled={uploading}>
              {uploading ? "..." : "Publish"}
            </button>
          </div>

          <input
            ref={fileRef}
            type="file"
            className="media-input-hidden"
            multiple
            accept="image/*,video/*,audio/*"
            onChange={handleMediaChange}
          />
          
          {mediaPreviews.length > 0 && (
            <div className="media-preview-container" style={{ padding: '0 50px' }}>
              {mediaPreviews.map((url, i) => (
                <img key={i} src={url} alt="Preview" className="media-preview-img" />
              ))}
            </div>
          )}
          
          {advancedOpen && (
            <div className="composer-grid" style={{ padding: '12px 50px' }}>
              <label>
                Audience
                <select
                  value={audience}
                  onChange={(e) => setAudience(e.target.value as Audience)}
                >
                  <option value="public">Public</option>
                  <option value="followers">Followers</option>
                  <option value="circle">Private Circle</option>
                </select>
              </label>
              <label>
                Ghost Identity
                <select
                  value={ghostMode}
                  onChange={(e) => setGhostMode(e.target.value as GhostMode)}
                  disabled={data.alwaysRotateGhost}
                >
                  <option value="on">Ghost On</option>
                  <option value="rotate">Rotate Ghost ID</option>
                  <option value="off">Public Alias</option>
                </select>
              </label>
              <label>
                Expiry
                <select value={expiry} onChange={(e) => setExpiry(e.target.value)}>
                  <option value="none">Never</option>
                  <option value="24h">24 Hours</option>
                  <option value="7d">7 Days</option>
                  <option value="burn">Burn After Reading (1h)</option>
                </select>
              </label>
              <p className="muted small font-mono text-red-400" style={{ gridColumn: '1 / -1' }}>
                <span className="w-2 h-2 bg-red-500 rounded-full inline-block mr-2 animate-pulse"></span>
                EXIF stripped on images. Deep routing applied.
              </p>
            </div>
          )}
        </form>
      </section>

      <section className="naked-panel" style={{ paddingTop: 0 }}>
        {isLoading ? (
          <div className="stream-grid">
            {[1, 2, 3].map((i) => (
              <article key={i} className="signal-card animate-pulse" style={{ opacity: 0.5 }}>
                <div className="flex justify-between mb-2">
                  <div className="h-4 bg-[rgba(255,255,255,0.1)] rounded w-1/4"></div>
                  <div className="h-4 bg-[rgba(255,255,255,0.1)] rounded w-1/6"></div>
                </div>
                <div className="h-6 bg-[rgba(255,255,255,0.1)] rounded w-1/3 mb-4"></div>
                <div className="h-4 bg-[rgba(255,255,255,0.1)] rounded w-full mb-2"></div>
                <div className="h-4 bg-[rgba(255,255,255,0.1)] rounded w-5/6"></div>
              </article>
            ))}
          </div>
        ) : filteredPosts.length === 0 ? (
          <article className="signal-card">
            <p className="muted">
              {feedFilter === "following"
                ? "Follow ghosts from Explore to fill this feed."
                : "No signals yet. Publish your first build."}
            </p>
          </article>
        ) : (
          <div className="stream-grid">
            {filteredPosts.map((post) => (
              <PostCard key={post.id || post.timestamp} post={post} />
            ))}
          </div>
        )}
      </section>
    </>
  );
}

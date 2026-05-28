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
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', background: 'rgba(34,197,94,0.08)', color: '#22c55e', border: '1px solid rgba(34,197,94,0.15)', borderRadius: '999px', padding: '5px 14px', marginBottom: '8px', width: 'fit-content' }}>
          <span style={{ width: '6px', height: '6px', background: '#22c55e', borderRadius: '50%', display: 'inline-block', boxShadow: '0 0 8px #22c55e', animation: 'pulse 2s infinite' }}></span>
          <span style={{ fontFamily: 'monospace', fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.12em' }}>Global Signal Grid · Secured</span>
        </div>
      )}

      {/* ── VIP Stories / Pulse Rail ── */}
      <section style={{
        background: 'linear-gradient(135deg, rgba(13,17,23,0.95) 0%, rgba(22,27,34,0.9) 100%)',
        border: '1px solid rgba(184,255,60,0.1)',
        borderRadius: '20px',
        padding: '16px 20px',
        backdropFilter: 'blur(20px)',
        position: 'relative',
        overflow: 'hidden',
      }}>
        {/* Subtle grid background */}
        <div style={{
          position: 'absolute', inset: 0, borderRadius: '20px', pointerEvents: 'none',
          backgroundImage: 'linear-gradient(rgba(184,255,60,0.025) 1px, transparent 1px), linear-gradient(90deg, rgba(184,255,60,0.025) 1px, transparent 1px)',
          backgroundSize: '24px 24px',
        }} />
        
        {/* Section Label */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px', position: 'relative' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <div style={{ width: '3px', height: '14px', background: 'linear-gradient(to bottom, #39FF14, #22d3ee)', borderRadius: '999px' }} />
            <span style={{ fontSize: '0.7rem', fontWeight: 700, letterSpacing: '0.2em', textTransform: 'uppercase', color: 'rgba(230,237,243,0.5)' }}>
              Live Signals
            </span>
          </div>
          <span style={{ fontSize: '0.65rem', color: 'rgba(184,255,60,0.5)', fontFamily: 'monospace', letterSpacing: '0.1em' }}>
            {activePulses.length} ACTIVE
          </span>
        </div>

        {/* Scrollable avatar rail */}
        <div style={{
          display: 'flex',
          gap: '20px',
          overflowX: 'auto',
          paddingBottom: '4px',
          scrollbarWidth: 'none',
          msOverflowStyle: 'none',
          position: 'relative',
        }}>
          {/* Add Pulse — YOUR pulse button */}
          <div
            onClick={() => pulseFileRef.current?.click()}
            style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px', cursor: 'pointer', minWidth: '58px', flexShrink: 0 }}
          >
            <div style={{
              width: '58px', height: '58px', borderRadius: '50%', position: 'relative',
              background: 'linear-gradient(135deg, #39FF14, #22d3ee)',
              padding: '2px',
            }}>
              <div style={{
                width: '100%', height: '100%', borderRadius: '50%',
                background: '#0d1117',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                boxShadow: '0 0 20px rgba(57,255,20,0.3) inset',
              }}>
                <svg width="22" height="22" fill="none" stroke="url(#addGrad)" strokeWidth="2.5" viewBox="0 0 24 24">
                  <defs>
                    <linearGradient id="addGrad" x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0%" stopColor="#39FF14"/>
                      <stop offset="100%" stopColor="#22d3ee"/>
                    </linearGradient>
                  </defs>
                  <path d="M12 5v14m-7-7h14"/>
                </svg>
              </div>
            </div>
            <span style={{ fontSize: '0.65rem', fontWeight: 700, color: 'rgba(230,237,243,0.6)', letterSpacing: '0.05em', textAlign: 'center', maxWidth: '58px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              Your Pulse
            </span>
          </div>

          <input
            ref={pulseFileRef}
            type="file"
            className="media-input-hidden"
            accept="image/*,video/*"
            onChange={handlePulseUpload}
            style={{ display: 'none' }}
          />

          {/* Active Pulses — VIP avatar rings */}
          {activePulses.map((pulse, i) => {
            const colors = [
              ['#39FF14', '#22d3ee'],
              ['#ff3b5c', '#ff9f0a'],
              ['#bf5af2', '#22d3ee'],
              ['#22d3ee', '#39FF14'],
            ];
            const [c1, c2] = colors[i % colors.length];
            return (
              <div
                key={pulse.id}
                onClick={() => setStoriesOpen(true)}
                style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px', cursor: 'pointer', minWidth: '58px', flexShrink: 0 }}
              >
                {/* Rotating gradient ring */}
                <div style={{
                  width: '58px', height: '58px', borderRadius: '50%', position: 'relative',
                  background: `linear-gradient(135deg, ${c1}, ${c2})`,
                  padding: '2.5px',
                  boxShadow: `0 0 16px ${c1}55`,
                  animation: 'ringGlow 3s ease-in-out infinite alternate',
                }}>
                  <div style={{
                    width: '100%', height: '100%', borderRadius: '50%',
                    background: '#0d1117',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    overflow: 'hidden',
                    fontSize: '1rem', fontWeight: 800, color: c1,
                  }}>
                    {pulse.mediaUrl ? (
                      <img src={pulse.mediaUrl} alt="Pulse" style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '50%' }} />
                    ) : (
                      pulse.id.slice(0, 2).toUpperCase()
                    )}
                  </div>
                </div>
                <span style={{ fontSize: '0.65rem', fontWeight: 700, color: 'rgba(230,237,243,0.55)', letterSpacing: '0.05em', textAlign: 'center', maxWidth: '58px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {pulse.id.slice(0, 6)}
                </span>
              </div>
            );
          })}

          {/* Empty state ghost users for VIP feel */}
          {activePulses.length === 0 && [
            { label: 'GHOST-A', c1: '#ff3b5c', c2: '#ff9f0a' },
            { label: 'NODE-7', c1: '#bf5af2', c2: '#22d3ee' },
            { label: 'ANON-X', c1: '#22d3ee', c2: '#39FF14' },
          ].map(({ label, c1, c2 }) => (
            <div key={label} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px', cursor: 'pointer', minWidth: '58px', flexShrink: 0, opacity: 0.35 }}>
              <div style={{ width: '58px', height: '58px', borderRadius: '50%', background: `linear-gradient(135deg, ${c1}, ${c2})`, padding: '2.5px' }}>
                <div style={{ width: '100%', height: '100%', borderRadius: '50%', background: '#0d1117', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.75rem', fontWeight: 800, color: c1 }}>
                  {label.slice(0, 2)}
                </div>
              </div>
              <span style={{ fontSize: '0.65rem', fontWeight: 700, color: 'rgba(230,237,243,0.4)', letterSpacing: '0.05em' }}>{label}</span>
            </div>
          ))}
        </div>
      </section>

      {/* ── VIP Feed Tabs ── */}
      <div style={{
        display: 'flex',
        gap: '6px',
        background: 'rgba(13,17,23,0.8)',
        border: '1px solid rgba(255,255,255,0.06)',
        borderRadius: '14px',
        padding: '5px',
        backdropFilter: 'blur(12px)',
      }}>
        {FEED_TABS.map(({ filter, label }) => (
          <button
            key={filter}
            type="button"
            onClick={() => setFeedFilter(filter)}
            style={{
              flex: 1,
              padding: '9px 0',
              borderRadius: '10px',
              borderWidth: 0,
              borderTopWidth: feedFilter === filter ? '1px' : 0,
              borderTopStyle: 'solid',
              borderTopColor: feedFilter === filter ? 'rgba(57,255,20,0.3)' : 'transparent',
              cursor: 'pointer',
              fontFamily: 'inherit',
              fontSize: '0.78rem',
              fontWeight: 700,
              letterSpacing: '0.04em',
              transition: 'all 0.25s ease',
              ...(feedFilter === filter ? {
                background: 'linear-gradient(135deg, rgba(57,255,20,0.2) 0%, rgba(34,211,238,0.1) 100%)',
                color: '#39FF14',
                boxShadow: '0 0 12px rgba(57,255,20,0.2), 0 0 1px rgba(57,255,20,0.5) inset',
              } : {
                background: 'transparent',
                color: 'rgba(132,141,151,0.8)',
              }),
            }}
          >
            {label}
          </button>
        ))}
      </div>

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

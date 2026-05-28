"use client";

import { useState, useRef, useMemo, useEffect } from "react";
import Link from "next/link";
import { createPortal } from "react-dom";
import { MediaBlock } from "@/components/nexa/MediaBlock";
import { getPostKey } from "@/lib/post-key";
import { relativeTime, getAvatarInitials } from "@/lib/ids";
import { expiryLabel } from "@/lib/expiry";
import type { Post, Comment as NexaComment } from "@/lib/types";
import { useNexaStore } from "@/hooks/useNexaStore";
import { CommentsModal } from "./CommentsModal";

interface PostCardProps { post: Post; }

function assignAliases(comments: NexaComment[]): Record<string, string> {
  const map: Record<string, string> = {};
  let counter = 0;
  const process = (cmds: NexaComment[]) => {
    for (const c of cmds) {
      if (!map[c.ghostId]) {
        map[c.ghostId] = `Ghost-${String.fromCharCode(65 + (counter % 26))}${counter >= 26 ? Math.floor(counter / 26) : ""}`;
        counter++;
      }
      if (c.replies) process(c.replies);
    }
  };
  process(comments);
  return map;
}

// ── Instagram-style icon components ──────────────────────────────────────────

function HeartIcon({ filled }: { filled: boolean }) {
  return (
    <svg width="26" height="26" viewBox="0 0 24 24" fill={filled ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
    </svg>
  );
}

function CommentIcon() {
  return (
    <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
    </svg>
  );
}

function ShareIcon() {
  return (
    <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="22" y1="2" x2="11" y2="13" />
      <polygon points="22 2 15 22 11 13 2 9 22 2" />
    </svg>
  );
}

function RepostIcon({ filled }: { filled: boolean }) {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill={filled ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="17 1 21 5 17 9" />
      <path d="M3 11V9a4 4 0 0 1 4-4h14" />
      <polyline points="7 23 3 19 7 15" />
      <path d="M21 13v2a4 4 0 0 1-4 4H3" />
    </svg>
  );
}

function BookmarkIcon({ filled }: { filled: boolean }) {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill={filled ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
    </svg>
  );
}

// ── Main PostCard ─────────────────────────────────────────────────────────────
export function PostCard({ post }: PostCardProps) {
  const { data, handlePostAction, followGhost, unfollowGhost, isFollowing, searchHashtag } = useNexaStore();
  const [isExpanded, setIsExpanded] = useState(false);
  const [showGlitch, setShowGlitch] = useState(false);
  const [showHeartBurst, setShowHeartBurst] = useState(false);
  const [commentText, setCommentText] = useState("");
  const [portalNode, setPortalNode] = useState<HTMLElement | null>(null);
  const [isCommentsModalOpen, setIsCommentsModalOpen] = useState(false);

  useEffect(() => { setPortalNode(document.body); }, []);

  const key = getPostKey(post);
  const exp = expiryLabel(post);
  const canFollow = post.sender !== data.session?.ghostId && post.sender !== data.session?.alias?.toUpperCase().replace(/\s+/g, "-");

  const isLiked = data.likedPosts.includes(key);
  const isReposted = data.repostedPosts.includes(key);
  const isSaved = data.bookmarks.some(b => b.sender === post.sender && b.text === post.text);
  const lastTapRef = useRef<number>(0);

  const likeCount = post.likes ?? 0;
  const commentCount = (post.comments ?? []).length;

  const handleCardClick = (e: React.MouseEvent) => {
    if ((e.target as HTMLElement).closest("button, a, form, input")) return;
    const now = Date.now();
    if (now - lastTapRef.current < 300) {
      lastTapRef.current = 0;
      setShowGlitch(true);
      setShowHeartBurst(true);
      if (!isLiked) handlePostAction("like", key);
      setTimeout(() => setShowGlitch(false), 800);
      setTimeout(() => setShowHeartBurst(false), 900);
    } else {
      lastTapRef.current = now;
      setTimeout(() => { if (lastTapRef.current === now) setIsExpanded(true); }, 300);
    }
  };

  const handleLike = () => {
    if (!isLiked) { setShowHeartBurst(true); setTimeout(() => setShowHeartBurst(false), 900); }
    handlePostAction("like", key);
  };

  const aliasMap = useMemo(() => assignAliases(post.comments || []), [post.comments]);

  const renderComments = (comments: NexaComment[], depth = 0): React.ReactNode => (
    <div style={{ display: "flex", flexDirection: "column", gap: "8px", marginTop: depth === 0 ? "16px" : "8px" }}>
      {comments.map((comment, idx) => (
        <div key={comment.id || idx} style={{ background: "rgba(255,255,255,0.02)", padding: "8px 12px", borderRadius: "8px", marginLeft: depth > 0 ? `${depth * 16}px` : "0", borderLeft: depth > 0 ? "2px solid rgba(255,255,255,0.1)" : "none" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "4px" }}>
            <div className="avatar small-avatar" style={{ width: "20px", height: "20px", fontSize: "0.6rem", background: "var(--accent)", color: "#000" }}>
              {getAvatarInitials(aliasMap[comment.ghostId] || "G")}
            </div>
            <strong style={{ fontSize: "0.85rem", color: "var(--accent)" }}>{aliasMap[comment.ghostId] || "Ghost"}</strong>
            <span style={{ fontSize: "0.75rem", opacity: 0.5 }}>• {comment.createdAt ? relativeTime(comment.createdAt) : "Just now"}</span>
          </div>
          <div style={{ fontSize: "0.9rem", color: "var(--text)", paddingLeft: "28px" }}>{comment.text}</div>
          <div style={{ paddingLeft: "28px", marginTop: "4px" }}>
            <ReplyBox postKey={key} replyToId={comment.id} />
          </div>
          {comment.replies && comment.replies.length > 0 && renderComments(comment.replies, depth + 1)}
        </div>
      ))}
    </div>
  );

  return (
    <>
      <style>{`
        @keyframes nexa-glitch {
          0%,100% { transform: translate(0) }
          20% { transform: translate(-2px, 2px) }
          40% { transform: translate(-2px, -2px) }
          60% { transform: translate(2px, 2px) }
          80% { transform: translate(2px, -2px) }
        }
        @keyframes heart-burst {
          0% { transform: scale(0) rotate(-20deg); opacity: 1; }
          50% { transform: scale(1.4) rotate(5deg); opacity: 1; }
          80% { transform: scale(1.1); opacity: 0.8; }
          100% { transform: scale(0); opacity: 0; }
        }
        @keyframes like-pop {
          0% { transform: scale(1); }
          30% { transform: scale(1.35); }
          60% { transform: scale(0.9); }
          100% { transform: scale(1); }
        }
        .insta-action-btn {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 3px;
          background: none;
          border: none;
          cursor: pointer;
          color: #e6edf3;
          padding: 4px;
          transition: transform 0.15s ease, color 0.15s ease;
          font-family: inherit;
          -webkit-tap-highlight-color: transparent;
          position: relative;
        }
        .insta-action-btn:active { transform: scale(0.88); }
        .insta-action-btn .action-count {
          font-size: 0.72rem;
          font-weight: 600;
          letter-spacing: 0.02em;
          color: rgba(230,237,243,0.65);
          line-height: 1;
          min-width: 16px;
          text-align: center;
        }
        .insta-action-btn.liked { color: #ff3b5c; }
        .insta-action-btn.liked .action-count { color: #ff3b5c; }
        .insta-action-btn.liked svg { animation: like-pop 0.35s cubic-bezier(0.36,0.07,0.19,0.97); }
        .insta-action-btn.reposted { color: #22d3ee; }
        .insta-action-btn.reposted .action-count { color: #22d3ee; }
        .insta-action-btn.saved { color: #b8ff3c; }
        .insta-action-btn:hover { color: #fff; }
        .insta-actions-row {
          display: flex;
          align-items: center;
          padding: 10px 0 4px;
          border-top: 1px solid rgba(255,255,255,0.05);
          margin-top: 10px;
        }
        .insta-actions-left { display: flex; align-items: center; gap: 18px; }
        .insta-actions-right { margin-left: auto; display: flex; align-items: center; gap: 12px; }
        .heart-burst-overlay {
          position: absolute;
          inset: 0;
          z-index: 20;
          display: flex;
          align-items: center;
          justify-content: center;
          pointer-events: none;
        }
        .heart-burst-icon {
          font-size: 5rem;
          color: #ff3b5c;
          filter: drop-shadow(0 0 20px rgba(255,59,92,0.8));
          animation: heart-burst 0.9s cubic-bezier(0.36,0.07,0.19,0.97) forwards;
        }
      `}</style>

      <article
        className="signal-card relative overflow-hidden transition-all duration-300 hover:border-white/20"
        onClick={handleCardClick}
        style={{ cursor: "pointer" }}
      >
        {/* Glitch overlay on double-tap */}
        {showGlitch && (
          <div className="absolute inset-0 z-10 pointer-events-none rounded-2xl" style={{ background: "rgba(255,59,92,0.06)" }} />
        )}

        {/* Heart burst on double-tap */}
        {showHeartBurst && (
          <div className="heart-burst-overlay">
            <span className="heart-burst-icon">♥</span>
          </div>
        )}

        {/* ── Post Header ── */}
        <div className="signal-meta" style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
            <div className="avatar small-avatar" style={{ width: "34px", height: "34px", fontSize: "0.8rem" }}>
              {getAvatarInitials(post.sender)}
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: "1px" }}>
              <Link href={`/u/${encodeURIComponent(post.sender)}`} className="ghost-link" style={{ fontWeight: "bold", fontSize: "0.9rem" }}>
                {post.sender}
              </Link>
              <span style={{ fontSize: "0.72rem", color: "var(--muted)" }}>
                {relativeTime(post.timestamp)}{exp ? ` · ${exp}` : ""}
              </span>
            </div>
          </div>
          <div style={{ display: "flex", gap: "6px", alignItems: "center" }}>
            {canFollow && (
              <button type="button" className={`btn-outline compact-btn ${isFollowing(post.sender) ? "active" : ""}`}
                onClick={() => isFollowing(post.sender) ? unfollowGhost(post.sender) : followGhost(post.sender)}
                style={{ padding: "3px 10px", fontSize: "0.72rem", borderRadius: "999px" }}>
                {isFollowing(post.sender) ? "Following" : "Follow"}
              </button>
            )}
          </div>
        </div>

        {/* ── Post Content ── */}
        <p style={{ 
          margin: "10px 0 6px", 
          fontSize: "0.95rem", 
          lineHeight: "1.55",
          display: "-webkit-box",
          WebkitLineClamp: 5,
          WebkitBoxOrient: "vertical",
          overflow: "hidden",
          whiteSpace: "pre-wrap",
          textOverflow: "ellipsis"
        }}>{post.text}</p>
        {post.text.length > 200 && (
          <span className="text-xs text-accent cursor-pointer hover:underline opacity-80">Read more...</span>
        )}

        {(post.tags ?? []).length > 0 && (
          <div className="tag-row">
            {post.tags!.map(tag => (
              <button key={tag} type="button" className="tag-chip" onClick={() => searchHashtag(tag)}>{tag}</button>
            ))}
          </div>
        )}

        <MediaBlock post={post} />

        {(post.media || []).length > 0 && !(post.mediaUrls?.length) && (
          <div className="media-chip-row">
            {post.media.map(m => <span key={m} className="media-chip">{m}</span>)}
          </div>
        )}

        {/* ── Instagram-style Action Bar ── */}
        <div className="insta-actions-row" onClick={e => e.stopPropagation()}>
          <div className="insta-actions-left">

            {/* ❤️ Like */}
            <button
              type="button"
              className={`insta-action-btn${isLiked ? " liked" : ""}`}
              onClick={handleLike}
              aria-label={isLiked ? "Unlike" : "Like"}
            >
              <HeartIcon filled={isLiked} />
              <span className="action-count">{likeCount > 0 ? likeCount : ""}</span>
            </button>

            {/* 💬 Comment */}
            <button
              type="button"
              className="insta-action-btn"
              onClick={() => setIsCommentsModalOpen(true)}
              aria-label="Comments"
            >
              <CommentIcon />
              <span className="action-count">{commentCount > 0 ? commentCount : ""}</span>
            </button>

            {/* 🔁 Repost */}
            <button
              type="button"
              className={`insta-action-btn${isReposted ? " reposted" : ""}`}
              onClick={() => handlePostAction("repost", key)}
              aria-label="Repost"
            >
              <RepostIcon filled={isReposted} />
              <span className="action-count">{(post.reposts ?? 0) > 0 ? post.reposts : ""}</span>
            </button>

            {/* 📤 Share */}
            <button
              type="button"
              className="insta-action-btn"
              onClick={async () => {
                if (navigator.share) {
                  try {
                    await navigator.share({
                      title: `Nexa Drop by ${post.sender}`,
                      text: post.text,
                      url: window.location.origin + `/post/${post.id || key}`,
                    });
                  } catch (e) {
                    if ((e as Error).name !== 'AbortError') {
                      handlePostAction("share", key);
                    }
                  }
                } else {
                  handlePostAction("share", key);
                }
              }}
              aria-label="Share"
            >
              <ShareIcon />
            </button>
          </div>

          <div className="insta-actions-right">
            {/* 🔖 Save */}
            <button
              type="button"
              className={`insta-action-btn${isSaved ? " saved" : ""}`}
              onClick={() => handlePostAction("save", key)}
              aria-label={isSaved ? "Unsave" : "Save"}
            >
              <BookmarkIcon filled={isSaved} />
            </button>
          </div>
        </div>
      </article>

      {/* ── Expanded Thread Modal (desktop) ── */}
      {isExpanded && portalNode && createPortal(
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center overflow-hidden bg-black/95 backdrop-blur-3xl"
          style={{ minHeight: "100vh" }}
          onClick={e => { if (e.target === e.currentTarget) setIsExpanded(false); }}
        >
          <div className="relative flex w-full h-full max-w-6xl bg-[#090909] border border-white/10 shadow-2xl overflow-hidden rounded-none md:rounded-3xl">
            <button onClick={() => setIsExpanded(false)} className="absolute top-4 right-4 z-20 text-white/60 hover:text-white">✕</button>
            <div className="flex h-full flex-col md:flex-row">
              <div className="flex-1 overflow-y-auto p-6 md:p-8">
                <div className="signal-meta" style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <div style={{ display: "flex", gap: "12px", alignItems: "center" }}>
                    <div className="avatar small-avatar" style={{ width: "36px", height: "36px", fontSize: "0.85rem" }}>{getAvatarInitials(post.sender)}</div>
                    <div>
                      <strong className="text-white text-lg">{post.sender}</strong>
                      <div className="text-xs text-neutral-500">{relativeTime(post.timestamp)}</div>
                    </div>
                  </div>
                  <span className="text-xs text-neutral-500">{post.audience}</span>
                </div>
                <div className="mt-6 space-y-5">
                  <p className="text-lg text-white/90 leading-relaxed whitespace-pre-wrap">{post.text}</p>
                  <div className="rounded-3xl overflow-hidden border border-white/10 bg-black/60"><MediaBlock post={post} /></div>
                  {(post.tags ?? []).length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {post.tags!.map(tag => <button key={tag} type="button" className="tag-chip" onClick={() => searchHashtag(tag)}>{tag}</button>)}
                    </div>
                  )}
                  <div className="text-sm text-neutral-500">Likes {post.likes ?? 0} · Comments {(post.comments ?? []).length} · Reposts {post.reposts ?? 0}</div>
                </div>
              </div>
              <div className="w-full md:w-[420px] border-t border-white/10 md:border-t-0 md:border-l bg-[#050505] flex flex-col overflow-hidden">
                <div className="p-5 border-b border-white/10">
                  <h4 className="text-sm font-bold uppercase tracking-widest text-slate-300">Encrypted Thread</h4>
                  <p className="text-[11px] text-neutral-500 uppercase tracking-[0.2em]">{(post.comments ?? []).length} signals</p>
                </div>
                <div className="flex-1 overflow-y-auto p-5">
                  {post.comments && post.comments.length > 0
                    ? renderComments(post.comments)
                    : <div className="text-neutral-500 text-sm">No signals yet. Drop the first.</div>
                  }
                </div>
                <div className="border-t border-white/10 p-4 bg-[#060606]">
                  <form onSubmit={e => { e.preventDefault(); if (!commentText.trim()) return; handlePostAction("comment", key, JSON.stringify({ text: commentText.trim() })); setCommentText(""); }} className="flex gap-2">
                    <input type="text" placeholder="Transmit reply..." value={commentText} onChange={e => setCommentText(e.target.value)}
                      className="flex-1 rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white placeholder:text-neutral-500 focus:outline-none focus:border-red-500" />
                    <button type="submit" disabled={!commentText.trim()} className="rounded-xl bg-red-600 px-4 py-3 text-sm font-semibold text-white hover:bg-red-500 disabled:opacity-50">Drop</button>
                  </form>
                </div>
              </div>
            </div>
          </div>
        </div>,
        portalNode
      )}

      {/* ── Bottom Sheet Comments Modal ── */}
      <CommentsModal
        isOpen={isCommentsModalOpen}
        onClose={() => setIsCommentsModalOpen(false)}
        postId={post.id || key}
        opGhostId={post.ownerGhostId}
      />
    </>
  );
}

function ReplyBox({ postKey, replyToId }: { postKey: string; replyToId?: string }) {
  const { handlePostAction } = useNexaStore();
  const [show, setShow] = useState(false);
  const [text, setText] = useState("");

  if (!show) return (
    <button type="button" className="text-xs font-bold text-slate-400 hover:text-white transition-colors" onClick={() => setShow(true)}>Reply</button>
  );

  return (
    <form onSubmit={e => { e.preventDefault(); if (!text.trim()) return; handlePostAction("comment", postKey, JSON.stringify({ text: text.trim(), replyToId })); setText(""); setShow(false); }} className="flex gap-2 mt-2">
      <input type="text" placeholder="Reply securely..." value={text} onChange={e => setText(e.target.value)}
        className="flex-1 px-3 py-1.5 bg-black/50 border border-white/10 rounded-md text-sm text-white focus:outline-none focus:border-red-500" autoFocus />
      <button type="submit" className="text-xs bg-white/10 hover:bg-white/20 px-4 rounded-md text-white font-medium transition-colors">Send</button>
    </form>
  );
}

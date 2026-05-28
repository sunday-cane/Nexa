"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import { getClientOrNull } from "@/lib/supabase/client";
import { PostComment } from "@/lib/types";
import { useNexaStore } from "@/hooks/useNexaStore";
import DOMPurify from "dompurify";
import { cryptoRandomId } from "@/lib/ids";

interface CommentsSectionProps {
  postId: string;
  opGhostId?: string;
}

function timeAgo(dateStr: string) {
  const diff = Math.floor((Date.now() - new Date(dateStr).getTime()) / 1000);
  if (diff < 60) return `${diff}s`;
  if (diff < 3600) return `${Math.floor(diff / 60)}m`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h`;
  return `${Math.floor(diff / 86400)}d`;
}

function ghostColor(id: string) {
  const colors = [
    ["#39FF14", "#0d1117"],
    ["#ff3b5c", "#1a0008"],
    ["#22d3ee", "#001a1f"],
    ["#bf5af2", "#12001f"],
    ["#ff9f0a", "#1f0f00"],
    ["#30d158", "#001209"],
  ];
  const i = id.charCodeAt(0) % colors.length;
  return colors[i];
}

function GhostAvatar({ ghostId, size = 36 }: { ghostId: string; size?: number }) {
  const [fg, bg] = ghostColor(ghostId);
  const initials = ghostId.slice(0, 2).toUpperCase();
  return (
    <div style={{
      width: size, height: size, borderRadius: "50%",
      background: `radial-gradient(circle at 30% 30%, ${fg}33, ${bg})`,
      border: `1.5px solid ${fg}66`,
      display: "flex", alignItems: "center", justifyContent: "center",
      fontSize: size * 0.33, fontWeight: 800, color: fg,
      flexShrink: 0,
      boxShadow: `0 0 8px ${fg}33`,
    }}>
      {initials}
    </div>
  );
}

export function CommentsSection({ postId, opGhostId }: CommentsSectionProps) {
  const { data, showToast, isCloud } = useNexaStore();
  const [comments, setComments] = useState<PostComment[]>([]);
  const [loading, setLoading] = useState(true);
  const [input, setInput] = useState("");
  const [likedComments, setLikedComments] = useState<Set<string>>(new Set());
  const [replyingTo, setReplyingTo] = useState<string | null>(null);
  const [lastCommentTime, setLastCommentTime] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const eventBuffer = useRef<PostComment[]>([]);
  const bufferInterval = useRef<NodeJS.Timeout | null>(null);

  const fetchComments = useCallback(async () => {
    const supabase = getClientOrNull();
    if (!isCloud || !supabase) { setLoading(false); return; }
    try {
      const { data: fetched, error } = await supabase
        .from("post_comments")
        .select("*")
        .eq("post_id", postId)
        .order("created_at", { ascending: false })
        .limit(40);
      if (!error && fetched) setComments(fetched);
    } catch (e) {
      console.error("Failed to fetch comments:", e);
    } finally {
      setLoading(false);
    }
  }, [postId, isCloud]);

  useEffect(() => { fetchComments(); }, [fetchComments]);

  useEffect(() => {
    const supabase = getClientOrNull();
    if (!isCloud || !supabase) return;
    const channel = supabase
      .channel(`comments:${postId}`)
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "post_comments", filter: `post_id=eq.${postId}` },
        (payload) => {
          const c = payload.new as PostComment;
          if (c.author_id !== data.session?.userId) eventBuffer.current.push(c);
        }
      ).subscribe();
    bufferInterval.current = setInterval(() => {
      if (eventBuffer.current.length > 0) {
        setComments(prev => {
          const combined = [...eventBuffer.current, ...prev];
          const unique = combined.filter((c, i, self) => i === self.findIndex(t => t.id === c.id));
          unique.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
          return unique;
        });
        eventBuffer.current = [];
      }
    }, 1000);
    return () => {
      supabase.removeChannel(channel);
      if (bufferInterval.current) clearInterval(bufferInterval.current);
    };
  }, [postId, isCloud, data.session?.userId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;
    const now = Date.now();
    if (now - lastCommentTime < 5000) { showToast("Wait 5 seconds between signals.", "warn"); return; }
    const sanitized = DOMPurify.sanitize(input.trim());
    if (!sanitized) return;
    setSubmitting(true);

    const isOp = data.session?.ghostId === opGhostId;
    const ghostIdToUse = isOp ? (opGhostId ?? "OP") : `GHOST-${Math.floor(Math.random() * 9999).toString().padStart(4, "0")}`;

    const newComment: PostComment = {
      id: cryptoRandomId(),
      post_id: postId,
      author_id: data.session?.userId ?? "anon",
      author_ghost_id: ghostIdToUse,
      content: sanitized,
      is_op: isOp,
      created_at: new Date().toISOString(),
    };

    setComments(prev => [newComment, ...prev]);
    setInput("");
    setReplyingTo(null);
    setLastCommentTime(now);

    if (isCloud && data.session?.userId) {
      const supabase = getClientOrNull();
      if (supabase) {
        const { error } = await supabase.from("post_comments").insert({
          post_id: newComment.post_id,
          author_id: newComment.author_id,
          author_ghost_id: newComment.author_ghost_id,
          content: newComment.content,
          is_op: newComment.is_op,
        });
        if (error) {
          showToast("Signal failed to transmit.", "warn");
          setComments(prev => prev.filter(c => c.id !== newComment.id));
        }
      }
    }
    setSubmitting(false);
  };

  const toggleLike = (id: string) => {
    setLikedComments(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100%", background: "#0a0a0a" }}>

      {/* ── Comments count header ── */}
      <div style={{
        padding: "12px 16px 10px",
        borderBottom: "1px solid rgba(255,255,255,0.06)",
        display: "flex", alignItems: "center", justifyContent: "center",
        position: "relative",
      }}>
        <span style={{ fontSize: "0.8rem", fontWeight: 700, color: "rgba(230,237,243,0.9)", letterSpacing: "0.05em" }}>
          {comments.length > 0 ? `${comments.length} Comments` : "Comments"}
        </span>
        {/* Nexa anomalous badge */}
        <div style={{
          position: "absolute", right: "16px",
          fontSize: "0.6rem", color: "rgba(57,255,20,0.5)",
          fontFamily: "monospace", letterSpacing: "0.1em",
          textTransform: "uppercase",
        }}>
          🔒 Encrypted
        </div>
      </div>

      {/* ── Scrollable comment list ── */}
      <div
        ref={listRef}
        style={{ flex: 1, overflowY: "auto", padding: "8px 0", WebkitOverflowScrolling: "touch" as any }}
        className="custom-scrollbar"
      >
        {loading ? (
          /* Skeleton loaders */
          [1, 2, 3].map(i => (
            <div key={i} style={{ display: "flex", gap: "12px", padding: "12px 16px", alignItems: "flex-start" }}>
              <div style={{ width: 36, height: 36, borderRadius: "50%", background: "rgba(255,255,255,0.06)", flexShrink: 0 }} />
              <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: "6px" }}>
                <div style={{ height: 10, width: "30%", background: "rgba(255,255,255,0.06)", borderRadius: 6 }} />
                <div style={{ height: 12, width: "80%", background: "rgba(255,255,255,0.04)", borderRadius: 6 }} />
              </div>
            </div>
          ))
        ) : comments.length === 0 ? (
          <div style={{
            display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
            height: "160px", gap: "12px",
          }}>
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.15)" strokeWidth="1.5">
              <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
            </svg>
            <span style={{ fontSize: "0.82rem", color: "rgba(255,255,255,0.25)", fontWeight: 500 }}>
              No comments yet
            </span>
            <span style={{ fontSize: "0.72rem", color: "rgba(255,255,255,0.15)" }}>
              Be the first to signal
            </span>
          </div>
        ) : (
          comments.map((comment) => {
            const isLiked = likedComments.has(comment.id);
            const [accentColor] = ghostColor(comment.author_ghost_id);
            return (
              <div
                key={comment.id}
                style={{
                  display: "flex", gap: "12px", padding: "12px 16px",
                  alignItems: "flex-start",
                  transition: "background 0.15s ease",
                }}
                onMouseEnter={e => (e.currentTarget.style.background = "rgba(255,255,255,0.02)")}
                onMouseLeave={e => (e.currentTarget.style.background = "transparent")}
              >
                {/* Avatar */}
                <GhostAvatar ghostId={comment.author_ghost_id} size={36} />

                {/* Content */}
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "6px", marginBottom: "3px", flexWrap: "wrap" }}>
                    <span style={{ fontSize: "0.82rem", fontWeight: 700, color: accentColor }}>
                      {comment.author_ghost_id}
                    </span>
                    {comment.is_op && (
                      <span style={{
                        fontSize: "0.6rem", fontWeight: 800, textTransform: "uppercase",
                        background: "rgba(57,255,20,0.15)", color: "#39FF14",
                        border: "1px solid rgba(57,255,20,0.3)",
                        padding: "1px 5px", borderRadius: "4px", letterSpacing: "0.08em",
                      }}>
                        OP
                      </span>
                    )}
                    <span style={{ fontSize: "0.72rem", color: "rgba(255,255,255,0.25)" }}>
                      {timeAgo(comment.created_at)}
                    </span>
                  </div>

                  {/* Comment text */}
                  <p
                    style={{
                      margin: "0 0 8px", fontSize: "0.88rem",
                      color: "rgba(230,237,243,0.85)", lineHeight: "1.5",
                      wordBreak: "break-word",
                    }}
                    dangerouslySetInnerHTML={{ __html: comment.content }}
                  />

                  {/* Reply button */}
                  <button
                    onClick={() => {
                      setReplyingTo(comment.author_ghost_id);
                      setInput(`@${comment.author_ghost_id} `);
                      inputRef.current?.focus();
                    }}
                    style={{
                      background: "none", border: "none", cursor: "pointer", padding: 0,
                      fontSize: "0.72rem", fontWeight: 700, color: "rgba(255,255,255,0.3)",
                      letterSpacing: "0.04em", textTransform: "uppercase",
                      transition: "color 0.15s",
                      fontFamily: "inherit",
                    }}
                    onMouseEnter={e => (e.currentTarget.style.color = "rgba(255,255,255,0.7)")}
                    onMouseLeave={e => (e.currentTarget.style.color = "rgba(255,255,255,0.3)")}
                  >
                    Reply
                  </button>
                </div>

                {/* Heart like button */}
                <button
                  onClick={() => toggleLike(comment.id)}
                  style={{
                    background: "none", border: "none", cursor: "pointer",
                    display: "flex", flexDirection: "column", alignItems: "center", gap: "2px",
                    padding: "4px",
                    WebkitTapHighlightColor: "transparent",
                    transition: "transform 0.15s ease",
                    flexShrink: 0,
                  }}
                  onMouseDown={e => (e.currentTarget.style.transform = "scale(0.85)")}
                  onMouseUp={e => (e.currentTarget.style.transform = "scale(1)")}
                >
                  <svg
                    width="16" height="16" viewBox="0 0 24 24"
                    fill={isLiked ? "#ff3b5c" : "none"}
                    stroke={isLiked ? "#ff3b5c" : "rgba(255,255,255,0.3)"}
                    strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
                    style={{ transition: "all 0.2s ease", filter: isLiked ? "drop-shadow(0 0 4px rgba(255,59,92,0.6))" : "none" }}
                  >
                    <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
                  </svg>
                </button>
              </div>
            );
          })
        )}
      </div>

      {/* ── Instagram-style input bar ── */}
      <div style={{
        borderTop: "1px solid rgba(255,255,255,0.07)",
        background: "#0d0d0d",
        padding: "10px 16px",
        paddingBottom: "max(10px, env(safe-area-inset-bottom))",
      }}>
        {/* Reply indicator */}
        {replyingTo && (
          <div style={{
            display: "flex", alignItems: "center", justifyContent: "space-between",
            marginBottom: "8px", padding: "6px 10px",
            background: "rgba(57,255,20,0.06)", borderRadius: "8px",
            border: "1px solid rgba(57,255,20,0.15)",
          }}>
            <span style={{ fontSize: "0.72rem", color: "rgba(57,255,20,0.7)", fontWeight: 600 }}>
              Replying to @{replyingTo}
            </span>
            <button
              onClick={() => { setReplyingTo(null); setInput(""); }}
              style={{ background: "none", border: "none", cursor: "pointer", color: "rgba(255,255,255,0.4)", padding: "0 4px", fontFamily: "inherit" }}
            >
              ✕
            </button>
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          {/* User avatar */}
          <GhostAvatar ghostId={data.session?.ghostId ?? "NX"} size={32} />

          {/* Input field */}
          <div style={{
            flex: 1, display: "flex", alignItems: "center",
            background: "rgba(255,255,255,0.05)",
            border: "1px solid rgba(255,255,255,0.1)",
            borderRadius: "24px",
            padding: "0 14px",
            transition: "border-color 0.2s ease",
          }}
            onFocusCapture={e => (e.currentTarget.style.borderColor = "rgba(57,255,20,0.4)")}
            onBlurCapture={e => (e.currentTarget.style.borderColor = "rgba(255,255,255,0.1)")}
          >
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={e => setInput(e.target.value)}
              placeholder="Add a comment…"
              maxLength={500}
              autoComplete="off"
              style={{
                flex: 1, background: "none", border: "none", outline: "none",
                color: "#e6edf3", fontSize: "0.88rem", padding: "10px 0",
                fontFamily: "inherit",
              }}
            />
            {/* Emoji placeholder */}
            <button
              type="button"
              onClick={() => showToast("Emoji picker coming soon.", "info")}
              style={{ background: "none", border: "none", cursor: "pointer", fontSize: "1.1rem", padding: "4px", lineHeight: 1 }}
            >
              😊
            </button>
          </div>

          {/* Post button */}
          <button
            type="submit"
            disabled={!input.trim() || submitting}
            style={{
              background: "none", border: "none", cursor: "pointer",
              fontSize: "0.82rem", fontWeight: 700,
              color: input.trim() ? "#39FF14" : "rgba(57,255,20,0.25)",
              transition: "color 0.2s, filter 0.2s",
              filter: input.trim() ? "drop-shadow(0 0 6px rgba(57,255,20,0.4))" : "none",
              fontFamily: "inherit",
              padding: "4px 2px",
              flexShrink: 0,
            }}
          >
            {submitting ? "..." : "Post"}
          </button>
        </form>
      </div>
    </div>
  );
}

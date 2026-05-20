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

interface PostCardProps {
  post: Post;
}

function assignAliases(comments: NexaComment[]): Record<string, string> {
  const map: Record<string, string> = {};
  let counter = 0;
  
  const process = (cmds: NexaComment[]) => {
    for (const c of cmds) {
      if (!map[c.ghostId]) {
        map[c.ghostId] = `Ghost-${String.fromCharCode(65 + (counter % 26))}${counter >= 26 ? Math.floor(counter/26) : ''}`;
        counter++;
      }
      if (c.replies) process(c.replies);
    }
  };
  process(comments);
  return map;
}

export function PostCard({ post }: PostCardProps) {
  const { data, handlePostAction, followGhost, unfollowGhost, isFollowing, searchHashtag } =
    useNexaStore();
  const [isExpanded, setIsExpanded] = useState(false);
  const [showGlitch, setShowGlitch] = useState(false);
  const [commentText, setCommentText] = useState("");
  const [portalNode, setPortalNode] = useState<HTMLElement | null>(null);
  const [isCommentsModalOpen, setIsCommentsModalOpen] = useState(false);

  useEffect(() => {
    setPortalNode(document.body);
  }, []);
  
  const key = getPostKey(post);
  const exp = expiryLabel(post);
  const canFollow =
    post.sender !== data.session?.ghostId &&
    post.sender !== data.session?.alias?.toUpperCase().replace(/\s+/g, "-");

  const isLiked = data.likedPosts.includes(key);
  const lastTapRef = useRef<number>(0);

  const handleCardClick = (e: React.MouseEvent) => {
    if ((e.target as HTMLElement).closest('button, a, form, input')) return;

    const now = Date.now();
    const DOUBLE_TAP_DELAY = 300;
    
    if (now - lastTapRef.current < DOUBLE_TAP_DELAY) {
      lastTapRef.current = 0;
      setShowGlitch(true);
      if (!isLiked) {
        handlePostAction("like", key);
      }
      setTimeout(() => setShowGlitch(false), 800);
    } else {
      lastTapRef.current = now;
      setTimeout(() => {
        if (lastTapRef.current === now) {
          setIsExpanded(true);
        }
      }, DOUBLE_TAP_DELAY);
    }
  };

  const aliasMap = useMemo(() => assignAliases(post.comments || []), [post.comments]);

  const renderComments = (comments: NexaComment[], depth = 0) => {
    return (
      <div className="comments-section" style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: depth === 0 ? '16px' : '8px' }}>
        {comments.map((comment, idx) => (
          <div key={comment.id || idx} className="signal-comment" style={{ 
            background: 'rgba(255,255,255,0.02)', 
            padding: '8px 12px', 
            borderRadius: '8px',
            marginLeft: depth > 0 ? `${depth * 16}px` : '0',
            borderLeft: depth > 0 ? '2px solid rgba(255,255,255,0.1)' : 'none'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
              <div className="avatar small-avatar" style={{ width: '20px', height: '20px', fontSize: '0.6rem', background: 'var(--accent)', color: '#000' }}>
                {getAvatarInitials(aliasMap[comment.ghostId] || 'G')}
              </div>
              <strong style={{ fontSize: '0.85rem', color: 'var(--accent)' }}>{aliasMap[comment.ghostId] || 'Ghost'}</strong>
              <span style={{ fontSize: '0.75rem', opacity: 0.5 }}>• {comment.createdAt ? relativeTime(comment.createdAt) : 'Just now'}</span>
            </div>
            <div style={{ fontSize: '0.9rem', color: 'var(--text)', paddingLeft: '28px' }}>{comment.text}</div>
            
            <div style={{ paddingLeft: '28px', marginTop: '4px' }}>
              <ReplyBox postKey={key} replyToId={comment.id} />
            </div>

            {comment.replies && comment.replies.length > 0 && renderComments(comment.replies, depth + 1)}
          </div>
        ))}
      </div>
    );
  };

  return (
    <>
    <style>{`
      @keyframes nexa-glitch {
        0% { transform: translate(0) }
        20% { transform: translate(-2px, 2px) }
        40% { transform: translate(-2px, -2px) }
        60% { transform: translate(2px, 2px) }
        80% { transform: translate(2px, -2px) }
        100% { transform: translate(0) }
      }
    `}</style>
    <article 
      className="signal-card relative overflow-hidden transition-all duration-300 hover:border-white/20" 
      onClick={handleCardClick}
      style={{ cursor: 'pointer' }}
    >
      {showGlitch && (
        <div className="absolute inset-0 z-10 flex items-center justify-center bg-black/40 backdrop-blur-sm pointer-events-none rounded-2xl">
           <div className="text-red-500 text-6xl" style={{ animation: 'nexa-glitch 0.3s cubic-bezier(.25, .46, .45, .94) both infinite' }}>
              ♥
           </div>
        </div>
      )}
      
      <div className="signal-meta" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
          <div className="avatar small-avatar" style={{ width: '32px', height: '32px', fontSize: '0.8rem' }}>
            {getAvatarInitials(post.sender)}
          </div>
          <Link href={`/u/${encodeURIComponent(post.sender)}`} className="ghost-link" style={{ fontWeight: 'bold' }}>
            {post.sender}
          </Link>
          {canFollow && (
            <button
              type="button"
              className={`btn-outline compact-btn ${isFollowing(post.sender) ? "active" : ""}`}
              onClick={() =>
                isFollowing(post.sender) ? unfollowGhost(post.sender) : followGhost(post.sender)
              }
              style={{ padding: '2px 8px', fontSize: '0.75rem', borderRadius: '4px' }}
            >
              {isFollowing(post.sender) ? "Following" : "Follow"}
            </button>
          )}
          {canFollow && (
            <button
              type="button"
              className="btn-secondary compact-btn"
              onClick={() => {
                handlePostAction("message", key);
              }}
              style={{ padding: '2px 8px', fontSize: '0.75rem', borderRadius: '4px' }}
            >
              Message
            </button>
          )}
        </div>
        <span>
          {relativeTime(post.timestamp)}
          {exp ? ` · ${exp}` : ""}
        </span>
      </div>
      <h3>
        Signal · {post.audience}{" "}
        {post.id && (
          <Link href={`/post/${post.id}`} className="ghost-link small">
            permalink
          </Link>
        )}
      </h3>
      <p>{post.text}</p>
      {(post.tags ?? []).length > 0 && (
        <div className="tag-row">
          {post.tags!.map((tag) => (
            <button
              key={tag}
              type="button"
              className="tag-chip"
              onClick={() => searchHashtag(tag)}
            >
              {tag}
            </button>
          ))}
        </div>
      )}
      <MediaBlock post={post} />
      <div className="media-chip-row">
        {(post.media || []).length > 0 && !(post.mediaUrls?.length) &&
          post.media.map((m) => (
            <span key={m} className="media-chip">
              {m}
            </span>
          ))}
      </div>
      <div className="engagement-row muted">
        Likes {post.likes ?? 0} · Comments {(post.comments ?? []).length} · Reposts{" "}
        {post.reposts ?? 0}
      </div>
      <div className="post-actions" onClick={(e) => e.stopPropagation()}>
        {(["like", "comment", "repost", "save", "share", "report"] as const).map((action) => {
          let isActive = false;
          if (action === "like") isActive = data.likedPosts.includes(key);
          if (action === "repost") isActive = data.repostedPosts.includes(key);
          if (action === "save") isActive = data.bookmarks.some(b => b.sender === post.sender && b.text === post.text);
          
          return (
            <button
              key={action}
              type="button"
              className={`post-action-btn ${isActive ? "active" : ""}`}
              onClick={() => {
                if (action === "comment") {
                  setIsCommentsModalOpen(true);
                } else {
                  handlePostAction(action, key);
                }
              }}
              style={isActive ? { color: "var(--accent)" } : undefined}
            >
              {action.charAt(0).toUpperCase() + action.slice(1)}
            </button>
          );
        })}
      </div>
    </article>
    {isExpanded && portalNode && createPortal(
      <div 
        className="fixed inset-0 z-[100] flex justify-center items-start overflow-y-auto"
        style={{ background: 'rgba(0,0,0,0.85)', backdropFilter: 'blur(32px)' }}
        onClick={(e) => {
          if (e.target === e.currentTarget) setIsExpanded(false);
        }}
      >
        <div className="w-full max-w-2xl bg-[#0a0a0a] border border-white/10 rounded-2xl p-6 m-4 md:m-8 relative shadow-2xl">
          <button 
            onClick={() => setIsExpanded(false)}
            className="absolute top-4 right-4 text-white/50 hover:text-white"
          >
            ✕
          </button>
          <div className="mb-4">
             <div className="signal-meta" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                  <div className="avatar small-avatar" style={{ width: '32px', height: '32px', fontSize: '0.8rem' }}>
                    {getAvatarInitials(post.sender)}
                  </div>
                  <strong className="text-white text-lg">{post.sender}</strong>
                </div>
                <span className="text-sm opacity-50">{relativeTime(post.timestamp)}</span>
             </div>
             <p className="mt-4 text-lg text-white/90">{post.text}</p>
             <div className="mt-4"><MediaBlock post={post} /></div>
          </div>
          
          <div className="border-t border-white/10 pt-4 mt-6">
            <h4 className="text-sm font-bold text-slate-300 mb-4 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse"></span>
              Encrypted Thread Active
            </h4>
            
            <form 
              onSubmit={(e) => {
                e.preventDefault();
                if (!commentText.trim()) return;
                handlePostAction("comment", key, JSON.stringify({ text: commentText.trim() }));
                setCommentText("");
              }}
              style={{ display: 'flex', gap: '8px', marginBottom: '16px' }}
            >
              <input 
                type="text" 
                placeholder="Join the thread anonymously..." 
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                style={{ flex: 1, padding: '10px 14px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: 'white' }}
              />
              <button type="submit" className="btn bg-red-600 hover:bg-red-700 text-white border-none">Drop</button>
            </form>

            {post.comments && post.comments.length > 0 ? renderComments(post.comments) : <div className="text-white/40 text-sm">No signals in this thread yet.</div>}
          </div>
        </div>
      </div>,
      portalNode
    )}
    <CommentsModal 
      isOpen={isCommentsModalOpen} 
      onClose={() => setIsCommentsModalOpen(false)} 
      postId={post.id || key} 
      opGhostId={post.ownerGhostId} 
    />
    </>
  );
}

function ReplyBox({ postKey, replyToId }: { postKey: string, replyToId?: string }) {
  const { handlePostAction } = useNexaStore();
  const [show, setShow] = useState(false);
  const [text, setText] = useState("");

  if (!show) {
    return <button type="button" className="text-xs font-bold text-slate-400 hover:text-white transition-colors" onClick={() => setShow(true)}>Reply</button>
  }

  return (
    <form 
      onSubmit={(e) => {
        e.preventDefault();
        if (!text.trim()) return;
        handlePostAction("comment", postKey, JSON.stringify({ text: text.trim(), replyToId }));
        setText("");
        setShow(false);
      }}
      className="flex gap-2 mt-2"
    >
      <input 
        type="text" 
        placeholder="Reply securely..." 
        value={text}
        onChange={(e) => setText(e.target.value)}
        className="flex-1 px-3 py-1.5 bg-black/50 border border-white/10 rounded-md text-sm text-white focus:outline-none focus:border-red-500"
        autoFocus
      />
      <button type="submit" className="text-xs bg-white/10 hover:bg-white/20 px-4 rounded-md text-white font-medium transition-colors">Send</button>
    </form>
  );
}

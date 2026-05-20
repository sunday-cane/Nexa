"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import { useVirtualizer } from "@tanstack/react-virtual";
import { getClientOrNull } from "@/lib/supabase/client";
import { PostComment } from "@/lib/types";
import { useNexaStore } from "@/hooks/useNexaStore";
import DOMPurify from "dompurify";
import { Send, Flag } from "lucide-react";
import { cryptoRandomId, generateGhostId } from "@/lib/ids";

interface CommentsSectionProps {
  postId: string;
  opGhostId?: string;
}

export function CommentsSection({ postId, opGhostId }: CommentsSectionProps) {
  const { data, showToast, isCloud } = useNexaStore();
  const [comments, setComments] = useState<PostComment[]>([]);
  const [loading, setLoading] = useState(true);
  const [input, setInput] = useState("");
  const [lastCommentTime, setLastCommentTime] = useState(0);
  const [hasMore, setHasMore] = useState(true);
  const [page, setPage] = useState(0);

  // Event buffer for realtime updates (Scalability)
  const eventBuffer = useRef<PostComment[]>([]);
  const bufferInterval = useRef<NodeJS.Timeout | null>(null);

  const listRef = useRef<HTMLDivElement>(null);

  // High-Performance Virtualization Setup
  const virtualizer = useVirtualizer({
    count: comments.length,
    getScrollElement: () => listRef.current,
    estimateSize: () => 80, // Estimated pixel height per comment
    overscan: 5,
  });

  const fetchComments = useCallback(async (pageIndex = 0) => {
    const supabase = getClientOrNull();
    if (!isCloud || !supabase) {
      setLoading(false);
      return;
    }
    
    try {
      const { data: fetched, error } = await supabase
        .from("post_comments")
        .select("*")
        .eq("post_id", postId)
        .order("created_at", { ascending: false })
        .range(pageIndex * 20, (pageIndex + 1) * 20 - 1);

      if (error) throw error;
      
      if (fetched) {
        if (pageIndex === 0) {
          setComments(fetched);
        } else {
          setComments(prev => [...prev, ...fetched]);
        }
        setHasMore(fetched.length === 20);
      }
    } catch (e) {
      console.error("Failed to fetch comments:", e);
    } finally {
      setLoading(false);
    }
  }, [postId, isCloud]);

  useEffect(() => {
    fetchComments(0);
  }, [fetchComments]);

  // Realtime subscription with Event Buffer to prevent UI freezing
  useEffect(() => {
    const supabase = getClientOrNull();
    if (!isCloud || !supabase) return;
    
    const channel = supabase
      .channel(`comments:${postId}`)
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "post_comments", filter: `post_id=eq.${postId}` },
        (payload) => {
          const newComment = payload.new as PostComment;
          // Avoid duplicating our own optimistic updates
          if (newComment.author_id !== data.session?.userId) {
            eventBuffer.current.push(newComment);
          }
        }
      )
      .subscribe();

    bufferInterval.current = setInterval(() => {
      if (eventBuffer.current.length > 0) {
        setComments(prev => {
          const combined = [...eventBuffer.current, ...prev];
          // Deduplicate by ID
          const unique = combined.filter((c, index, self) => 
            index === self.findIndex((t) => t.id === c.id)
          );
          // Sort descending
          unique.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
          return unique;
        });
        eventBuffer.current = [];
      }
    }, 1000); // Flush buffer every second

    return () => {
      supabase.removeChannel(channel);
      if (bufferInterval.current) clearInterval(bufferInterval.current);
    };
  }, [postId, isCloud, data.session?.userId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || !data.session?.userId) return;

    // Rate Limiting Logic (5 seconds)
    const now = Date.now();
    if (now - lastCommentTime < 5000) {
      showToast("Rate limit active. Please wait 5 seconds.", "warn");
      return;
    }

    // Client-side Sanitization to prevent XSS
    const sanitizedInput = DOMPurify.sanitize(input.trim());
    if (!sanitizedInput) return;

    // Ephemeral Identity Logic
    const isOp = data.session.ghostId === opGhostId;
    // Generate a fresh anonymous handle if not the OP
    const ghostIdToUse = isOp ? opGhostId : `Anonymous_${Math.floor(Math.random() * 10000)}`;

    const newComment: PostComment = {
      id: cryptoRandomId(),
      post_id: postId,
      author_id: data.session.userId,
      author_ghost_id: ghostIdToUse || "Anonymous",
      content: sanitizedInput,
      is_op: isOp,
      created_at: new Date().toISOString(),
    };

    // Optimistic Update for "instant" feel
    setComments(prev => [newComment, ...prev]);
    setInput("");
    setLastCommentTime(now);

    if (isCloud) {
      const supabase = getClientOrNull();
      if (supabase) {
        const { error } = await supabase.from("post_comments").insert({
          post_id: newComment.post_id,
          author_id: newComment.author_id,
          author_ghost_id: newComment.author_ghost_id,
          content: newComment.content,
          is_op: newComment.is_op
        });
        
        if (error) {
          showToast("Signal failed to transmit.", "warn");
          // Revert optimistic update on failure
          setComments(prev => prev.filter(c => c.id !== newComment.id));
        }
      }
    }
  };

  const handleFlag = async (commentId: string) => {
    if (!data.session?.userId) return;
    
    // Optimistic toast feedback
    showToast("Report submitted to moderation.", "info");
    
    if (isCloud) {
      const supabase = getClientOrNull();
      if (supabase) {
        await supabase.from("content_flags").insert({
          reporter_id: data.session.userId,
          target_type: "comment",
          target_id: commentId,
          reason: "User flagged anomalous content"
        });
      }
    }
  };

  return (
    <div className="flex flex-col h-full bg-black text-white w-full border border-neutral-800 rounded-lg overflow-hidden font-mono">
      {/* Header */}
      <div className="p-4 border-b border-neutral-800 flex items-center justify-between bg-black">
        <h3 className="font-bold uppercase tracking-widest text-sm text-neutral-400">Comments</h3>
        <span className="text-xs font-mono text-neutral-500">{comments.length} SECURED</span>
      </div>

      {/* Virtualized List Container */}
      <div 
        ref={listRef} 
        className="flex-1 overflow-y-auto custom-scrollbar p-0 bg-black"
        style={{ height: '400px' }}
      >
        {loading && comments.length === 0 ? (
          <div className="flex justify-center items-center h-full text-neutral-500 text-xs tracking-widest animate-pulse">
            [ DECRYPTING... ]
          </div>
        ) : comments.length === 0 ? (
          <div className="flex justify-center items-center h-full text-neutral-600 text-xs tracking-widest">
            [ NO SIGNALS DETECTED ]
          </div>
        ) : (
          <div
            style={{
              height: `${virtualizer.getTotalSize()}px`,
              width: '100%',
              position: 'relative',
            }}
          >
            {virtualizer.getVirtualItems().map((virtualItem) => {
              const comment = comments[virtualItem.index];
              return (
                <div
                  key={comment.id}
                  className="absolute top-0 left-0 w-full px-4 py-2 border-b border-neutral-900/50"
                  style={{
                    height: `${virtualItem.size}px`,
                    transform: `translateY(${virtualItem.start}px)`,
                  }}
                >
                  <div className="group flex flex-col h-full justify-center">
                    <div className="flex items-center justify-between mb-1.5">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-xs text-neutral-300">
                          {comment.author_ghost_id}
                        </span>
                        {comment.is_op && (
                          <span className="bg-white text-black text-[9px] px-1.5 py-0.5 rounded-sm uppercase font-bold tracking-widest">
                            OP
                          </span>
                        )}
                        <span className="text-[10px] text-neutral-600">
                          {new Date(comment.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                      <button 
                        onClick={() => handleFlag(comment.id)}
                        className="opacity-0 group-hover:opacity-100 transition-opacity text-neutral-600 hover:text-white"
                        title="Flag Content"
                      >
                        <Flag size={14} />
                      </button>
                    </div>
                    {/* Sanitized HTML injection */}
                    <p 
                      className="text-sm text-neutral-400 leading-relaxed break-words" 
                      dangerouslySetInnerHTML={{ __html: comment.content }} 
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
        
        {hasMore && comments.length > 0 && (
          <div className="p-4 flex justify-center border-t border-neutral-900/50">
            <button 
              onClick={() => {
                const next = page + 1;
                setPage(next);
                fetchComments(next);
              }}
              className="px-4 py-2 font-mono text-xs text-neutral-500 hover:text-white transition-colors uppercase tracking-widest border border-neutral-800 rounded-md hover:border-neutral-600"
            >
              Load More
            </button>
          </div>
        )}
      </div>

      {/* Composer */}
      <div className="p-4 border-t border-neutral-800 bg-black">
        <form onSubmit={handleSubmit} className="relative flex items-center">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Transmit signal..."
            className="w-full bg-neutral-900/50 border border-neutral-800 rounded-md py-3 pl-4 pr-12 text-sm text-white placeholder-neutral-600 focus:outline-none focus:border-neutral-600 focus:bg-neutral-900 font-mono transition-all"
            maxLength={500}
            autoComplete="off"
          />
          <button
            type="submit"
            disabled={!input.trim()}
            className="absolute right-2 p-2 text-neutral-500 hover:text-white disabled:opacity-30 transition-colors"
          >
            <Send size={18} />
          </button>
        </form>
      </div>
    </div>
  );
}

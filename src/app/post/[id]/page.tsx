"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { PostCard } from "@/components/nexa/PostCard";
import { ToastContainer } from "@/components/nexa/ToastContainer";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { supabaseFetchPost } from "@/lib/supabase/api";
import type { Post } from "@/lib/types";
import { loadData } from "@/lib/storage";

export default function PostPage() {
  const params = useParams();
  const id = params.id as string;
  const [post, setPost] = useState<Post | null>(null);

  useEffect(() => {
    async function load() {
      if (isSupabaseConfigured()) {
        const remote = await supabaseFetchPost(id);
        if (remote) {
          setPost(remote);
          return;
        }
      }
      const local = loadData();
      const found =
        local.posts.find((p) => p.id === id) ??
        local.posts.find((p) => String(p.timestamp) === id);
      setPost(found ?? null);
    }
    void load();
  }, [id]);

  return (
    <div className="view">
      <ToastContainer />
      <div className="panel glass" style={{ maxWidth: 640, margin: "0 auto" }}>
        <Link href="/feed" className="ghost-link">
          ← Signal grid
        </Link>
        {post ? (
          <div style={{ marginTop: 16 }}>
            <PostCard post={post} />
          </div>
        ) : (
          <p className="muted" style={{ marginTop: 16 }}>
            Signal not found or expired.
          </p>
        )}
      </div>
    </div>
  );
}

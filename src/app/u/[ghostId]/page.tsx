"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { PostCard } from "@/components/nexa/PostCard";
import { ToastContainer } from "@/components/nexa/ToastContainer";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { supabaseFetchPostsByGhost, supabaseFetchProfileByGhost } from "@/lib/supabase/api";
import type { Post } from "@/lib/types";
import { loadData } from "@/lib/storage";

export default function PublicProfilePage() {
  const params = useParams();
  const ghostId = decodeURIComponent(params.ghostId as string);
  const [posts, setPosts] = useState<Post[]>([]);
  const [bio, setBio] = useState("");

  useEffect(() => {
    async function load() {
      if (isSupabaseConfigured()) {
        const profile = await supabaseFetchProfileByGhost(ghostId);
        if (profile?.bio) setBio(profile.bio);
        setPosts(await supabaseFetchPostsByGhost(ghostId));
        return;
      }
      const local = loadData();
      setPosts(
        local.posts.filter(
          (p) => p.sender === ghostId || p.ownerGhostId === ghostId
        )
      );
      setBio(local.profileBio);
    }
    void load();
  }, [ghostId]);

  return (
    <div className="view">
      <ToastContainer />
      <div className="panel glass" style={{ maxWidth: 720, margin: "0 auto" }}>
        <Link href="/feed" className="ghost-link">
          ← Back to grid
        </Link>
        <div className="profile-hero" style={{ marginTop: 16 }}>
          <div className="avatar">{ghostId.slice(0, 2)}</div>
          <div>
            <h1>{ghostId}</h1>
            <p className="muted">{bio || "Anonymous creator on NEXA."}</p>
            <p className="muted small">{posts.length} public signals</p>
          </div>
        </div>
        <div className="stream-grid" style={{ marginTop: 20 }}>
          {posts.length === 0 ? (
            <p className="muted">No public signals yet.</p>
          ) : (
            posts.map((p) => <PostCard key={p.id ?? p.timestamp} post={p} />)
          )}
        </div>
      </div>
    </div>
  );
}

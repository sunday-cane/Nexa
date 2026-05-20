"use client";

import { useState, useRef } from "react";
import { getAvatarInitials } from "@/lib/ids";
import { useNexaStore } from "@/hooks/useNexaStore";
import { PostCard } from "@/components/nexa/PostCard";
import { uploadFilesForPost } from "@/lib/media-upload";

export function ProfileSection() {
  const { data, updateProfileBio, updateProfileAvatar, isCloud, showToast } = useNexaStore();
  const session = data.session;
  const ghostId = session?.ghostId ?? "GHOST-XR12";
  const [bio, setBio] = useState(data.profileBio);
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const myPosts = data.posts.filter(
    (p) =>
      p.ownerGhostId === session?.ghostId ||
      p.sender === session?.ghostId ||
      p.sender === session?.alias?.toUpperCase().replace(/\s+/g, "-")
  );

  const postCount = myPosts.length;
  const avatarUrl = session?.avatarUrl;

  async function handleAvatarUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const { mediaUrls } = await uploadFilesForPost([file], session?.userId);
      if (mediaUrls[0]?.url) {
        if (updateProfileAvatar) {
          updateProfileAvatar(mediaUrls[0].url);
        }
      }
    } catch (err) {
      showToast("Avatar upload failed.", "warn");
    } finally {
      setUploading(false);
    }
  }

  return (
    <section className="panel glass" style={{ padding: 0 }}>
      <div className="profile-hero" style={{ padding: "2rem", borderBottom: "1px solid var(--border)", position: "relative" }}>
        <div style={{ position: "absolute", top: "1rem", right: "1rem" }}>
          <span className="soon-tag" style={{ background: "rgba(255,255,255,0.1)", color: "var(--text)" }}>
            Obfuscated Profile
          </span>
        </div>
        <div 
          className="avatar" 
          style={{ 
            width: 80, height: 80, fontSize: "2rem", border: "2px solid var(--accent)", 
            cursor: "pointer", position: "relative", overflow: "hidden" 
          }}
          onClick={() => fileRef.current?.click()}
        >
          {uploading ? (
            <span style={{ fontSize: "0.8rem", textAlign: "center" }}>...</span>
          ) : avatarUrl ? (
            <img src={avatarUrl} alt="Avatar" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          ) : (
            getAvatarInitials(ghostId)
          )}
        </div>
        <input 
          type="file" 
          ref={fileRef} 
          style={{ display: "none" }} 
          accept="image/*" 
          onChange={handleAvatarUpload} 
        />
        <div style={{ marginTop: "1rem" }}>
          <h3 style={{ fontSize: "1.5rem" }}>{ghostId}</h3>
          <textarea
            className="input"
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            onBlur={() => updateProfileBio(bio)}
            rows={2}
            placeholder="Add an encrypted bio..."
            style={{ marginTop: "1rem", minHeight: 60, width: "100%" }}
          />
          <div className="row wrap muted small" style={{ marginTop: "1rem", gap: "1.5rem" }}>
            <span><strong style={{ color: "var(--text)" }}>{Math.floor(Math.random() * 1000) + data.following.length}</strong> Followers</span>
            <span><strong style={{ color: "var(--text)" }}>{data.following.length}</strong> Following</span>
            <span><strong style={{ color: "var(--text)" }}>{postCount}</strong> Signals</span>
          </div>
        </div>
      </div>

      <div style={{ padding: "2rem" }}>
        <h3 style={{ marginBottom: "1rem" }}>Transmitted Signals</h3>
        <div className="feed" style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
          {myPosts.length === 0 ? (
            <article className="mini-card" style={{ textAlign: "center", padding: "2rem" }}>
              <p className="muted">Publish a public signal to build your portfolio.</p>
            </article>
          ) : (
            myPosts.map((post) => (
              <PostCard key={post.timestamp} post={post} />
            ))
          )}
        </div>
      </div>
    </section>
  );
}

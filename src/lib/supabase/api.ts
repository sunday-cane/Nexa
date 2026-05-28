import { expiryToMs } from "@/lib/expiry";
import { extractHashtags } from "@/lib/hashtags";
import { generateGhostId } from "@/lib/ids";
import type { Audience, MediaItem, Post, Pulse } from "@/lib/types";
import { getClientOrNull } from "./client";
import { mapDbPost, mapDbPulse, type DbPost, type DbPulse } from "./mappers";

const MEDIA_BUCKET = "media";

export async function supabaseSignUp(
  email: string,
  password: string,
  alias: string
): Promise<{ ghostId: string; userId: string } | { error: string }> {
  const supabase = getClientOrNull();
  if (!supabase) return { error: "Supabase not configured" };

  const ghostId = generateGhostId("GHOST");
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: { data: { alias, ghost_id: ghostId } },
  });
  if (error) return { error: error.message };
  if (!data.user) return { error: "Sign up failed" };

  const { error: profileError } = await supabase.from("profiles").upsert({
    id: data.user.id,
    alias,
    ghost_id: ghostId,
    bio: "",
  });
  if (profileError) return { error: profileError.message };

  return { ghostId, userId: data.user.id };
}

export async function supabaseSignIn(
  email: string,
  password: string
): Promise<
  | { alias: string; ghostId: string; userId: string; email: string; avatarUrl?: string }
  | { error: string }
> {
  const supabase = getClientOrNull();
  if (!supabase) return { error: "Supabase not configured" };

  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) return { error: error.message };
  if (!data.user) return { error: "Login failed" };

  const { data: profile } = await supabase
    .from("profiles")
    .select("alias, ghost_id, avatar_url")
    .eq("id", data.user.id)
    .single();

  if (!profile) {
    // Auto-heal: If profile doesn't exist, create it now
    const ghostId = "GHOST-" + Math.random().toString(36).substr(2, 9).toUpperCase();
    const alias = email.split("@")[0];
    await supabase.from("profiles").upsert({
      id: data.user.id,
      alias,
      ghost_id: ghostId,
      bio: "",
    });
    return {
      alias,
      ghostId,
      userId: data.user.id,
      email: data.user.email ?? email,
    };
  }

  return {
    alias: profile.alias,
    ghostId: profile.ghost_id,
    avatarUrl: profile.avatar_url,
    userId: data.user.id,
    email: data.user.email ?? email,
  };
}

export async function supabaseSignOut() {
  const supabase = getClientOrNull();
  if (!supabase) return;
  await supabase.auth.signOut();
}

export async function supabaseRequestOTP(email: string): Promise<{ error?: string }> {
  const supabase = getClientOrNull();
  if (!supabase) return { error: "Supabase not configured" };

  const { error } = await supabase.auth.signInWithOtp({ email });
  if (error) return { error: error.message };
  return {};
}

export async function supabaseVerifyOTP(
  email: string,
  token: string
): Promise<{ alias?: string; ghostId?: string; userId?: string; email?: string; error?: string }> {
  const supabase = getClientOrNull();
  if (!supabase) return { error: "Supabase not configured" };

  const { data, error } = await supabase.auth.verifyOtp({ email, token, type: 'email' });
  if (error) return { error: error.message };
  if (!data.user) return { error: "Verification failed" };

  const { data: profile } = await supabase
    .from("profiles")
    .select("alias, ghost_id, avatar_url")
    .eq("id", data.user.id)
    .single();

  if (!profile) {
    // Auto-create profile for new users since OTP doesn't have a registration flow
    const ghostId = generateGhostId("GHOST");
    const alias = email.split('@')[0];
    await supabase.from("profiles").upsert({
      id: data.user.id,
      alias,
      ghost_id: ghostId,
      bio: "",
    });
    return { alias, ghostId, userId: data.user.id, email };
  }

  return {
    alias: profile.alias,
    ghostId: profile.ghost_id,
    userId: data.user.id,
    email: data.user.email ?? email,
  };
}

export async function supabaseFetchSession() {
  const supabase = getClientOrNull();
  if (!supabase) return null;
  const { data } = await supabase.auth.getSession();
  if (!data.session?.user) return null;

  const { data: profile } = await supabase
    .from("profiles")
    .select("alias, ghost_id, avatar_url")
    .eq("id", data.session.user.id)
    .single();

  if (!profile) return null;

  return {
    userId: data.session.user.id,
    alias: profile.alias,
    ghostId: profile.ghost_id,
    avatarUrl: profile.avatar_url,
    email: data.session.user.email,
  };
}

export async function supabaseFetchPosts(): Promise<Post[]> {
  const supabase = getClientOrNull();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from("posts")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(100);

  if (error || !data) return [];
  return (data as DbPost[]).map(mapDbPost);
}

export async function supabaseFetchPost(id: string): Promise<Post | null> {
  const supabase = getClientOrNull();
  if (!supabase) return null;

  const { data, error } = await supabase.from("posts").select("*").eq("id", id).single();
  if (error || !data) return null;
  return mapDbPost(data as DbPost);
}

export function subscribeToPosts(onInsert: (post: Post) => void) {
  const supabase = getClientOrNull();
  if (!supabase) return () => {};

  const channel = supabase
    .channel("public:posts")
    .on(
      "postgres_changes",
      { event: "INSERT", schema: "public", table: "posts" },
      (payload) => {
        onInsert(mapDbPost(payload.new as DbPost));
      }
    )
    .subscribe();

  return () => {
    supabase.removeChannel(channel);
  };
}

export async function supabaseCreatePost(input: {
  authorId: string;
  sender: string;
  text: string;
  audience: Audience;
  expiry: string;
  media: string[];
  mediaUrls: MediaItem[];
}): Promise<Post | null> {
  const supabase = getClientOrNull();
  if (!supabase) return null;

  const now = Date.now();
  const expiresAt = expiryToMs(input.expiry, now);
  const tags = extractHashtags(input.text);

  const { data, error } = await supabase
    .from("posts")
    .insert({
      author_id: input.authorId,
      sender: input.sender,
      text: input.text,
      audience: input.audience,
      expiry: input.expiry,
      expires_at: expiresAt ? new Date(expiresAt).toISOString() : null,
      media: input.media,
      media_urls: input.mediaUrls,
      tags,
    })
    .select()
    .single();

  if (error) {
    console.error("Supabase Create Post Error:", error);
    return null;
  }
  if (!data) return null;
  return mapDbPost(data as DbPost);
}

export async function supabaseLikePost(postId: string, userId: string) {
  const supabase = getClientOrNull();
  if (!supabase) return;

  // Insert into likes table to track who liked it
  await supabase.from("likes").insert({ post_id: postId, user_id: userId });

  // Increment the counter on the post
  const { data: post } = await supabase.from("posts").select("likes").eq("id", postId).single();
  if (post) {
    await supabase.from("posts").update({ likes: (post.likes ?? 0) + 1 }).eq("id", postId);
  }
}

export async function supabaseUnlikePost(postId: string, userId?: string) {
  const supabase = getClientOrNull();
  if (!supabase || !userId) return;
  
  // Remove from likes table
  await supabase.from("likes").delete().eq("post_id", postId).eq("user_id", userId);

  // Decrement the counter on the post
  const { data: post } = await supabase.from("posts").select("likes").eq("id", postId).single();
  if (post) {
    await supabase.from("posts").update({ likes: Math.max(0, (post.likes ?? 0) - 1) }).eq("id", postId);
  }
}

export async function supabaseCommentOnPost(postId: string, comment: { ghostId: string; text: string; threadAlias?: string; replyToId?: string }) {
  const supabase = getClientOrNull();
  if (!supabase) return;

  // Insert into comments table
  await supabase.from("comments").insert({
    post_id: postId,
    ghost_id: comment.ghostId,
    text: comment.text,
    thread_alias: comment.threadAlias || null,
    reply_to_id: comment.replyToId || null,
  });
}

export async function supabaseFetchFollowing(userId: string): Promise<string[]> {
  const supabase = getClientOrNull();
  if (!supabase) return [];

  const { data } = await supabase
    .from("follows")
    .select("following_ghost_id")
    .eq("follower_id", userId);

  return (data ?? []).map((r) => r.following_ghost_id);
}

export async function supabaseFollow(userId: string, ghostId: string) {
  const supabase = getClientOrNull();
  if (!supabase) return;
  await supabase.from("follows").upsert({
    follower_id: userId,
    following_ghost_id: ghostId,
  });
}

export async function supabaseUnfollow(userId: string, ghostId: string) {
  const supabase = getClientOrNull();
  if (!supabase) return;
  await supabase
    .from("follows")
    .delete()
    .eq("follower_id", userId)
    .eq("following_ghost_id", ghostId);
}

export async function supabaseUpdateProfile(
  userId: string,
  patch: Partial<{
    bio: string;
    stealth_mode: boolean;
    always_rotate_ghost: boolean;
    onboarding_complete: boolean;
    ghost_id: string;
    avatar_url: string;
  }>
) {
  const supabase = getClientOrNull();
  if (!supabase) return;
  await supabase.from("profiles").update(patch).eq("id", userId);
}

export async function supabaseUpdatePassword(password: string): Promise<{ error?: string }> {
  const supabase = getClientOrNull();
  if (!supabase) return { error: "Supabase not configured" };
  const { error } = await supabase.auth.updateUser({ password });
  if (error) return { error: error.message };
  return {};
}

export async function supabaseFetchPulses(): Promise<Pulse[]> {
  const supabase = getClientOrNull();
  if (!supabase) return [];

  const { data } = await supabase
    .from("pulses")
    .select("*")
    .gt("expires_at", new Date().toISOString())
    .order("created_at", { ascending: false });

  return (data as DbPulse[] | null)?.map(mapDbPulse) ?? [];
}

export async function supabaseCreatePulse(input: {
  authorId: string;
  pulseKey: string;
  title: string;
  description: string;
  mediaUrl?: string;
  expiresAt: number;
}): Promise<Pulse | null> {
  const supabase = getClientOrNull();
  if (!supabase) return null;

  const { data, error } = await supabase
    .from("pulses")
    .insert({
      author_id: input.authorId,
      pulse_key: input.pulseKey,
      title: input.title,
      description: input.description,
      media_url: input.mediaUrl ?? null,
      expires_at: new Date(input.expiresAt).toISOString(),
    })
    .select()
    .single();

  if (error || !data) return null;
  return mapDbPulse(data as DbPulse);
}

export async function supabaseUploadMedia(
  userId: string,
  file: File
): Promise<MediaItem | null> {
  const supabase = getClientOrNull();
  if (!supabase) return null;

  const ext = file.name.split(".").pop() ?? "bin";
  const path = `${userId}/${Date.now()}-${crypto.randomUUID().slice(0, 8)}.${ext}`;

  const { error } = await supabase.storage.from(MEDIA_BUCKET).upload(path, file, {
    cacheControl: "3600",
    upsert: false,
  });
  if (error) return null;

  const { data: urlData } = supabase.storage.from(MEDIA_BUCKET).getPublicUrl(path);
  const mime = file.type || (ext.match(/^(jpg|jpeg|png|gif|webp)$/i) ? "image/" : ext.match(/^(mp4|webm|mov)$/i) ? "video/" : "");
  const type = mime.startsWith("video/")
    ? "video"
    : file.type.startsWith("image/")
      ? "image"
      : file.type.startsWith("audio/")
        ? "audio"
        : "doc";

  return { type, url: urlData.publicUrl, name: file.name };
}

export async function supabaseFetchProfileByGhost(ghostId: string) {
  const supabase = getClientOrNull();
  if (!supabase) return null;

  const { data } = await supabase
    .from("profiles")
    .select("alias, ghost_id, bio")
    .eq("ghost_id", ghostId)
    .single();

  return data;
}

export async function supabaseFetchPostsByGhost(ghostId: string): Promise<Post[]> {
  const supabase = getClientOrNull();
  if (!supabase) return [];

  const { data: profile } = await supabase
    .from("profiles")
    .select("id")
    .eq("ghost_id", ghostId)
    .single();

  if (!profile) {
    const { data } = await supabase.from("posts").select("*").eq("sender", ghostId);
    return (data as DbPost[] | null)?.map(mapDbPost) ?? [];
  }

  const { data } = await supabase
    .from("posts")
    .select("*")
    .eq("author_id", profile.id)
    .order("created_at", { ascending: false });

  return (data as DbPost[] | null)?.map(mapDbPost) ?? [];
}

export async function supabaseFetchMessages(userId: string): Promise<any[]> {
  const supabase = getClientOrNull();
  if (!supabase) return [];

  const { data } = await supabase
    .from("messages")
    .select("*, sender:sender_id(ghost_id, avatar_url), receiver:receiver_id(ghost_id, avatar_url)")
    .or(`sender_id.eq.${userId},receiver_id.eq.${userId}`)
    .order("created_at", { ascending: true });

  return data ?? [];
}

export async function supabaseSendMessage(input: {
  senderId: string;
  receiverId?: string;
  content: string;
  isEncrypted?: boolean;
}): Promise<any | null> {
  const supabase = getClientOrNull();
  if (!supabase) return null;

  const { data, error } = await supabase
    .from("messages")
    .insert({
      sender_id: input.senderId,
      receiver_id: input.receiverId ?? null,
      content: input.content,
      is_encrypted: input.isEncrypted ?? true,
    })
    .select("*, sender:sender_id(ghost_id, avatar_url), receiver:receiver_id(ghost_id, avatar_url)")
    .single();

  if (error || !data) return null;
  return data;
}

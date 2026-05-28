"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { expiryToMs, purgeExpiredPosts, purgeExpiredPulses } from "@/lib/expiry";
import { extractHashtags } from "@/lib/hashtags";
import { cryptoRandomId, generateGhostId } from "@/lib/ids";
import { matchPostKey } from "@/lib/post-key";
import {
  filterExplorePosts,
  filterPosts,
  loadData,
  resolveSender,
  saveData,
} from "@/lib/storage";
import { markReturningUser, shouldSkipSplash } from "@/lib/prefs";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import {
  supabaseCreatePost,
  supabaseCreatePulse,
  supabaseFetchFollowing,
  supabaseFetchPosts,
  supabaseFetchPulses,
  supabaseFetchSession,
  supabaseFollow,
  supabaseLikePost,
  supabaseUnlikePost,
  supabaseCommentOnPost,
  supabaseSignIn,
  supabaseSignOut,
  supabaseSignUp,
  supabaseUnfollow,
  supabaseUpdatePassword,
  supabaseUpdateProfile,
  subscribeToPosts,
  supabaseFetchMessages,
  supabaseSendMessage,
} from "@/lib/supabase/api";
import type { ToastItem, ToastType } from "@/lib/toast";
import type {
  AppView,
  Audience,
  DashboardSection,
  FeedFilter,
  GhostMode,
  MediaItem,
  NexaData,
  Post,
} from "@/lib/types";

interface NexaContextValue {
  isCloud: boolean;
  data: NexaData;
  view: AppView;
  setView: (view: AppView) => void;
  authMode: "login" | "register";
  setAuthMode: (mode: "login" | "register") => void;
  activeSection: DashboardSection;
  setActiveSection: (section: DashboardSection) => void;
  feedFilter: FeedFilter;
  setFeedFilter: (filter: FeedFilter) => void;
  lightMode: boolean;
  setLightMode: (light: boolean) => void;
  accentColor: string;
  setAccentColor: (color: string) => void;
  toasts: ToastItem[];
  showToast: (message: string, type?: ToastType) => void;
  dismissToast: (id: string) => void;
  login: (alias: string, secret: string, email?: string) => Promise<boolean>;
  logout: () => Promise<void>;
  refreshCloud: () => Promise<void>;
  publishPost: (input: {
    text: string;
    audience: Audience;
    ghostMode: GhostMode;
    expiry: string;
    media: string[];
    mediaUrls?: MediaItem[];
  }) => Promise<void>;
  addPulse: (mediaUrl?: string) => Promise<void>;
  handlePostAction: (action: string, postKey: string, payload?: string) => void;
  addNotification: (text: string) => void;
  markAllNotificationsRead: () => void;
  sendChat: (message: string) => void;
  toggleStealth: () => void;
  panicLock: () => void;
  safetyAction: (label: string) => void;
  toggleCommunity: (name: string) => void;
  updateProfileBio: (bio: string) => void;
  updateProfileAvatar: (url: string) => void;
  followGhost: (ghostId: string) => void;
  unfollowGhost: (ghostId: string) => void;
  isFollowing: (ghostId: string) => boolean;
  setAlwaysRotateGhost: (value: boolean) => void;
  completeOnboarding: () => void;
  searchHashtag: (tag: string) => void;
  updateGhostId: (newGhostId: string) => Promise<boolean>;
  updatePassword: (newPassword: string) => Promise<boolean>;
  filteredPosts: Post[];
  exploreQuery: string;
  setExploreQuery: (q: string) => void;
  exploreResults: Post[];
  activePulses: NexaData["pulses"];
  purgeExpired: () => void;
  hydrated: boolean;
  isLoading: boolean;
  persist: (updater: (prev: NexaData) => NexaData) => void;
}

const NexaContext = createContext<NexaContextValue | null>(null);
const PULSE_TTL_MS = 24 * 60 * 60 * 1000;

export function NexaProvider({ children }: { children: ReactNode }) {
  const isCloud = isSupabaseConfigured();
  const [data, setData] = useState<NexaData>(() => loadData());
  const [hydrated, setHydrated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [view, setView] = useState<AppView>("splash");
  const [authMode, setAuthMode] = useState<"login" | "register">("login");
  const [activeSection, setActiveSection] = useState<DashboardSection>("feed");
  const [feedFilter, setFeedFilter] = useState<FeedFilter>("foryou");
  const [lightMode, setLightMode] = useState(false);
  const [accentColor, setAccentColor] = useState("#b8ff3c");
  const [exploreQuery, setExploreQuery] = useState("");
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const refreshCloud = useCallback(async () => {
    if (!isCloud) return;
    const [posts, pulses, following, session, messages] = await Promise.all([
      supabaseFetchPosts(),
      supabaseFetchPulses(),
      data.session?.userId ? supabaseFetchFollowing(data.session.userId) : Promise.resolve([]),
      supabaseFetchSession(),
      data.session?.userId ? supabaseFetchMessages(data.session.userId) : Promise.resolve([]),
    ]);

    setData((prev) => {
      const next = { ...prev };
      if (posts.length > 0) next.posts = posts;
      if (pulses.length > 0) next.pulses = pulses;
      if (following.length > 0) next.following = following;
      if (messages.length > 0) {
        next.chat = messages.map(m => ({
          message: m.content,
          outgoing: m.sender_id === session?.userId
        }));
      }
      if (session) {
        next.session = {
          alias: session.alias,
          ghostId: session.ghostId,
          email: session.email ?? undefined,
          userId: session.userId,
          avatarUrl: session.avatarUrl ?? undefined,
        };
      }
      return next;
    });
  }, [isCloud, data.session]);

  useEffect(() => {
    async function init() {
      try {
        const loaded = loadData();
        if (isCloud) {
          try {
            const session = await supabaseFetchSession();
            if (session) {
              loaded.session = {
                alias: session.alias,
                ghostId: session.ghostId,
                email: session.email ?? undefined,
                userId: session.userId,
                avatarUrl: session.avatarUrl ?? undefined,
              };
              const [posts, pulses, following, messages] = await Promise.all([
                supabaseFetchPosts(),
                supabaseFetchPulses(),
                supabaseFetchFollowing(session.userId),
                supabaseFetchMessages(session.userId),
              ]);
              if (posts.length) loaded.posts = posts;
              if (pulses.length) loaded.pulses = pulses;
              if (following.length) loaded.following = following;
              if (messages.length) {
                loaded.chat = messages.map(m => ({
                  message: m.content,
                  outgoing: m.sender_id === session.userId
                }));
              }
            } else {
              loaded.session = null;
            }
          } catch (e) {
            console.error("Failed to fetch cloud session", e);
          }
        }
        setData(loaded);
        
        if (shouldSkipSplash()) {
          if (loaded.session) setView("dashboard");
          else setView("auth");
        } else {
          setView("splash");
        }
      } finally {
        setHydrated(true);
        setIsLoading(false);
      }
    }
    void init();
  }, [isCloud]);

  useEffect(() => {
    if (!hydrated || isCloud) return;
    saveData(data);
  }, [data, hydrated, isCloud]);

  useEffect(() => {
    document.body.classList.toggle("light-mode", lightMode);
  }, [lightMode]);

  useEffect(() => {
    document.documentElement.style.setProperty("--accent", accentColor);
    const map: Record<string, string> = {
      "#b8ff3c": "#22d3ee",
      "#22d3ee": "#ff4d6d",
      "#ff4d6d": "#b8ff3c",
      "#6d28d9": "#9333ea",
    };
    document.documentElement.style.setProperty("--accent-2", map[accentColor] ?? "#22d3ee");
  }, [accentColor]);

  const purgeExpired = useCallback(() => {
    setData((prev) => ({
      ...prev,
      posts: purgeExpiredPosts(prev.posts),
      pulses: purgeExpiredPulses(prev.pulses),
    }));
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    const timeout = setTimeout(purgeExpired, 0);
    const id = setInterval(purgeExpired, 60_000);
    return () => {
      clearTimeout(timeout);
      clearInterval(id);
    };
  }, [hydrated, purgeExpired]);

  useEffect(() => {
    if (!isCloud || !hydrated) return;
    const unsubscribe = subscribeToPosts((newPost) => {
      setData((prev) => {
        if (prev.posts.some((p) => p.id === newPost.id)) return prev;
        return { ...prev, posts: [newPost, ...prev.posts] };
      });
    });
    return () => {
      unsubscribe();
    };
  }, [isCloud, hydrated]);

  const persist = useCallback((updater: (prev: NexaData) => NexaData) => {
    setData((prev) => {
      const next = updater(prev);
      return {
        ...next,
        posts: purgeExpiredPosts(next.posts),
        pulses: purgeExpiredPulses(next.pulses),
      };
    });
  }, []);

  const showToast = useCallback((message: string, type: ToastType = "info") => {
    const id = cryptoRandomId();
    setToasts((prev) => [...prev, { id, message, type }].slice(-4));
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3800);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const addNotification = useCallback(
    (text: string) => {
      persist((prev) => ({
        ...prev,
        notifications: [
          { id: cryptoRandomId(), text, unread: true },
          ...prev.notifications,
        ].slice(0, 25),
      }));
    },
    [persist]
  );

  const login = useCallback(
    async (alias: string, secret: string, email?: string) => {
      if (!alias.trim() || !secret.trim()) return false;

      if (isCloud) {
        const mail = (email ?? alias).trim();
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mail)) return false;

        if (authMode === "register") {
          const res = await supabaseSignUp(mail, secret, alias.trim());
          if ("error" in res) {
            showToast(res.error, "warn");
            return false;
          }
          persist((prev) => ({
            ...prev,
            session: {
              alias: alias.trim(),
              ghostId: res.ghostId,
              email: mail,
              userId: res.userId,
            },
            onboardingComplete: false,
          }));
        } else {
          const res = await supabaseSignIn(mail, secret);
          if ("error" in res) {
            showToast(res.error, "warn");
            return false;
          }
          persist((prev) => ({
            ...prev,
            session: {
              alias: res.alias,
              ghostId: res.ghostId,
              email: res.email,
              userId: res.userId,
            },
          }));
          await refreshCloud();
        }
        markReturningUser();
        return true;
      }

      if (authMode === "register" && email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return false;
      }
      const ghostId = generateGhostId("GHOST");
      persist((prev) => ({
        ...prev,
        session: { alias: alias.trim(), ghostId, email },
        onboardingComplete: authMode === "login" ? prev.onboardingComplete : false,
      }));
      markReturningUser();
      return true;
    },
    [authMode, persist, isCloud, showToast, refreshCloud]
  );

  const logout = useCallback(async () => {
    if (isCloud) await supabaseSignOut();
    persist((prev) => ({ ...prev, chat: [], session: null }));
    setView("auth");
    setAuthMode("login");
    showToast("Session terminated.", "info");
  }, [persist, showToast, isCloud]);

  const publishPost = useCallback(
    async (input: {
      text: string;
      audience: Audience;
      ghostMode: GhostMode;
      expiry: string;
      media: string[];
      mediaUrls?: MediaItem[];
    }) => {
      const session = data.session;
      const sender = resolveSender(
        input.ghostMode,
        session,
        session?.alias ?? "PUBLIC",
        data.alwaysRotateGhost
      );

      if (isCloud && session?.userId) {
        const created = await supabaseCreatePost({
          authorId: session.userId,
          sender,
          text: input.text,
          audience: input.audience,
          expiry: input.expiry,
          media: input.media,
          mediaUrls: input.mediaUrls ?? [],
        });
        if (created) {
          setData((prev) => ({ ...prev, posts: [created, ...prev.posts] }));
        } else {
          showToast("Cloud publish failed — saved locally.", "warn");
        }
      }

      if (!isCloud || !session?.userId) {
        const timestamp = Date.now();
        const expiresAt = expiryToMs(input.expiry, timestamp);
        persist((prev) => ({
          ...prev,
          posts: [
            {
              sender,
              text: input.text,
              timestamp,
              audience: input.audience,
              expiry: input.expiry,
              expiresAt: expiresAt ?? undefined,
              media: input.media,
              mediaUrls: input.mediaUrls ?? [],
              tags: extractHashtags(input.text),
              likes: 0,
              reposts: 0,
              saves: 0,
              comments: [{ ghostId: generateGhostId("GHOST"), text: "Signal captured." }],
              ownerGhostId: session?.ghostId,
            },
            ...prev.posts,
          ],
        }));
      }

      addNotification("Your new signal is live.");
      showToast("Signal published to the network.", "success");
    },
    [data.session, data.alwaysRotateGhost, isCloud, persist, addNotification, showToast]
  );

  const addPulse = useCallback(
    async (mediaUrl?: string) => {
      const now = Date.now();
      const session = data.session;
      const pulseKey = generateGhostId(Math.random() > 0.5 ? "NODE" : "ANOMALY");

      if (isCloud && session?.userId) {
        const created = await supabaseCreatePulse({
          authorId: session.userId,
          pulseKey,
          title: "Live Pulse",
          description: "Active beacon on the anonymous grid.",
          mediaUrl,
          expiresAt: now + PULSE_TTL_MS,
        });
        if (created) {
          setData((prev) => ({ ...prev, pulses: [created, ...prev.pulses] }));
          showToast("Pulse beacon deployed · 24h TTL", "success");
          return;
        } else {
          showToast("Cloud pulse failed — saving locally.", "warn");
        }
      }

      persist((prev) => ({
        ...prev,
        pulses: [
          {
            id: pulseKey,
            title: "Live Pulse",
            description: "Active beacon on the anonymous grid.",
            createdAt: now,
            expiresAt: now + PULSE_TTL_MS,
            mediaUrl,
            ownerId: session?.ghostId,
          },
          ...prev.pulses,
        ],
      }));
      showToast("Pulse beacon deployed · 24h TTL", "success");
    },
    [data.session, isCloud, persist, showToast]
  );

  const handlePostAction = useCallback(
    (action: string, postKey: string, payload?: string) => {
      const post = data.posts.find((p) => matchPostKey(p, postKey));
      if (!post) return;

      if (action === "like" && isCloud && post.id && data.session?.userId) {
        if (!data.likedPosts.includes(postKey)) {
          void supabaseLikePost(post.id, data.session.userId);
        } else {
          void supabaseUnlikePost(post.id, data.session.userId);
        }
      }

      if (action === "comment" && isCloud && post.id && data.session?.ghostId) {
        let commentData: any = { id: cryptoRandomId(), ghostId: data.session.ghostId, text: payload || "Signal received.", createdAt: Date.now() };
        try {
          if (payload && payload.startsWith("{")) {
            const parsed = JSON.parse(payload);
            commentData = { ...commentData, text: parsed.text, threadAlias: parsed.threadAlias, replyToId: parsed.replyToId };
          }
        } catch (e) {}
        void supabaseCommentOnPost(post.id, commentData);
      }

      persist((prev) => {
        let { likedPosts, repostedPosts, bookmarks } = prev;
        
        if (action === "like") {
          if (likedPosts.includes(postKey)) {
            likedPosts = likedPosts.filter(k => k !== postKey);
          } else {
            likedPosts = [...likedPosts, postKey];
          }
        }
        if (action === "repost") {
          if (repostedPosts.includes(postKey)) {
            repostedPosts = repostedPosts.filter(k => k !== postKey);
          } else {
            repostedPosts = [...repostedPosts, postKey];
          }
        }
        if (action === "save" && post) {
          const isSaved = bookmarks.some(b => b.sender === post.sender && b.text === post.text);
          if (isSaved) {
            bookmarks = bookmarks.filter(b => !(b.sender === post.sender && b.text === post.text));
          } else {
            bookmarks = [{ sender: post.sender, text: post.text }, ...bookmarks].slice(0, 20);
          }
        }

        const posts = prev.posts.map((p) => {
          if (!matchPostKey(p, postKey)) return p;
          const updated = { ...p };
          if (action === "like") {
            updated.likes = prev.likedPosts.includes(postKey) 
              ? Math.max(0, (updated.likes ?? 0) - 1) 
              : (updated.likes ?? 0) + 1;
          }
          if (action === "comment") {
            let commentText = payload || "Great anonymous drop.";
            let replyToId: string | undefined = undefined;
            let threadAlias: string | undefined = undefined;

            try {
              if (payload && payload.startsWith("{")) {
                const parsed = JSON.parse(payload);
                commentText = parsed.text;
                replyToId = parsed.replyToId;
                threadAlias = parsed.threadAlias;
              }
            } catch (e) {}

            const newComment = {
              id: cryptoRandomId(),
              ghostId: prev.session?.ghostId ?? generateGhostId("GHOST"),
              text: commentText,
              threadAlias,
              createdAt: Date.now(),
              replies: [],
            };

            if (replyToId) {
              const addReply = (comments: any[]): any[] => {
                return comments.map(c => {
                  if (c.id === replyToId) {
                    return { ...c, replies: [...(c.replies ?? []), newComment] };
                  }
                  if (c.replies) {
                    return { ...c, replies: addReply(c.replies) };
                  }
                  return c;
                });
              };
              updated.comments = addReply(updated.comments ?? []);
            } else {
              updated.comments = [newComment, ...(updated.comments ?? [])];
            }
          }
          if (action === "repost") {
            updated.reposts = prev.repostedPosts.includes(postKey)
              ? Math.max(0, (updated.reposts ?? 0) - 1)
              : (updated.reposts ?? 0) + 1;
          }
          if (action === "save") {
            const isSaved = prev.bookmarks.some(b => b.sender === post.sender && b.text === post.text);
            updated.saves = isSaved
              ? Math.max(0, (updated.saves ?? 0) - 1)
              : (updated.saves ?? 0) + 1;
          }
          return updated;
        });

        return { ...prev, posts, likedPosts, repostedPosts, bookmarks };
      });

      if (action === "like") {
        showToast(data.likedPosts.includes(postKey) ? "Like removed." : "Signal amplified.", "info");
      }
      if (action === "comment") addNotification("New comment on your signal.");
      if (action === "repost") {
        showToast(data.repostedPosts.includes(postKey) ? "Repost removed." : "Signal reposted.", "success");
      }
      if (action === "report") addNotification("A report has been sent to moderation.");
      if (action === "share") {
        const url = `${window.location.origin}/post/${post.id || postKey}`;
        navigator.clipboard.writeText(url).then(() => {
          showToast("Link copied to clipboard.", "success");
        }).catch(() => {
          showToast("Failed to copy link.", "warn");
        });
      }
      if (action === "message" && isCloud && data.session?.userId && post.authorId) {
        const msgText = `Connected with ${post.sender} via secure channel.`;
        void supabaseSendMessage({
          senderId: data.session.userId,
          receiverId: post.authorId,
          content: msgText,
        }).then(() => {
          persist((prev) => ({
            ...prev,
            chat: [...prev.chat, { message: msgText, outgoing: true }]
          }));
        });
        showToast(`Secure DM channel opened with ${post.sender}.`, "info");
      } else if (action === "message") {
        persist((prev) => ({
          ...prev,
          chat: [
            ...prev.chat,
            { message: `Connected with ${post.sender} via secure channel.`, outgoing: true },
          ]
        }));
        showToast(`Secure DM channel opened with ${post.sender}.`, "info");
      }
    },
    [data.posts, data.likedPosts, data.repostedPosts, data.session, isCloud, persist, addNotification, showToast]
  );

  const markAllNotificationsRead = useCallback(() => {
    persist((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, unread: false })),
    }));
    showToast("All notifications cleared.", "info");
  }, [persist, showToast]);

  const sendChat = useCallback(
    (message: string) => {
      if (!message.trim()) return;
      
      persist((prev) => ({
        ...prev,
        chat: [
          ...prev.chat,
          { message: message.trim(), outgoing: true },
        ],
      }));

      if (isCloud && data.session?.userId) {
        void supabaseSendMessage({
          senderId: data.session.userId,
          content: message.trim(),
        });
      }

      // NOTE: For a fully real DM system, we need to know WHO the user is sending to.
      // Currently, the MessagesSection is a global view of all DMs without a thread selector.
      // This adds the message locally. For production, we would need a thread view and the recipient's userId.
      // Since it's anonymous, we might respond automatically from a bot to simulate the network.
      if (!isCloud) {
        setTimeout(() => {
          persist((prev) => ({
            ...prev,
            chat: [
              ...prev.chat,
              { message: "Signal received.", outgoing: false },
            ],
          }));
        }, 1000);
      }
    },
    [persist, isCloud]
  );

  const toggleStealth = useCallback(() => {
    const next = !data.stealthMode;
    persist((prev) => ({ ...prev, stealthMode: next }));
    if (isCloud && data.session?.userId) {
      void supabaseUpdateProfile(data.session.userId, { stealth_mode: next });
    }
    showToast(
      next ? "Stealth on — hidden from Explore." : "Stealth off — discoverable again.",
      "info"
    );
  }, [data.stealthMode, data.session, persist, isCloud, showToast]);

  const panicLock = useCallback(() => {
    persist((prev) => ({
      ...prev,
      chat: [],
      bookmarks: [],
      notifications: [
        {
          id: cryptoRandomId(),
          text: "Panic lock activated. Sensitive cache cleared.",
          unread: true,
        },
        ...prev.notifications,
      ],
    }));
    showToast("Panic lock engaged.", "warn");
  }, [persist, showToast]);

  const safetyAction = useCallback(
    (label: string) => {
      addNotification(`${label} action sent to Safety Center.`);
      showToast(`${label} submitted.`, "info");
    },
    [addNotification, showToast]
  );

  const toggleCommunity = useCallback((name: string) => {
    persist((prev) => ({
      ...prev,
      communities: prev.communities.map((c) =>
        c.name === name ? { ...c, status: c.status === "Joined" ? "Join" : "Joined" } : c
      ),
    }));
  }, [persist]);

  const updateProfileBio = useCallback(
    (bio: string) => {
      persist((prev) => ({ ...prev, profileBio: bio }));
      if (isCloud && data.session?.userId) {
        void supabaseUpdateProfile(data.session.userId, { bio });
      }
    },
    [persist, isCloud, data.session]
  );

  const updateProfileAvatar = useCallback(
    (url: string) => {
      persist((prev) => ({
        ...prev,
        session: prev.session ? { ...prev.session, avatarUrl: url } : null,
      }));
      if (isCloud && data.session?.userId) {
        void supabaseUpdateProfile(data.session.userId, { avatar_url: url });
      }
    },
    [persist, isCloud, data.session]
  );

  const followGhost = useCallback(
    (ghostId: string) => {
      if (data.following.includes(ghostId)) return;
      persist((prev) => ({ ...prev, following: [...prev.following, ghostId] }));
      if (isCloud && data.session?.userId) void supabaseFollow(data.session.userId, ghostId);
      showToast(`Following ${ghostId}`, "success");
    },
    [data.following, data.session, persist, isCloud, showToast]
  );

  const unfollowGhost = useCallback(
    (ghostId: string) => {
      persist((prev) => ({
        ...prev,
        following: prev.following.filter((g) => g !== ghostId),
      }));
      if (isCloud && data.session?.userId) void supabaseUnfollow(data.session.userId, ghostId);
      showToast(`Unfollowed ${ghostId}`, "info");
    },
    [data.session, persist, isCloud, showToast]
  );

  const isFollowing = useCallback(
    (ghostId: string) => data.following.includes(ghostId),
    [data.following]
  );

  const setAlwaysRotateGhost = useCallback(
    (value: boolean) => {
      persist((prev) => ({ ...prev, alwaysRotateGhost: value }));
      if (isCloud && data.session?.userId) {
        void supabaseUpdateProfile(data.session.userId, { always_rotate_ghost: value });
      }
      showToast(value ? "Ghost ID rotates every post." : "Rotation off.", "info");
    },
    [persist, isCloud, data.session, showToast]
  );

  const updateGhostId = useCallback(
    async (newGhostId: string) => {
      if (!newGhostId.trim()) return false;
      const finalId = newGhostId.trim();
      persist((prev) => ({
        ...prev,
        session: prev.session ? { ...prev.session, ghostId: finalId } : null,
      }));
      if (isCloud && data.session?.userId) {
        await supabaseUpdateProfile(data.session.userId, { ghost_id: finalId });
      }
      showToast("Ghost ID updated successfully.", "success");
      return true;
    },
    [persist, isCloud, data.session, showToast]
  );

  const updatePassword = useCallback(
    async (newPassword: string) => {
      if (!newPassword.trim()) return false;
      if (isCloud) {
        const res = await supabaseUpdatePassword(newPassword);
        if (res.error) {
          showToast(res.error, "warn");
          return false;
        }
      }
      showToast("Password updated successfully.", "success");
      return true;
    },
    [isCloud, showToast]
  );

  const completeOnboarding = useCallback(() => {
    persist((prev) => ({ ...prev, onboardingComplete: true }));
    if (isCloud && data.session?.userId) {
      void supabaseUpdateProfile(data.session.userId, { onboarding_complete: true });
    }
  }, [persist, isCloud, data.session]);

  const searchHashtag = useCallback((tag: string) => {
    setExploreQuery(tag.startsWith("#") ? tag : `#${tag}`);
    setActiveSection("explore");
  }, []);

  const filteredPosts = useMemo(
    () => filterPosts(data.posts, feedFilter, data.following, data.session?.ghostId),
    [data.posts, feedFilter, data.following, data.session?.ghostId]
  );

  const exploreResults = useMemo(
    () =>
      filterExplorePosts(data.posts, exploreQuery, data.stealthMode, data.session?.ghostId),
    [data.posts, exploreQuery, data.stealthMode, data.session?.ghostId]
  );

  const activePulses = useMemo(() => purgeExpiredPulses(data.pulses), [data.pulses]);

  const value: NexaContextValue = {
    isCloud,
    data,
    view,
    setView,
    authMode,
    setAuthMode,
    activeSection,
    setActiveSection,
    feedFilter,
    setFeedFilter,
    lightMode,
    setLightMode,
    accentColor,
    setAccentColor,
    toasts,
    showToast,
    dismissToast,
    login,
    logout,
    refreshCloud,
    publishPost,
    addPulse,
    handlePostAction,
    addNotification,
    markAllNotificationsRead,
    sendChat,
    toggleStealth,
    panicLock,
    safetyAction,
    toggleCommunity,
    updateProfileBio,
    updateProfileAvatar,
    followGhost,
    unfollowGhost,
    isFollowing,
    setAlwaysRotateGhost,
    completeOnboarding,
    searchHashtag,
    updateGhostId,
    updatePassword,
    filteredPosts,
    exploreQuery,
    setExploreQuery,
    exploreResults,
    activePulses,
    purgeExpired,
    hydrated,
    isLoading,
    persist,
  };

  return <NexaContext.Provider value={value}>{children}</NexaContext.Provider>;
}

export function useNexaStore() {
  const ctx = useContext(NexaContext);
  if (!ctx) throw new Error("useNexaStore must be used within NexaProvider");
  return ctx;
}

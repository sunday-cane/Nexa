// NEXA Service Worker — Cache-First Strategy
const CACHE_VERSION = "nexa-v3";
const STATIC_CACHE = "nexa-static-v3";
const DYNAMIC_CACHE = "nexa-dynamic-v3";

// Static shell — these are cached immediately on install
const STATIC_ASSETS = [
  "/",
  "/feed",
  "/manifest.json",
  "/logo.png",
];

// File extensions that should always be cache-first
const STATIC_EXTENSIONS = [
  ".js",
  ".css",
  ".woff",
  ".woff2",
  ".ttf",
  ".png",
  ".jpg",
  ".jpeg",
  ".webp",
  ".svg",
  ".ico",
];

function isStaticAsset(url) {
  try {
    const parsed = new URL(url);
    const pathname = parsed.pathname;
    return (
      STATIC_EXTENSIONS.some((ext) => pathname.endsWith(ext)) ||
      pathname.startsWith("/_next/static/") ||
      pathname.startsWith("/_next/image")
    );
  } catch {
    return false;
  }
}

// ── Install: pre-cache static shell ─────────────────────────────────────────
self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(STATIC_CACHE)
      .then((cache) => cache.addAll(STATIC_ASSETS))
      .then(() => self.skipWaiting())
  );
});

// ── Activate: clean up old caches ────────────────────────────────────────────
self.addEventListener("activate", (event) => {
  const allowedCaches = [STATIC_CACHE, DYNAMIC_CACHE];
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => !allowedCaches.includes(key))
            .map((key) => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  );
});

// ── Fetch: Cache-First for static, Network-First for dynamic ─────────────────
self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;

  const url = event.request.url;

  // Skip cross-origin requests (e.g., Supabase API)
  if (!url.startsWith(self.location.origin)) return;

  // Skip Next.js dev/HMR requests
  if (url.includes("_next/webpack-hmr") || url.includes("__nextjs")) return;

  if (isStaticAsset(url)) {
    // ── CACHE-FIRST for JS/CSS/Images/Fonts ──────────────────────────────────
    event.respondWith(
      caches.open(STATIC_CACHE).then((cache) =>
        cache.match(event.request).then((cached) => {
          if (cached) return cached;
          // Not in cache yet — fetch and store
          return fetch(event.request).then((response) => {
            if (response.ok) {
              cache.put(event.request, response.clone());
            }
            return response;
          });
        })
      )
    );
  } else {
    // ── NETWORK-FIRST for HTML/API ────────────────────────────────────────────
    event.respondWith(
      fetch(event.request)
        .then((response) => {
          if (response.ok) {
            caches
              .open(DYNAMIC_CACHE)
              .then((cache) => cache.put(event.request, response.clone()));
          }
          return response;
        })
        .catch(() =>
          // Network failed — try cache fallback
          caches
            .match(event.request)
            .then((cached) => cached || caches.match("/"))
        )
    );
  }
});

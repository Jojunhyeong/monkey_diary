const CACHE_NAME = "monkey-diary-shell-v5";
const RUNTIME_CACHE = "monkey-diary-runtime-v5";
const APP_SHELL = [
  "/",
  "/diary",
  "/diary/new",
  "/calendar",
  "/wardrobe",
  "/outfit/new",
  "/shop",
  "/monkey",
  "/settings",
  "/icon.svg",
  "/monkey.svg",
  "/avatar.svg",
  "/manifest.webmanifest",
];
const MAX_RUNTIME_ENTRIES = 80;

async function trimCache(cacheName, maxEntries) {
  const cache = await caches.open(cacheName);
  const keys = await cache.keys();
  const overflow = keys.length - maxEntries;
  if (overflow > 0) {
    await Promise.all(keys.slice(0, overflow).map((request) => cache.delete(request)));
  }
}

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) =>
      Promise.allSettled(APP_SHELL.map((url) => cache.add(url))),
    ),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME && key !== RUNTIME_CACHE)
          .map((key) => caches.delete(key)),
      ),
    ),
  );
  self.clients.claim();
});

self.addEventListener("message", (event) => {
  if (event.data?.type === "SKIP_WAITING") self.skipWaiting();
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;

  if (url.pathname.startsWith("/_next/static/") || url.pathname.endsWith(".svg")) {
    event.respondWith(
      caches.match(event.request).then(async (cached) => {
        if (cached) return cached;
        const response = await fetch(event.request);
        if (response.ok) {
          const cache = await caches.open(RUNTIME_CACHE);
          await cache.put(event.request, response.clone());
          void trimCache(RUNTIME_CACHE, MAX_RUNTIME_ENTRIES);
        }
        return response;
      }),
    );
    return;
  }

  event.respondWith(
    fetch(event.request)
      .then((response) => {
        if (response.ok) {
          const copy = response.clone();
          caches.open(RUNTIME_CACHE).then(async (cache) => {
            await cache.put(event.request, copy);
            await trimCache(RUNTIME_CACHE, MAX_RUNTIME_ENTRIES);
          });
        }
        return response;
      })
      .catch(async () => {
        const cached = await caches.match(event.request);
        if (cached) return cached;
        if (event.request.mode === "navigate") {
          return (await caches.match(url.pathname)) || (await caches.match("/"));
        }
        return Response.error();
      }),
  );
});

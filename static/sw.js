// Cache-free Service Worker for Ladger PWA.
// Intentionally does NOT intercept fetch requests or cache HTML/JS bundles
// so cold starts on mobile never hang or hit stale/poisoned caches.

self.addEventListener("install", () => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.map((key) => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

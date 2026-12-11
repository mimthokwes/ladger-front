// Minimal, cache-safe Service Worker for Ladger PWA.
// Never caches HTML or /_app/* JS/CSS bundles so deploys never cause
// stale-chunk mismatches or MIME-error blank screens.

const OFFLINE_HTML = `<!doctype html>
<html lang="id">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Ladger</title>
  <style>
    :root { color-scheme: dark; }
    body {
      margin: 0;
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      background: #0A0A0A;
      color: #F5F6F5;
      font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      padding: 24px;
      box-sizing: border-box;
    }
    .card {
      width: 100%;
      max-width: 340px;
      border: 1px solid #222222;
      background: #121212;
      border-radius: 14px;
      padding: 24px;
      text-align: center;
    }
    h1 { margin: 0 0 8px; font-size: 16px; font-weight: 600; }
    p { margin: 0 0 18px; font-size: 13px; line-height: 1.5; color: #9A9F9E; }
    button {
      width: 100%;
      min-height: 44px;
      border: 0;
      border-radius: 10px;
      background: #89E900;
      color: #0A0A0A;
      font-size: 13px;
      font-weight: 600;
      cursor: pointer;
    }
  </style>
</head>
<body>
  <div class="card">
    <h1>Tidak dapat terhubung ke Ladger</h1>
    <p>Periksa koneksi internet kamu lalu coba muat ulang halaman ini.</p>
    <button type="button" onclick="window.location.reload()">Muat Ulang</button>
  </div>
</body>
</html>`;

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

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith("/api/")) return;

  // Only handle top-level page navigations with network-only + clean offline fallback.
  // All static chunks (/_app/*) go straight to browser HTTP cache + nginx immutable headers.
  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request).catch(
        () =>
          new Response(OFFLINE_HTML, {
            status: 503,
            headers: {
              "Content-Type": "text/html; charset=utf-8",
              "Cache-Control": "no-store",
            },
          })
      )
    );
  }
});

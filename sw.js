const CACHE_NAME = "paperchess-offline-v7.3.27";
const PIECE_SETS = ["cardinal", "cburnett", "kosal", "maestro"];
const PIECE_CODES = ["bB", "bK", "bN", "bP", "bQ", "bR", "wB", "wK", "wN", "wP", "wQ", "wR"];
const PIECE_URLS = PIECE_SETS.flatMap(set => PIECE_CODES.map(code => `/pieces/${set}/${code}.svg`));

const SHELL = [
  "/",
  "/index.html",
  "/styles.css",
  "/lines.js",
  "/flags.js",
  "/i18n.js",
  "/openings.js",
  "/games.js",
  "/scanner.js",
  "/app.js",
  "/engine/sf19/stockfish.js",
  "/engine/sf19/stockfish.wasm",
  "/manifest.webmanifest",
  "/icon-192.png",
  "/icon-512.png",
  "/icon-maskable-192.png",
  "/icon-maskable-512.png",
  ...PIECE_URLS
];

const SPA_ROUTES = new Set(["/", "/home", "/play", "/analyse", "/analyze", "/puzzles", "/learn", "/chess", "/minigames", "/community", "/news", "/download"]);

self.addEventListener("install", e => {
  e.waitUntil(
    caches.open(CACHE_NAME).then(cache =>
      Promise.allSettled(SHELL.map(url => cache.add(url)))
    ).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  const url = new URL(e.request.url);
  if (url.origin !== location.origin || url.pathname.startsWith("/api/") || url.pathname.startsWith("/ws")) return;

  // Network-first so fresh pushes land instantly, falling back cleanly to full offline cache
  e.respondWith(
    fetch(e.request)
      .then(res => {
        if (res.ok && res.type === "basic") {
          const copy = res.clone();
          caches.open(CACHE_NAME).then(c => c.put(e.request, copy)).catch(() => {});
        }
        return res;
      })
      .catch(async () => {
        const hit = await caches.match(e.request, { ignoreSearch: true });
        if (hit) return hit;
        // SPA navigation fallback (e.g. /home, /chess, /analyse offline!)
        const p = url.pathname.toLowerCase().replace(/\/+$/, "") || "/";
        if (e.request.mode === "navigate" || SPA_ROUTES.has(p)) {
          return (await caches.match("/index.html")) || (await caches.match("/"));
        }
        return new Response("Offline", { status: 503, statusText: "Offline" });
      })
  );
});

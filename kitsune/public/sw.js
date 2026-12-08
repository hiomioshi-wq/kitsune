// Kitsune offline support. The app shell is cached on install; pages and
// API answers you've already opened keep working without a connection.
const VERSION = "kitsune-v72";
const SHELL = [
  "/", "/index.html", "/css/app.css", "/css/premium.css", "/css/novels.css", "/icon.svg", "/manifest.webmanifest",
  // Keep the initial offline path available. Route modules and images are cached
  // on demand as the reader opens them instead of being downloaded on every install.
  "/js/main.js", "/js/util.js", "/js/store.js", "/js/palette.js", "/js/nowpill.js", "/js/profiles.js", "/js/themes.js", "/js/privacy.js", "/js/readers/audio.js",
  "/js/views/home.js", "/js/views/common.js", "/js/views/coverflow.js",
];
const LIBS = /^https:\/\/(cdnjs\.cloudflare\.com|fonts\.(googleapis|gstatic)\.com)\//;

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(SHELL.map((url) => new Request(new URL(url, location.origin), { cache: "reload" })))).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter((key) => key.startsWith("kitsune-") &&
      key !== VERSION && key !== "kitsune-api" && key !== "kitsune-share").map((key) => caches.delete(key)));
    if (keys.includes("kitsune-api")) {
      const api = await caches.open("kitsune-api");
      await Promise.all((await api.keys()).filter((req) => isBrowserRoute(new URL(req.url).pathname)).map((req) => api.delete(req)));
    }
    await self.clients.claim();
  })());
});

const isBrowserRoute = (path) => /^\/api\/browse(?:\/|$)/.test(path);

function fetchAndCache(event, cache, revalidate) {
  const req = event.request;
  let write;
  const network = (revalidate && req.mode !== "navigate" ? fetch(req, { cache: "no-cache" }) : fetch(req)).then((res) => {
    if ((res.ok || res.type === "opaque") && !/\bno-store\b/i.test(res.headers.get("Cache-Control") || "")) {
      const copy = res.clone();
      write = cache.then((c) => c.put(req, copy));
    }
    return res;
  });
  event.waitUntil(network.then(() => write).catch(() => {}));
  return network;
}

function networkFirst(event, cacheName, timeout = 0, revalidate = false) {
  const req = event.request;
  const cache = caches.open(cacheName);
  const network = fetchAndCache(event, cache, revalidate);
  let timer;
  const deadline = timeout && new Promise((_, reject) => {
    timer = setTimeout(() => reject(new Error("Network timeout")), timeout);
  });
  return (deadline ? Promise.race([network, deadline]) : network).catch(async () => {
    const c = await cache;
    const hit = await c.match(req, { ignoreSearch: req.mode === "navigate" });
    if (hit) return hit;
    if (req.mode === "navigate") return (await c.match("/index.html")) || Response.error();
    return network.catch(() => Response.error());
  }).finally(() => clearTimeout(timer));
}

function staleWhileRevalidate(event) {
  const cache = caches.open(VERSION);
  const network = fetchAndCache(event, cache, false);
  return cache.then((c) => c.match(event.request)).then((hit) => hit || network.catch(() => Response.error()));
}

// Files shared to Kitsune from a phone's Share menu: keep them briefly, then open the app.
async function receiveShare(req) {
  const form = await req.formData();
  const cache = await caches.open("kitsune-share");
  await Promise.all((await cache.keys()).map((k) => cache.delete(k)));
  let n = 0;
  for (const f of form.getAll("files")) {
    if (!(f instanceof File)) continue;
    await cache.put(`/shared/${n++}`, new Response(f, { headers: { "Content-Type": f.type || "application/octet-stream", "X-Name": encodeURIComponent(f.name) } }));
  }
  const link = form.get("url") || (String(form.get("text") || "").match(/https?:\/\/\S+/) || [])[0];
  if (link) await cache.put("/shared/link", new Response(String(link)));
  return Response.redirect("/#shared", 303);
}

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method === "POST" && new URL(req.url).pathname === "/share-target") { e.respondWith(receiveShare(req)); return; }
  if (req.method !== "GET" || req.cache === "no-store" || req.headers.has("Range")) return;
  const url = new URL(req.url);
  if (url.origin === location.origin) {
    if (isBrowserRoute(url.pathname) || url.pathname.startsWith("/api/library") || url.pathname.startsWith("/api/proxy")) return;
    // Large books and pages are saved directly into the library.
    if (/\/api\/(ia\/[^/]+\/page|books\/\d+\/(epub|text))/.test(url.pathname)) return;
    if (url.pathname.startsWith("/api/")) {
      if (req.mode !== "navigate") e.respondWith(networkFirst(e, "kitsune-api"));
      return;
    }
    if (req.mode === "navigate") { e.respondWith(networkFirst(e, VERSION, 4000)); return; }
    if (/^\/(js|css)\//.test(url.pathname)) { e.respondWith(networkFirst(e, VERSION, 12000, true)); return; }
    e.respondWith(staleWhileRevalidate(e));
    return;
  }
  if (LIBS.test(req.url)) e.respondWith(staleWhileRevalidate(e));
});

// Kitsune offline support. The app shell is cached on install; pages and
// API answers you've already opened keep working without a connection.
const VERSION = "kitsune-v736";
const SHELL = [
  "/", "/index.html", "/offline.html", "/nojs.html", "/terms.html", "/dmca.html", "/removed-stations.json", "/css/nojs.css", "/css/lite.css", "/css/app.css", "/css/overhaul.css", "/css/suites.css", "/css/v2.css", "/css/a11y.css", "/css/ui-features.css", "/css/profiles.css", "/css/v2-master.css", "/icon.svg", "/icon-monochrome.svg", "/favicon.ico", "/favicon-16x16.png", "/favicon-32x32.png", "/apple-touch-icon.png", "/icon-96.png", "/icon-192.png", "/icon-512.png", "/icon-maskable-192.png", "/icon-maskable-512.png", "/safari-pinned-tab.svg", "/browserconfig.xml", "/opensearch.xml", "/manifest.webmanifest",
  "/js/lite.js", "/js/main.js", "/js/tos-gate.js", "/js/copyright-guard.js", "/js/v2-shell.js", "/js/ui-studio.js", "/js/ui-extras.js", "/js/util.js", "/js/store.js", "/js/palette.js", "/js/nowpill.js", "/js/profiles.js", "/js/profile-ui.js", "/js/membership.js",
  "/js/themes.js", "/js/themepicker.js", "/js/a11y.js", "/js/privacy.js", "/js/plus/shell.js", "/js/recall.js",
  "/js/readers/audio.js", "/js/views/home.js", "/js/views/common.js",
];
const STATIC_CACHE = "kitsune-static";
const LIBS = /^https:\/\/(cdnjs\.cloudflare\.com|fonts\.(googleapis|gstatic)\.com)\//;

self.addEventListener("install", (e) => {
  e.waitUntil((async () => {
    const cache = await caches.open(VERSION);
    await Promise.allSettled(SHELL.map((url) => cache.add(new Request(new URL(url, location.origin)))));
    // Feature modules and artwork are cached by the fetch handler on first use.
    await self.skipWaiting();
  })());
});
self.addEventListener("activate", (e) => {
  e.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter((key) => key.startsWith("kitsune-") &&
      key !== VERSION && key !== STATIC_CACHE && key !== "kitsune-api" && key !== "kitsune-share").map((key) => caches.delete(key)));
    if (keys.includes("kitsune-api")) {
      const api = await caches.open("kitsune-api");
      await Promise.all((await api.keys()).filter((req) => isBrowserRoute(new URL(req.url).pathname)).map((req) => api.delete(req)));
    }
    await self.clients.claim();
  })());
});

const isBrowserRoute = (path) => /^\/api\/(browse|search)(?:\/|$)/.test(path);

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
  return (deadline ? Promise.race([network, deadline]) : network).then((response) => {
    if (response.status < 500) return response;
    throw new Error("Server unavailable");
  }).catch(async () => {
    const c = await cache;
    const hit = await c.match(req, { ignoreSearch: req.mode === "navigate" });
    if (hit) return hit;
    const url = new URL(req.url);
    if (revalidate && /^\/(js|css)\//.test(url.pathname) && /^\?v=\d+$/.test(url.search)) {
      const asset = await c.match(url.pathname);
      if (asset) return asset;
    }
    if (req.mode === "navigate") {
      if (url.pathname === "/" || url.pathname === "/index.html") {
        const shell = await c.match("/index.html");
        if (shell) return shell;
      }
      const offline = await c.match("/offline.html");
      if (offline) return offline;
      const shell = await c.match("/index.html");
      if (shell) return shell;
    }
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
  const id = `${Date.now()}-${crypto.randomUUID()}`;
  const prefix = `/shared/${id}/`;
  const written = [];
  const put = async (name, response) => {
    const key = new URL(prefix + name, location.origin).href;
    await cache.put(key, response);
    written.push(key);
  };
  try {
    let n = 0;
    for (const file of form.getAll("files")) {
      if (!(file instanceof File)) continue;
      await put(String(n++), new Response(file, { headers: {
        "Content-Type": file.type || "application/octet-stream",
        "X-Name": encodeURIComponent(file.name),
      } }));
    }
    const link = form.get("url") || (String(form.get("text") || "").match(/https?:\/\/\S+/) || [])[0];
    if (link) await put("link", new Response(String(link)));
  } catch (error) {
    await Promise.allSettled(written.map((key) => cache.delete(key)));
    throw error;
  }
  const cutoff = Date.now() - 86400_000;
  try {
    const keys = await cache.keys();
    await Promise.allSettled(keys.filter((key) => {
      const match = new URL(key.url).pathname.match(/^\/shared\/(\d+)-[a-f0-9-]+\//i);
      return match && Number(match[1]) < cutoff;
    }).map((key) => cache.delete(key)));
  } catch {}
  return Response.redirect(new URL(`/#shared/${id}`, location.origin), 303);
}

self.addEventListener("fetch", (e) => {
  const req = e.request;
  const url = new URL(req.url);
  if (req.method === "POST" && url.pathname === "/share-target") {
    if (url.origin !== location.origin || req.headers.get("sec-fetch-site") === "cross-site") {
      e.respondWith(new Response("Forbidden", { status: 403 }));
      return;
    }
    e.respondWith(receiveShare(req).catch(() => new Response("Kitsune could not save this share. Try sharing it again.", { status: 503 })));
    return;
  }
  if (req.method !== "GET" || req.cache === "no-store" || req.headers.has("Range")) return;
  if (url.origin === location.origin) {
    if (isBrowserRoute(url.pathname) || url.pathname.startsWith("/api/library") || url.pathname.startsWith("/api/proxy")) return;
    // Large books and pages are saved directly into the library.
    if (/\/api\/(ia\/[^/]+\/page|books\/\d+\/(epub|text))/.test(url.pathname)) return;
    if (url.pathname.startsWith("/api/")) {
      if (req.mode !== "navigate") e.respondWith(networkFirst(e, "kitsune-api"));
      return;
    }
    if (req.mode === "navigate") { e.respondWith(networkFirst(e, VERSION, 4000)); return; }
    if (url.pathname === "/originals/lore-data.json") { e.respondWith(networkFirst(e, VERSION, 12000, true)); return; }
    if (/^\/(originals|sample)\//.test(url.pathname)) { e.respondWith(networkFirst(e, STATIC_CACHE, 4000, true)); return; }
    if (/^\/(js|css)\//.test(url.pathname)) {
      if (/^\?v=\d+$/.test(url.search)) return;
      e.respondWith(staleWhileRevalidate(e));
      return;
    }
    e.respondWith(staleWhileRevalidate(e));
    return;
  }
  if (LIBS.test(req.url)) e.respondWith(staleWhileRevalidate(e));
});

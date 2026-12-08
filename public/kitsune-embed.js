// Kitsune Embed SDK — lightweight helper for embedding & controlling Kitsune iframes.
// Usage:
//   <script src="https://your-kitsune-host/kitsune-embed.js"></script>
//   const k = KitsuneEmbed.mount("#container", { route: "books", chrome: "minimal", autoResize: true });
(function (global) {
  var scriptOrigin = "";
  try {
    if (document.currentScript && document.currentScript.src) {
      scriptOrigin = new URL(document.currentScript.src).origin;
    }
  } catch (e) {}

  function buildUrl(opts) {
    var base = opts.baseUrl || scriptOrigin || location.origin;
    var u = new URL("/", base);
    u.searchParams.set("embed", "1");
    if (opts.chrome) u.searchParams.set("chrome", opts.chrome);
    if (opts.theme) u.searchParams.set("theme", opts.theme);
    if (opts.accent) u.searchParams.set("accent", opts.accent);
    if (opts.locked) u.searchParams.set("locked", "1");
    if (opts.hide && opts.hide.length) u.searchParams.set("hide", [].concat(opts.hide).join(","));
    u.hash = "#" + String(opts.route || "home").replace(/^#/, "");
    return u.toString();
  }

  function mount(target, options) {
    var opts = Object.assign({ route: "home", chrome: "minimal", width: "100%", height: "640px", autoResize: true, allowFullscreen: true }, options || {});
    var el = typeof target === "string" ? document.querySelector(target) : target;
    if (!el) throw new Error("KitsuneEmbed: target element not found.");

    var url = buildUrl(opts);
    var origin = new URL(url).origin;
    var iframe = document.createElement("iframe");
    iframe.src = url;
    iframe.title = opts.title || "Kitsune";
    iframe.style.width = opts.width;
    iframe.style.height = typeof opts.height === "number" ? opts.height + "px" : opts.height;
    iframe.style.border = "0";
    iframe.style.borderRadius = opts.borderRadius != null ? opts.borderRadius : "12px";
    iframe.style.display = "block";
    iframe.style.maxWidth = "100%";
    iframe.loading = "lazy";
    if (opts.allowFullscreen) {
      iframe.allow = "fullscreen; autoplay; clipboard-write";
      iframe.allowFullscreen = true;
    }

    function send(type, payload) {
      if (!iframe.contentWindow) return;
      iframe.contentWindow.postMessage(Object.assign({ target: "kitsune", type: type }, payload || {}), origin);
    }

    function onMessage(e) {
      if (e.source !== iframe.contentWindow || !e.data || e.data.source !== "kitsune") return;
      var d = e.data;
      if (opts.autoResize && d.type === "kitsune:resize" && d.height) {
        iframe.style.height = d.height + "px";
      }
      if (d.type === "kitsune:ready" && opts.onReady) opts.onReady(d);
      else if (d.type === "kitsune:route" && opts.onRoute) opts.onRoute(d);
      else if (d.type === "kitsune:reader" && opts.onReader) opts.onReader(d);
      else if (d.type === "kitsune:finished" && opts.onFinished) opts.onFinished(d);
      else if (d.type === "kitsune:toast" && opts.onToast) opts.onToast(d);
      else if (d.type === "kitsune:progress" && opts.onProgress) opts.onProgress(d);
      if (opts.onEvent) opts.onEvent(d);
    }

    window.addEventListener("message", onMessage);
    el.appendChild(iframe);

    return {
      iframe: iframe,
      navigate: function (hash) { send("kitsune:navigate", { hash: hash }); },
      setTheme: function (theme, accent) { send("kitsune:theme", { theme: theme, accent: accent }); },
      setChrome: function (chrome) { send("kitsune:chrome", { chrome: chrome }); },
      search: function (query) { send("kitsune:search", { query: query }); },
      back: function () { send("kitsune:back"); },
      forward: function () { send("kitsune:forward"); },
      closeReader: function () { send("kitsune:closeReader"); },
      getProgress: function () { send("kitsune:getProgress"); },
      ping: function () { send("kitsune:ping"); },
      destroy: function () { window.removeEventListener("message", onMessage); iframe.remove(); }
    };
  }

  global.KitsuneEmbed = { mount: mount, buildUrl: buildUrl };
})(typeof window !== "undefined" ? window : globalThis);

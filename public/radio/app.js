// Kitsune Radio — Live Internet Radio Deck (Radio Browser API + Favorites + Sleep Timer)
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

const GENRES = [
  "🌍 Global", "Favorites",
  "lofi", "jazz", "ambient", "classical", "chillhop", "synthwave", "piano", "rock", "electronic", "news",
  "🇺🇸 USA", "🇬🇧 UK", "🇯🇵 Japan", "🇫🇷 France", "🇩🇪 Germany", "🇨🇦 Canada", "🇦🇺 Australia",
  "🇧🇷 Brazil", "🇰🇷 Korea", "🇮🇹 Italy", "🇪🇸 Spain", "🇳🇱 Netherlands", "🇸🇪 Sweden", "🇮🇳 India", "🇲🇽 Mexico",
];

const COUNTRY_CODES = {
  "🇺🇸 USA": "US", "🇬🇧 UK": "GB", "🇯🇵 Japan": "JP", "🇫🇷 France": "FR",
  "🇩🇪 Germany": "DE", "🇨🇦 Canada": "CA", "🇦🇺 Australia": "AU", "🇧🇷 Brazil": "BR",
  "🇰🇷 Korea": "KR", "🇮🇹 Italy": "IT", "🇪🇸 Spain": "ES", "🇳🇱 Netherlands": "NL",
  "🇸🇪 Sweden": "SE", "🇮🇳 India": "IN", "🇲🇽 Mexico": "MX",
};

// Curated real live stations from around the world (merged with live Radio Browser API feeds)
const GLOBAL_STATIONS = [
  // USA
  { id: "us-kexp", name: "KEXP 90.3 Seattle", url: "https://kexp-mp3-128.streamguys1.com/kexp128.mp3", country: "USA · Seattle", tags: "indie · alt · live", bitrate: "128k" },
  { id: "us-npr", name: "NPR Live Stream", url: "https://npr-ice.streamguys1.com/live.mp3", country: "USA", tags: "news · culture · public", bitrate: "LIVE" },
  { id: "us-somafm-groove", name: "SomaFM: Groove Salad", url: "https://ice1.somafm.com/groovesalad-128-mp3", country: "USA · San Francisco", tags: "ambient · downtempo", bitrate: "128k" },
  { id: "us-somafm-drone", name: "SomaFM: Drone Zone", url: "https://ice1.somafm.com/dronezone-128-mp3", country: "USA · San Francisco", tags: "ambient · space · focus", bitrate: "128k" },
  { id: "us-somafm-defcon", name: "SomaFM: DEF CON Radio", url: "https://ice1.somafm.com/defcon-128-mp3", country: "USA · San Francisco", tags: "electronic · hacking", bitrate: "128k" },
  { id: "us-paradise", name: "Radio Paradise (Main Mix)", url: "https://stream.radioparadise.com/mp3-192", country: "USA · California", tags: "eclectic · rock · listener-supported", bitrate: "192k" },
  // UK & Europe
  { id: "uk-bbc-ws", name: "BBC World Service", url: "https://stream.live.vc.bbcmedia.co.uk/bbc_world_service", country: "UK · London", tags: "global news · world", bitrate: "LIVE" },
  { id: "uk-nts1", name: "NTS Radio 1", url: "https://stream-relay-geo.ntslive.net/stream", country: "UK · London", tags: "underground · eclectic", bitrate: "LIVE" },
  { id: "uk-nts2", name: "NTS Radio 2", url: "https://stream-relay-geo.ntslive.net/stream2", country: "UK · London", tags: "ambient · experimental", bitrate: "LIVE" },
  { id: "fr-fip", name: "FIP (Radio France)", url: "https://icecast.radiofrance.fr/fip-midfi.mp3", country: "France · Paris", tags: "jazz · eclectic · curated", bitrate: "128k" },
  // Australia
  { id: "au-triplej", name: "ABC triple j", url: "https://live-radio01.mediahubaustralia.com/2TJW/mp3/", country: "Australia", tags: "triple j · youth · alt", bitrate: "LIVE" },
  { id: "au-sbschill", name: "SBS Chill", url: "https://sbs-ice.streamguys1.com/sbschill-sbs-web", country: "Australia", tags: "chill · downtempo · ambient", bitrate: "LIVE" },
  // Japan
  { id: "jp-asia-dream", name: "J-Pop Sakura (Asia Dream)", url: "https://cast1.torontocast.com:2170/stream", country: "Japan", tags: "j-pop · tokyo · nostalgic", bitrate: "128k" },
  { id: "jp-jpop-power", name: "J-Pop Powerplay", url: "https://kathy.torontocast.com:3560/stream", country: "Japan", tags: "j-pop · hits", bitrate: "128k" },
  // More SomaFM
  { id: "us-somafm-lush", name: "SomaFM: Lush", url: "https://ice1.somafm.com/lush-128-mp3", country: "USA", tags: "mellow · vocals · electronic", bitrate: "128k" },
  { id: "us-somafm-secret", name: "SomaFM: Secret Agent", url: "https://ice1.somafm.com/secretagent-128-mp3", country: "USA", tags: "lounge · spy · jazz", bitrate: "128k" },
  { id: "us-somafm-space", name: "SomaFM: Space Station Soma", url: "https://ice1.somafm.com/spacestation-128-mp3", country: "USA", tags: "ambient · electronica", bitrate: "128k" },
  { id: "us-somafm-deepspace", name: "SomaFM: Deep Space One", url: "https://ice1.somafm.com/deepspaceone-128-mp3", country: "USA", tags: "deep ambient · space", bitrate: "128k" },
  { id: "us-somafm-beats", name: "SomaFM: Beat Blender", url: "https://ice1.somafm.com/beatblender-128-mp3", country: "USA", tags: "deep house · downtempo", bitrate: "128k" },
  { id: "us-somafm-vapor", name: "SomaFM: Vaporwaves", url: "https://ice1.somafm.com/vaporwaves-128-mp3", country: "USA", tags: "vaporwave · retro", bitrate: "128k" },
  { id: "us-somafm-synphaera", name: "SomaFM: Synphaera Radio", url: "https://ice1.somafm.com/synphaera-128-mp3", country: "USA", tags: "space music · synth", bitrate: "128k" },
  { id: "us-somafm-thistle", name: "SomaFM: ThistleRadio", url: "https://ice1.somafm.com/thistle-128-mp3", country: "USA", tags: "celtic · folk", bitrate: "128k" },
  { id: "us-somafm-fluid", name: "SomaFM: Fluid", url: "https://ice1.somafm.com/fluid-128-mp3", country: "USA", tags: "instrumental · hip-hop", bitrate: "128k" },
  { id: "us-somafm-illstreet", name: "SomaFM: Illinois Street Lounge", url: "https://ice1.somafm.com/illstreet-128-mp3", country: "USA", tags: "lounge · exotica", bitrate: "128k" },
  // Radio Paradise Mixes
  { id: "us-rp-mellow", name: "Radio Paradise (Mellow Mix)", url: "https://stream.radioparadise.com/mellow-192", country: "USA · California", tags: "mellow · acoustic", bitrate: "192k" },
  { id: "us-rp-rock", name: "Radio Paradise (Rock Mix)", url: "https://stream.radioparadise.com/rock-192", country: "USA · California", tags: "rock · classic", bitrate: "192k" },
  { id: "us-rp-world", name: "Radio Paradise (World/Etc)", url: "https://stream.radioparadise.com/world-etc-192", country: "USA · California", tags: "world · global", bitrate: "192k" },
  // Public & Iconic US Stations
  { id: "us-kcrw", name: "KCRW Live 89.9 LA", url: "https://kcrw.streamguys1.com/kcrw_192k_mp3_on_air", country: "USA · Los Angeles", tags: "eclectic · public · music", bitrate: "192k" },
  { id: "us-kcrw-e24", name: "KCRW Eclectic 24", url: "https://kcrw.streamguys1.com/kcrw_192k_mp3_e24", country: "USA · Los Angeles", tags: "24/7 music · indie", bitrate: "192k" },
  { id: "us-wxpn", name: "WXPN 88.5 Philadelphia", url: "https://wxpnhi.xpn.org/xpnhi", country: "USA · Philadelphia", tags: "indie · alt · public", bitrate: "LIVE" },
  { id: "us-wnyc", name: "WNYC 93.9 FM NYC", url: "https://fm939.wnyc.org/wnycfm", country: "USA · New York", tags: "public · news · culture", bitrate: "LIVE" },
  { id: "us-kqed", name: "KQED 88.5 San Francisco", url: "https://streams.kqed.org/kqedradio", country: "USA · San Francisco", tags: "public · news · bay area", bitrate: "LIVE" },
  { id: "us-jazz24", name: "Jazz24 (Seattle)", url: "https://live.wostreaming.net/direct/ppm-jazz24mp3-ibc1", country: "USA · Seattle", tags: "jazz · live · 24/7", bitrate: "LIVE" },
  // Europe Public Radio
  { id: "fr-musique", name: "France Musique", url: "https://icecast.radiofrance.fr/francemusique-midfi.mp3", country: "France · Paris", tags: "classical · jazz · live", bitrate: "128k" },
  { id: "fr-culture", name: "France Culture", url: "https://icecast.radiofrance.fr/franceculture-midfi.mp3", country: "France · Paris", tags: "culture · ideas · talk", bitrate: "128k" },
  { id: "fr-fip-jazz", name: "FIP Jazz", url: "https://icecast.radiofrance.fr/fipjazz-midfi.mp3", country: "France · Paris", tags: "jazz · curated", bitrate: "128k" },
  { id: "fr-fip-electro", name: "FIP Electro", url: "https://icecast.radiofrance.fr/fipelectro-midfi.mp3", country: "France · Paris", tags: "electronic · downtempo", bitrate: "128k" },
  { id: "uk-bbc-r1", name: "BBC Radio 1", url: "https://stream.live.vc.bbcmedia.co.uk/bbc_radio_one", country: "UK · London", tags: "pop · hits · live", bitrate: "LIVE" },
  { id: "uk-bbc-r2", name: "BBC Radio 2", url: "https://stream.live.vc.bbcmedia.co.uk/bbc_radio_two", country: "UK · London", tags: "classic · eclectic", bitrate: "LIVE" },
  { id: "uk-bbc-6", name: "BBC Radio 6 Music", url: "https://stream.live.vc.bbcmedia.co.uk/bbc_6music", country: "UK · London", tags: "alt · indie · curated", bitrate: "LIVE" },
  { id: "de-dlf", name: "Deutschlandfunk", url: "https://st01.sslstream.dlf.de/dlf/01/128/mp3/stream.mp3", country: "Germany", tags: "public · news · culture", bitrate: "128k" },
  { id: "ch-swiss-jazz", name: "Radio Swiss Jazz", url: "https://stream.srg-ssr.ch/m/rsj/mp3_128", country: "Switzerland", tags: "jazz · smooth · classic", bitrate: "128k" },
  { id: "ch-swiss-classic", name: "Radio Swiss Classic", url: "https://stream.srg-ssr.ch/m/rsc_de/mp3_128", country: "Switzerland", tags: "classical · symphony", bitrate: "128k" },
  // Canada
  { id: "ca-cbc1", name: "CBC Radio One Toronto", url: "https://playerservices.streamtheworld.com/api/livestream-redirect/CBLA_FM_SC", country: "Canada · Toronto", tags: "public · news · culture", bitrate: "LIVE" },
  { id: "ca-cbc-music", name: "CBC Music", url: "https://playerservices.streamtheworld.com/api/livestream-redirect/CBCL_FM_SC", country: "Canada", tags: "indie · canadian · music", bitrate: "LIVE" },
];

// Curated real Australian radio stations (live Radio Browser search merges with these)
const AU_STATIONS = [
  { id: "au-triplej", name: "ABC triple j", url: "https://live-radio01.mediahubaustralia.com/2TJW/mp3/", country: "Australia", tags: "triple j · youth · alt", bitrate: "LIVE" },
  { id: "au-doublej", name: "ABC Double J", url: "https://live-radio01.mediahubaustralia.com/DJDW/mp3/", country: "Australia", tags: "double j · indie · classic", bitrate: "LIVE" },
  { id: "au-classic", name: "ABC Classic", url: "https://live-radio01.mediahubaustralia.com/2FMW/mp3/", country: "Australia", tags: "classical · symphony", bitrate: "LIVE" },
  { id: "au-rn", name: "ABC Radio National (RN)", url: "https://live-radio01.mediahubaustralia.com/2RNW/mp3/", country: "Australia", tags: "culture · talks · news", bitrate: "LIVE" },
  { id: "au-news", name: "ABC NewsRadio", url: "https://live-radio01.mediahubaustralia.com/PBW/mp3/", country: "Australia", tags: "news · live australia", bitrate: "LIVE" },
  { id: "au-sbschill", name: "SBS Chill", url: "https://sbs-ice.streamguys1.com/sbschill-sbs-web", country: "Australia", tags: "chill · downtempo · ambient", bitrate: "LIVE" },
  { id: "au-fbi", name: "FBi Radio 94.5 Sydney", url: "https://streamer.fbiradio.com/fbi.mp3", country: "Australia · Sydney", tags: "community · sydney · indie", bitrate: "LIVE" },
  { id: "au-pbs", name: "PBS 106.7 Melbourne", url: "https://playerservices.streamtheworld.com/api/livestream-redirect/PBSFM_SC", country: "Australia · Melbourne", tags: "community · melbourne · jazz", bitrate: "LIVE" },
  { id: "au-3rrr", name: "Triple R (3RRR) 102.7", url: "https://ondemand.rrr.org.au/stream/ws-hq.m3u", country: "Australia · Melbourne", tags: "community · melbourne · rock", bitrate: "M3U" },
];
const store = {
  get(k, fb) { try { const v = localStorage.getItem(`kitsuneRadio.${k}`); return v ? JSON.parse(v) : fb; } catch { return fb; } },
  set(k, v) { try { localStorage.setItem(`kitsuneRadio.${k}`, JSON.stringify(v)); } catch {} },
};

const state = {
  favs: store.get("favs", []),
  stations: [],
  activeIdx: -1,
  genre: "🌍 Global",
  playing: false,
  sleepTimer: 0,
  vuInt: 0,
};

const audio = $("#radio-audio");
audio.volume = 0.75;

function toast(msg) {
  const el = $("#toast"); el.textContent = msg; el.hidden = false;
  clearTimeout(toast._t); toast._t = setTimeout(() => { el.hidden = true; }, 2200);
}

function buildVu() {
  $("#vu-bars").innerHTML = Array.from({ length: 24 }, () => `<div class="vu-bar"></div>`).join("");
}

function syncVu() {
  clearInterval(state.vuInt);
  const bars = $$(".vu-bar");
  if (!state.playing) {
    bars.forEach((b) => { b.style.height = "6px"; b.style.opacity = "0.35"; });
    return;
  }
  state.vuInt = setInterval(() => {
    bars.forEach((b) => {
      b.style.height = `${6 + Math.floor(Math.random() * 22)}px`;
      b.style.opacity = "0.9";
    });
  }, 150);
}

function renderGenres() {
  $("#genre-row").innerHTML = GENRES.map((g) =>
    `<button class="genre-chip ${state.genre === g ? "active" : ""}" data-g="${esc(g)}" type="button">${g === "Favorites" ? "★ Favorites" : (/^[\p{Extended_Pictographic}]/u.test(g) ? g : g.charAt(0).toUpperCase() + g.slice(1))}</button>`
  ).join("");
  $$("[data-g]").forEach((b) => b.onclick = () => {
    state.genre = b.dataset.g;
    renderGenres();
    if (state.genre === "Favorites") { state.stations = [...state.favs]; renderStations(); }
    else if (state.genre === "🌍 Global") loadGlobalStations();
    else if (state.genre === "🇦🇺 Australia") loadAustraliaStations();
    else if (COUNTRY_CODES[state.genre]) fetchCountryStations(COUNTRY_CODES[state.genre], state.genre);
    else fetchStations(state.genre);
  });
}

async function fetchCountryStations(code, label) {
  const listEl = $("#station-list");
  listEl.innerHTML = `<div style="padding:28px;text-align:center;color:var(--ink-soft)">Tuning into live ${esc(label)} stations…</div>`;
  const apiUrl = `https://de1.api.radio-browser.info/json/stations/bycountrycodeexact/${code}?limit=120&order=votes&reverse=true&hidebroken=true`;
  try {
    let data = null;
    try { const r = await fetch(apiUrl); if (r.ok) data = await r.json(); } catch {}
    if (!data) {
      const px = await fetch(`/api/browse?url=${encodeURIComponent(apiUrl)}`);
      if (px.ok) { const w = await px.json(); if (w.text) data = JSON.parse(w.text); }
    }
    state.stations = (Array.isArray(data) ? data : []).filter((s) => s.url_resolved || s.url).map((s) => ({
      id: s.stationuuid || s.url,
      name: (s.name || "Live Station").trim(),
      url: s.url_resolved || s.url,
      country: s.state ? `${s.country || label} · ${s.state}` : (s.country || label),
      tags: (s.tags || code).split(",").slice(0, 2).join(" · "),
      bitrate: s.bitrate ? `${s.bitrate}k` : "LIVE",
    }));
    renderStations();
  } catch {
    listEl.innerHTML = `<div style="padding:28px;text-align:center;color:var(--ink-soft)">Couldn't reach Radio Browser right now.</div>`;
  }
}

async function loadGlobalStations() {
  state.stations = [...GLOBAL_STATIONS];
  renderStations();
  const apiUrl = "https://de1.api.radio-browser.info/json/stations/topvote/200?hidebroken=true";
  try {
    let data = null;
    try { const r = await fetch(apiUrl); if (r.ok) data = await r.json(); } catch {}
    if (!data) {
      const px = await fetch(`/api/browse?url=${encodeURIComponent(apiUrl)}`);
      if (px.ok) { const w = await px.json(); if (w.text) data = JSON.parse(w.text); }
    }
    if (Array.isArray(data) && state.genre === "🌍 Global") {
      const seen = new Set(state.stations.map((s) => s.url));
      for (const s of data) {
        const u = s.url_resolved || s.url;
        if (!u || seen.has(u)) continue;
        seen.add(u);
        state.stations.push({
          id: s.stationuuid || u,
          name: (s.name || "Live Station").trim(),
          url: u,
          country: s.country || "Global",
          tags: (s.tags || "world").split(",").slice(0, 2).join(" · "),
          bitrate: s.bitrate ? `${s.bitrate}k` : "LIVE",
        });
      }
      renderStations();
    }
  } catch {}
}

async function loadAustraliaStations() {
  state.stations = [...AU_STATIONS];
  renderStations();
  // Also merge live Australian stations from Radio Browser API
  const apiUrl = "https://de1.api.radio-browser.info/json/stations/bycountrycodeexact/AU?limit=60&order=votes&reverse=true&hidebroken=true";
  try {
    let data = null;
    try { const r = await fetch(apiUrl); if (r.ok) data = await r.json(); } catch {}
    if (!data) {
      const px = await fetch(`/api/browse?url=${encodeURIComponent(apiUrl)}`);
      if (px.ok) { const w = await px.json(); if (w.text) data = JSON.parse(w.text); }
    }
    if (Array.isArray(data) && state.genre === "🇦🇺 Australia") {
      const seen = new Set(state.stations.map((s) => s.url));
      for (const s of data) {
        const u = s.url_resolved || s.url;
        if (!u || seen.has(u)) continue;
        seen.add(u);
        state.stations.push({
          id: s.stationuuid || u,
          name: (s.name || "Australian Station").trim(),
          url: u,
          country: s.state ? `Australia · ${s.state}` : "Australia",
          tags: (s.tags || "australia").split(",").slice(0, 2).join(" · "),
          bitrate: s.bitrate ? `${s.bitrate}k` : "LIVE",
        });
      }
      renderStations();
    }
  } catch {}
}

function downloadM3u(stations, filename = "kitsune-radio.m3u") {
  if (!stations.length) { toast("No stations to export"); return; }
  const lines = ["#EXTM3U"];
  for (const s of stations) {
    lines.push(`#EXTINF:-1,${s.name} (${s.country})`);
    lines.push(s.url);
  }
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([lines.join("\n") + "\n"], { type: "audio/x-mpegurl;charset=utf-8" }));
  a.download = filename;
  a.click();
  URL.revokeObjectURL(a.href);
  toast(`Saved ${filename} for VLC`);
}

async function fetchStations(query) {
  const listEl = $("#station-list");
  listEl.innerHTML = `<div style="padding:28px;text-align:center;color:var(--ink-soft)">Tuning into “${esc(query)}” stations…</div>`;
  const apiUrl = `https://de1.api.radio-browser.info/json/stations/search?tag=${encodeURIComponent(query)}&limit=150&order=votes&reverse=true&hidebroken=true`;
  try {
    let data = null;
    try {
      const r = await fetch(apiUrl);
      if (r.ok) data = await r.json();
    } catch {}
    if (!data) {
      const px = await fetch(`/api/browse?url=${encodeURIComponent(apiUrl)}`);
      if (px.ok) {
        const w = await px.json();
        if (w.text) { try { data = JSON.parse(w.text); } catch {} }
      }
    }
    state.stations = (Array.isArray(data) ? data : []).filter((s) => s.url_resolved || s.url).map((s) => ({
      id: s.stationuuid || s.url,
      name: (s.name || "Untitled Station").trim(),
      url: s.url_resolved || s.url,
      country: s.country || "Global",
      tags: (s.tags || query).split(",").slice(0, 2).join(" · "),
      bitrate: s.bitrate ? `${s.bitrate}k` : "LIVE",
    }));
    renderStations();
  } catch {
    listEl.innerHTML = `<div style="padding:28px;text-align:center;color:var(--ink-soft)">Couldn't reach Radio Browser right now. Try again shortly.</div>`;
  }
}

function renderStations() {
  const listEl = $("#station-list");
  if (!state.stations.length) {
    listEl.innerHTML = `<div style="padding:28px;text-align:center;color:var(--ink-soft)">${state.genre === "Favorites" ? "No favorite stations saved yet. Click ☆ on any playing station!" : "No stations found for that search."}</div>`;
    return;
  }
  const curId = state.stations[state.activeIdx]?.id;
  listEl.innerHTML = state.stations.map((s, i) => `
    <button class="st-row ${s.id === curId ? "active" : ""}" data-si="${i}" type="button">
      <div style="min-width:0">
        <strong>${esc(s.name)}</strong>
        <span>${esc(s.country)}${s.tags ? ` · ${esc(s.tags)}` : ""}</span>
      </div>
      <div class="st-meta">${esc(s.bitrate)}</div>
    </button>
  `).join("");
  $$("[data-si]", listEl).forEach((b) => b.onclick = () => playStation(Number(b.dataset.si)));
}

function playStation(idx) {
  const s = state.stations[idx];
  if (!s) return;
  state.activeIdx = idx;
  $("#np-title").textContent = s.name;
  $("#np-meta").textContent = `${s.country} · ${s.tags || "Live Stream"}`;
  $("#vinyl-tag").textContent = s.bitrate;
  $("#fav-btn").textContent = state.favs.some((f) => f.id === s.id) ? "★" : "☆";
  audio.src = s.url;
  audio.play().then(() => {
    state.playing = true;
    syncDeck();
  }).catch(() => {
    state.playing = false;
    syncDeck();
    toast("Stream unavailable — try another station");
  });
  renderStations();
}

function syncDeck() {
  $("#vinyl").classList.toggle("spinning", state.playing);
  $("#play-btn").textContent = state.playing ? "⏸" : "▶";
  $("#live-status").textContent = state.playing ? "ON AIR" : "PAUSED";
  $("#live-status").classList.toggle("on", state.playing);
  syncVu();
}

function wire() {
  buildVu();
  renderGenres();
  loadGlobalStations();

  // VLC & .m3u playlist controls
  $("#vlc-open-btn").onclick = () => {
    const s = state.stations[state.activeIdx];
    if (!s) { toast("Pick a station first"); return; }
    location.href = `vlc://${s.url}`;
    toast(`Opening ${s.name} in VLC…`);
  };
  $("#m3u-one-btn").onclick = () => {
    const s = state.stations[state.activeIdx];
    if (!s) { toast("Pick a station first"); return; }
    downloadM3u([s], `${s.name.toLowerCase().replace(/[^a-z0-9]+/g, "-") || "station"}.m3u`);
  };
  $("#copy-url-btn").onclick = () => {
    const s = state.stations[state.activeIdx];
    if (!s) { toast("Pick a station first"); return; }
    navigator.clipboard?.writeText(s.url);
    toast("Stream URL copied — paste in VLC (⌘N / Ctrl+N)");
  };
  $("#export-all-m3u-btn").onclick = () => {
    const slug = (state.genre || "stations").toLowerCase().replace(/[^a-z0-9]+/g, "-") || "stations";
    downloadM3u(state.stations, `kitsune-radio-${slug}.m3u`);
  };

  $("#play-btn").onclick = () => {
    if (!audio.src && state.stations.length) { playStation(0); return; }
    if (audio.paused) audio.play().then(() => { state.playing = true; syncDeck(); }).catch(() => {});
    else { audio.pause(); state.playing = false; syncDeck(); }
  };
  $("#prev-btn").onclick = () => {
    if (!state.stations.length) return;
    playStation((state.activeIdx - 1 + state.stations.length) % state.stations.length);
  };
  $("#next-btn").onclick = () => {
    if (!state.stations.length) return;
    playStation((state.activeIdx + 1) % state.stations.length);
  };
  $("#fav-btn").onclick = () => {
    const s = state.stations[state.activeIdx];
    if (!s) return;
    const i = state.favs.findIndex((f) => f.id === s.id);
    if (i >= 0) { state.favs.splice(i, 1); toast("Removed from favorites"); }
    else { state.favs.push(s); toast("Saved to favorites ★"); }
    store.set("favs", state.favs);
    $("#fav-btn").textContent = state.favs.some((f) => f.id === s.id) ? "★" : "☆";
  };
  $("#vol-range").oninput = (e) => {
    const v = Number(e.target.value);
    audio.volume = v / 100;
    $("#vol-val").textContent = `${v}%`;
  };
  $("#rd-search-form").onsubmit = (e) => {
    e.preventDefault();
    const q = $("#rd-search").value.trim();
    if (q) { state.genre = ""; renderGenres(); fetchStations(q); }
  };
  $$("[data-sleep]").forEach((b) => b.onclick = () => {
    $$("[data-sleep]").forEach((x) => x.classList.toggle("active", x === b));
    clearTimeout(state.sleepTimer);
    const mins = Number(b.dataset.sleep);
    if (mins > 0) {
      toast(`Sleep timer set for ${mins} min`);
      state.sleepTimer = setTimeout(() => { audio.pause(); state.playing = false; syncDeck(); toast("Sleep timer finished"); }, mins * 60000);
    }
  });
}

wire();

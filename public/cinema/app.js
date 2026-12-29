// Kitsune Cinema — Public-Domain Film Theater (Internet Archive API + VLC)
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

const CURATED = [
  { id: "night_of_the_living_dead", title: "Night of the Living Dead", year: "1968", genre: "Horror", license: "Public Domain", desc: "George A. Romero's landmark independent horror classic in the public domain." },
  { id: "Nosferatu_most_complete_version_93_mins.", title: "Nosferatu", year: "1922", genre: "Silent", license: "Public Domain", desc: "F. W. Murnau's iconic German Expressionist vampire masterpiece." },
  { id: "TheCabinetOfDr.Caligari1920", title: "The Cabinet of Dr. Caligari", year: "1920", genre: "Silent", license: "Public Domain", desc: "Surreal, jagged sets define this cornerstone of early cinema." },
  { id: "his_girl_friday", title: "His Girl Friday", year: "1940", genre: "Classic", license: "Public Domain", desc: "Razor-sharp screwball comedy starring Cary Grant and Rosalind Russell." },
  { id: "charade_1963", title: "Charade", year: "1963", genre: "Noir", license: "Public Domain", desc: "Stylish Parisian mystery thriller starring Audrey Hepburn and Cary Grant." },
  { id: "house_on_haunted_hill_ipod", title: "House on Haunted Hill", year: "1959", genre: "Horror", license: "Public Domain", desc: "Vincent Price hosts a thrilling overnight challenge inside a haunted mansion." },
  { id: "TheGeneral1926", title: "The General", year: "1926", genre: "Silent", license: "Public Domain", desc: "Buster Keaton's dazzling stunt comedy masterpiece." },
  { id: "SherlockJr.1924", title: "Sherlock Jr.", year: "1924", genre: "Silent", license: "Public Domain", desc: "Buster Keaton steps straight inside a projected motion picture." },
  { id: "SteamboatWillie", title: "Steamboat Willie", year: "1928", genre: "Animation", license: "Public Domain", desc: "Historic early synchronized-sound animated short (US PD since 2024)." },
  { id: "TripToTheMoon", title: "A Trip to the Moon", year: "1902", genre: "Sci-Fi", license: "Public Domain", desc: "Georges Méliès' pioneering silent sci-fi fantasy." },
  { id: "ThePhantomOfTheOpera1925", title: "The Phantom of the Opera", year: "1925", genre: "Horror", license: "Public Domain", desc: "Lon Chaney's legendary silent gothic horror classic." },
  { id: "detour_1945", title: "Detour", year: "1945", genre: "Noir", license: "Public Domain", desc: "Stark, razor-lean poverty-row film noir classic." },
  { id: "doa_1950", title: "D.O.A.", year: "1950", genre: "Noir", license: "Public Domain", desc: "A poisoned accountant races to solve his own murder." },
  { id: "Plan_9_from_Outer_Space_1959", title: "Plan 9 from Outer Space", year: "1959", genre: "Sci-Fi", license: "Public Domain", desc: "Ed Wood's beloved cult sci-fi B-movie." },
  { id: "metropolis_1927_restored", title: "Metropolis", year: "1927", genre: "Sci-Fi", license: "Public Domain", desc: "Fritz Lang's monumental futuristic silent epic." },
  { id: "BigBuckBunny_124", title: "Big Buck Bunny", year: "2008", genre: "Animation", license: "CC BY 3.0", desc: "Open-source Blender Foundation animated short film." },
  { id: "Sintel", title: "Sintel", year: "2010", genre: "Animation", license: "CC BY 3.0", desc: "A fantasy quest short film by the Blender Foundation." },
  { id: "TearsOfSteel", title: "Tears of Steel", year: "2012", genre: "Sci-Fi", license: "CC BY 3.0", desc: "Open-source live-action & VFX sci-fi short from Amsterdam." },
];

const CATS = ["Curated", "Watchlist", "Sci-Fi", "Noir", "Horror", "Silent", "Animation", "Documentary"];
const store = {
  get(k, fb) { try { const v = localStorage.getItem(`kitsuneCinema.${k}`); return v ? JSON.parse(v) : fb; } catch { return fb; } },
  set(k, v) { try { localStorage.setItem(`kitsuneCinema.${k}`, JSON.stringify(v)); } catch {} },
};

const state = {
  cat: "Curated",
  films: [...CURATED],
  watchlist: store.get("watchlist", []),
  active: null,
};

function toast(msg) {
  const el = $("#toast"); el.textContent = msg; el.hidden = false;
  clearTimeout(toast._t); toast._t = setTimeout(() => { el.hidden = true; }, 2200);
}

function thumbUrl(id) { return `https://archive.org/services/img/${encodeURIComponent(id)}`; }
function embedUrl(id) { return `https://archive.org/embed/${encodeURIComponent(id)}?autoplay=1`; }
function pageUrl(id) { return `https://archive.org/details/${encodeURIComponent(id)}`; }
function downloadM3uUrl(id) { return `https://archive.org/download/${encodeURIComponent(id)}/${encodeURIComponent(id)}.mp4`; }

function renderCats() {
  $("#cat-row").innerHTML = CATS.map((c) =>
    `<button class="cat-chip ${state.cat === c ? "active" : ""}" data-cat="${c}" type="button">${c === "Watchlist" ? "★ Watchlist" : c}</button>`
  ).join("");
  $$("[data-cat]").forEach((b) => b.onclick = () => {
    state.cat = b.dataset.cat;
    renderCats();
    $("#screening-view").hidden = true;
    $("#catalog-view").hidden = false;
    if (state.cat === "Curated") {
      state.films = [...CURATED];
      $("#catalog-title").textContent = "Curated Public-Domain Classics";
      renderGrid();
    } else if (state.cat === "Watchlist") {
      state.films = [...state.watchlist];
      $("#catalog-title").textContent = "Your Watchlist";
      renderGrid();
    } else {
      searchArchive(state.cat);
    }
  });
}

async function searchArchive(query) {
  $("#catalog-title").textContent = `Archive: ${query}`;
  $("#catalog-count").textContent = "Searching…";
  $("#poster-grid").innerHTML = "";
  const apiUrl = `https://archive.org/advancedsearch.php?q=${encodeURIComponent(`(${query}) AND mediatype:movies AND (licenseurl:*publicdomain* OR licenseurl:*zero* OR licenseurl:*cc0* OR licenseurl:*licenses/by/*) AND collection:(feature_films OR animationandcartoons OR prelinger)`)}&fl[]=identifier,title,year,description,licenseurl&sort[]=downloads+desc&rows=48&output=json`;
  try {
    let data = null;
    try { const r = await fetch(apiUrl); if (r.ok) data = await r.json(); } catch {}
    if (!data) {
      const px = await fetch(`/api/browse?url=${encodeURIComponent(apiUrl)}`);
      if (px.ok) { const w = await px.json(); if (w.text) data = JSON.parse(w.text); }
    }
    const docs = data?.response?.docs || [];
    state.films = docs.map((d) => ({
      id: d.identifier,
      title: Array.isArray(d.title) ? d.title[0] : (d.title || d.identifier),
      year: d.year ? String(d.year) : "PD",
      genre: query,
      license: /zero|cc0/i.test(d.licenseurl || "") ? "CC0" : /publicdomain/i.test(d.licenseurl || "") ? "Public Domain" : "CC BY",
      desc: Array.isArray(d.description) ? d.description[0] : (d.description || "Open-licensed film from Internet Archive."),
    }));
    renderGrid();
  } catch {
    $("#catalog-count").textContent = "Search unavailable";
  }
}

function renderGrid() {
  $("#catalog-count").textContent = `${state.films.length} film${state.films.length === 1 ? "" : "s"}`;
  if (!state.films.length) {
    $("#poster-grid").innerHTML = `<p style="color:var(--ink-soft)">${state.cat === "Watchlist" ? "No films saved yet. Open any film and click ☆ Watchlist!" : "No films found. Try another search."}</p>`;
    return;
  }
  $("#poster-grid").innerHTML = state.films.map((f, i) => `
    <button class="poster-card" type="button" data-fi="${i}">
      <div class="poster-img-wrap">
        <img src="${esc(thumbUrl(f.id))}" alt="${esc(f.title)}" loading="lazy">
        <span class="poster-year">${esc(f.year || "PD")}</span>
      </div>
      <div class="poster-title">${esc(f.title)}</div>
      <div class="poster-sub">${esc(f.genre || "Classic")} · ${esc(f.license || "PD / CC0")}</div>
    </button>
  `).join("");
  $$("[data-fi]").forEach((b) => b.onclick = () => openFilm(state.films[Number(b.dataset.fi)]));
}

function openFilm(film) {
  state.active = film;
  $("#catalog-view").hidden = true;
  $("#screening-view").hidden = false;
  $("#ia-player").src = embedUrl(film.id);
  $("#sf-title").textContent = film.title;
  $("#sf-year").textContent = `${film.year || "PD"} · ${film.genre || "Classic"} · ${film.license || "Public Domain / CC0"}`;
  $("#sf-desc").textContent = String(film.desc || "").replace(/<[^>]+>/g, "").slice(0, 500);
  $("#ia-link").href = pageUrl(film.id);
  $("#wl-toggle").textContent = state.watchlist.some((x) => x.id === film.id) ? "★ Saved" : "☆ Watchlist";
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function wire() {
  renderCats();
  renderGrid();

  $("#screen-back").onclick = () => {
    $("#ia-player").src = "";
    $("#screening-view").hidden = true;
    $("#catalog-view").hidden = false;
  };
  $("#wl-toggle").onclick = () => {
    const f = state.active; if (!f) return;
    const i = state.watchlist.findIndex((x) => x.id === f.id);
    if (i >= 0) { state.watchlist.splice(i, 1); toast("Removed from Watchlist"); }
    else { state.watchlist.push(f); toast("Added to Watchlist ★"); }
    store.set("watchlist", state.watchlist);
    $("#wl-toggle").textContent = state.watchlist.some((x) => x.id === f.id) ? "★ Saved" : "☆ Watchlist";
  };
  $("#vlc-film-btn").onclick = () => {
    if (!state.active) return;
    location.href = `vlc://${pageUrl(state.active.id)}`;
    toast("Launching in VLC…");
  };
  $("#m3u-film-btn").onclick = () => {
    if (!state.active) return;
    const f = state.active;
    const m3u = `#EXTM3U\n#EXTINF:-1,${f.title} (${f.year || "PD"})\n${downloadM3uUrl(f.id)}\n`;
    const a = document.createElement("a");
    const url = URL.createObjectURL(new Blob([m3u], { type: "audio/x-mpegurl;charset=utf-8" }));
    a.href = url;
    a.download = `${f.id}.m3u`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    toast("Saved .m3u playlist for VLC");
  };
  $("#cn-search-form").onsubmit = (e) => {
    e.preventDefault();
    const q = $("#cn-search").value.trim();
    if (!q) return;
    state.cat = ""; renderCats();
    $("#screening-view").hidden = true;
    $("#catalog-view").hidden = false;
    searchArchive(q);
  };
}

wire();

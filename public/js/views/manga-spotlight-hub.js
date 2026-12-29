// Curated Manga Spotlights Hub & Detail Renderer (powers #manga/spotlights and #manga/spotlight/<slug>)
import { $, $$, esc, icon, coverHtml, api, toast, modal, ls, today, uid } from "../util.js";
import { kvGet, kvSet } from "../store.js";
import { setCrumbs } from "../main.js";
import { EXTRA_SPOTLIGHTS, SPOTLIGHT_BY_SLUG } from "./manga-spotlights-data.js";
import { ROSARIO_S2_META } from "./rosario-spotlight.js";

const coverCache = new Map();
async function fetchAniListCover(query, titleHint = "") {
  if (coverCache.has(query)) return coverCache.get(query);
  try {
    const res = await api("manga?q=" + encodeURIComponent(query) + "&perPage=5");
    const list = res?.results || [];
    const hint = (titleHint || query).toLowerCase().split(/\s+/)[0];
    const match = list.find((m) => (m.title || "").toLowerCase().includes(hint)) || list[0] || null;
    if (match) coverCache.set(query, match);
    return match;
  } catch {
    return null;
  }
}

function crestSvg(type, accent = "#c81d4e", accent2 = "#e63946", on = false) {
  const c1 = on ? accent2 : accent;
  const c2 = on ? "#f8fafc" : "#e2e8f0";
  if (type === "blade") {
    return `<svg viewBox="0 0 120 156" class="ms-crest" aria-hidden="true">
      <path d="M60 12 L72 96 L60 108 L48 96 Z" fill="${c2}" stroke="${c1}" stroke-width="2.5"/>
      <path d="M60 14 L60 104" stroke="${c1}" stroke-width="2" opacity="0.7"/>
      <rect x="38" y="102" width="44" height="8" rx="4" fill="${c1}"/>
      <rect x="55" y="110" width="10" height="30" rx="3" fill="${c1}" opacity="0.85"/>
      <circle cx="60" cy="144" r="6" fill="${c2}" stroke="${c1}" stroke-width="2"/>
    </svg>`;
  }
  if (type === "cross") {
    return `<svg viewBox="0 0 120 156" class="ms-crest" aria-hidden="true">
      <path d="M60 16 L60 140 M24 66 L96 66" stroke="${c1}" stroke-width="11" stroke-linecap="round"/>
      <path d="M60 22 L60 134 M30 66 L90 66" stroke="${c2}" stroke-width="4" stroke-linecap="round" opacity="0.75"/>
      <circle cx="60" cy="66" r="16" fill="${on ? accent2 : "#1e293b"}" stroke="${c2}" stroke-width="2.5"/>
    </svg>`;
  }
  if (type === "scythe") {
    return `<svg viewBox="0 0 120 156" class="ms-crest" aria-hidden="true">
      <path d="M36 142 L74 26" stroke="${c1}" stroke-width="7" stroke-linecap="round"/>
      <path d="M74 26 Q106 34 102 68 Q78 52 54 58 Z" fill="${c2}" stroke="${c1}" stroke-width="2.5"/>
      <circle cx="60" cy="72" r="24" fill="none" stroke="${c1}" stroke-width="3" stroke-dasharray="6 4" opacity="0.7"/>
    </svg>`;
  }
  if (type === "flame") {
    return `<svg viewBox="0 0 120 156" class="ms-crest" aria-hidden="true">
      <path d="M60 16 Q98 62 84 108 Q74 134 60 136 Q46 134 36 108 Q22 62 60 16 Z" fill="${c1}" opacity="0.9"/>
      <path d="M60 44 Q80 76 72 108 Q66 122 60 122 Q54 122 48 108 Q40 76 60 44 Z" fill="${c2}" opacity="0.88"/>
    </svg>`;
  }
  // shrine
  return `<svg viewBox="0 0 120 156" class="ms-crest" aria-hidden="true">
    <path d="M16 40 Q60 28 104 40" stroke="${c1}" stroke-width="9" stroke-linecap="round" fill="none"/>
    <path d="M26 56 L94 56" stroke="${c1}" stroke-width="6" stroke-linecap="round"/>
    <path d="M36 56 L32 134 M84 56 L88 134" stroke="${c2}" stroke-width="8" stroke-linecap="round"/>
    <circle cx="60" cy="96" r="12" fill="none" stroke="${c1}" stroke-width="3"/>
  </svg>`;
}

export function allSpotlightsSummary() {
  return [
    {
      slug: ROSARIO_S2_META.slug,
      href: "#manga/rosario-s2",
      title: ROSARIO_S2_META.title,
      nativeTitle: ROSARIO_S2_META.nativeTitle,
      author: ROSARIO_S2_META.author,
      magazine: ROSARIO_S2_META.magazine,
      years: ROSARIO_S2_META.years,
      volumes: ROSARIO_S2_META.volumes,
      genres: ROSARIO_S2_META.genres,
      accent: "#c81d4e",
      accent2: "#e63946",
      crest: "cross",
      searchQuery: ROSARIO_S2_META.searchQuery,
      progKey: "rosarioS2Progress",
      totalSteps: 14,
      tagline: ROSARIO_S2_META.tagline,
    },
    ...EXTRA_SPOTLIGHTS.map((s) => ({
      slug: s.slug,
      href: "#manga/spotlight/" + s.slug,
      title: s.title,
      nativeTitle: s.nativeTitle,
      author: s.author,
      magazine: s.magazine,
      years: s.years,
      volumes: s.volumes,
      genres: s.genres,
      accent: s.accent,
      accent2: s.accent2,
      crest: s.crest,
      searchQuery: s.title,
      progKey: "spotlightProgress:" + s.slug,
      totalSteps: s.volumeRanges.length,
      tagline: s.outerQuote,
    })),
  ];
}

// ---------- Compact shelf mounted on #manga ----------
export function mountSpotlightsShelf(host) {
  if (!host) return;
  const items = EXTRA_SPOTLIGHTS;
  host.innerHTML = `
    <section class="section">
      <div class="section-head">
        <div>
          <h2 class="h2">Curated Manga Spotlights</h2>
          <p class="muted" style="margin:4px 0 0;font-size:13.5px">Deep-dive editorial guides with story arcs, spoiler shields, character dossiers &amp; volume trackers.</p>
        </div>
        <a class="link-btn" href="#manga/spotlights">All ${items.length + 1} spotlights ${icon("next")}</a>
      </div>
      <div class="ms-shelf">
        ${items.map((s) => `
          <a class="panel ms-mini-card" href="#manga/spotlight/${esc(s.slug)}" style="--sp-a:${esc(s.accent)};--sp-b:${esc(s.accent2)}">
            <div class="ms-mini-art" data-ms-art="${esc(s.slug)}">${crestSvg(s.crest, s.accent, s.accent2)}</div>
            <div class="ms-mini-body">
              <span class="ms-mini-eyebrow">${esc(s.years)} · ${s.volumes} vols</span>
              <strong class="ms-mini-title">${esc(s.title)}</strong>
              <span class="muted ms-mini-author">${esc(s.author)}</span>
              <p class="ms-mini-tag">${esc(s.outerQuote)}</p>
              <div class="tagrow" style="margin-top:auto">
                ${s.genres.slice(0, 2).map((g) => `<span class="pill">${esc(g)}</span>`).join("")}
              </div>
            </div>
          </a>
        `).join("")}
      </div>
    </section>`;

  // Async cover hydration
  items.forEach((s) => {
    fetchAniListCover(s.title).then((m) => {
      const box = $(`[data-ms-art="${s.slug}"]`, host);
      if (box && m?.cover) {
        box.innerHTML = coverHtml(m.cover, m.title, { color: m.color || s.accent, badge: m.score ? m.score + "%" : "Manga" });
      }
    }).catch(() => {});
  });
}

// ---------- Full Index Gallery (#manga/spotlights) ----------
export async function renderSpotlightsIndex(view, headHtml, wireTabs) {
  setCrumbs([["Manga", "manga"], ["Spotlights", ""]]);
  const all = allSpotlightsSummary();
  let filter = "All";

  const progMap = {};
  await Promise.all(
    all.map(async (s) => {
      const arr = await kvGet(s.progKey, []);
      progMap[s.slug] = Array.isArray(arr) ? arr.length : 0;
    })
  );

  const genres = ["All", "Action", "Dark Fantasy", "Supernatural", "Comedy", "Drama", "Horror"];

  const draw = () => {
    const list = filter === "All" ? all : all.filter((s) => s.genres.includes(filter));
    view.innerHTML = headHtml("spotlight", `<a class="btn" href="#manga">${icon("back")}Back to Manga</a>`) + `
      <div class="panel" style="margin-bottom:18px;padding:18px 20px">
        <p class="eyebrow" style="margin:0 0 4px">Editorial Guides · ${all.length} Complete Spotlights</p>
        <h2 class="h2" style="margin:0 0 6px">Manga Spotlights Collection</h2>
        <p class="muted" style="margin:0 0 12px;font-size:14px">Handcrafted series guides featuring story-arc timelines, spoiler shields, character dossiers, manga-vs-anime breakdowns, and saved reading progress.</p>
        <div class="chips">${genres.map((g) => `<button type="button" class="chip" data-ms-f="${esc(g)}" aria-pressed="${filter === g}">${esc(g)}</button>`).join("")}</div>
      </div>
      <div class="ms-index-grid">
        ${list.map((s) => {
          const done = progMap[s.slug] || 0;
          const pct = s.totalSteps ? Math.round((done / s.totalSteps) * 100) : 0;
          return `
            <a class="panel ms-index-card" href="${esc(s.href)}" style="--sp-a:${esc(s.accent)};--sp-b:${esc(s.accent2)}">
              <div class="ms-index-art" data-msi-art="${esc(s.slug)}">${crestSvg(s.crest, s.accent, s.accent2)}</div>
              <div class="ms-index-body">
                <div style="display:flex;justify-content:space-between;gap:8px;align-items:center;flex-wrap:wrap">
                  <span class="rv-badge" style="background:${esc(s.accent)}">Spotlight</span>
                  <span class="muted" style="font-size:12px">${esc(s.years)} · ${s.volumes} vols</span>
                </div>
                <h3 class="h3" style="margin:6px 0 2px">${esc(s.title)}</h3>
                <span class="muted" style="font-size:12.5px">${esc(s.nativeTitle)} · ${esc(s.author)}</span>
                <p style="margin:8px 0 10px;font-size:13.5px;line-height:1.45">${esc(s.tagline)}</p>
                <div class="mg-progress-track" style="height:8px;margin-bottom:6px"><div class="mg-progress-fill" style="width:${pct}%;background:${esc(s.accent)}"></div></div>
                <div style="display:flex;justify-content:space-between;font-size:12px" class="muted">
                  <span>${done}/${s.totalSteps} tracked</span>
                  <strong style="color:var(--accent)">Open Spotlight →</strong>
                </div>
              </div>
            </a>`;
        }).join("")}
      </div>`;

    wireTabs(view);
    $$("[data-ms-f]", view).forEach((b) => (b.onclick = () => { filter = b.dataset.msF; draw(); }));
    list.forEach((s) => {
      fetchAniListCover(s.searchQuery, s.title).then((m) => {
        const box = $(`[data-msi-art="${s.slug}"]`, view);
        if (box && m?.cover) {
          box.innerHTML = coverHtml(m.cover, m.title, { color: m.color || s.accent, badge: m.score ? m.score + "%" : "Manga" });
        }
      }).catch(() => {});
    });
  };

  draw();
}

// ---------- Individual Deep-Dive Spotlight (#manga/spotlight/<slug>) ----------
export async function renderSpotlightDetail(view, slug, headHtml, wireTabs) {
  const s = SPOTLIGHT_BY_SLUG[slug];
  if (!s) return renderSpotlightsIndex(view, headHtml, wireTabs);

  setCrumbs([["Manga", "manga"], ["Spotlights", "manga/spotlights"], [s.title, ""]]);
  const progKey = "spotlightProgress:" + s.slug;
  const sealKey = "spotlightSeal:" + s.slug;
  let modeOn = ls.get(sealKey, false);
  let activeSec = "arcs";
  let showSpoilers = false;
  let doneSet = new Set((await kvGet(progKey, [])) || []);
  let wish = await kvGet("wishlist", []);
  let ani = null;

  const saveDone = async () => {
    await kvSet(progKey, [...doneSet].sort((a, b) => a - b));
  };

  const renderBody = () => {
    if (activeSec === "arcs") {
      return `
        <div class="rv-sec-head">
          <div>
            <h2 class="h2" style="margin:0">Story Arcs (${s.arcs.length})</h2>
            <p class="muted" style="margin:4px 0 0;font-size:13.5px">Key sagas, chapter ranges, and spoiler-guarded twists.</p>
          </div>
          <label class="rv-toggle"><input type="checkbox" id="sp-spoil" ${showSpoilers ? "checked" : ""}><span>Show spoilers</span></label>
        </div>
        <div class="rv-timeline">
          ${s.arcs.map((a) => `
            <article class="panel rv-arc-card">
              <div class="rv-arc-top">
                <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
                  <span class="rv-arc-num" style="color:${esc(s.accent2)}">${esc(a.num)}</span>
                  <span class="pill">${esc(a.chapters)}</span>
                  <span class="pill">${esc(a.volumes)}</span>
                </div>
                <div class="rv-intensity">${[1, 2, 3, 4, 5].map((n) => `<i class="${n <= a.intensity ? "is-on" : ""}" style="${n <= a.intensity ? `background:${esc(s.accent2)}` : ""}"></i>`).join("")}</div>
              </div>
              <h3 class="h3" style="margin:10px 0 4px">${esc(a.title)}</h3>
              <p class="rv-arc-theme">${esc(a.theme)}</p>
              <p class="prose" style="margin:8px 0 10px;font-size:14px">${esc(a.summary)}</p>
              <ul class="rv-bullets">${a.highlights.map((h) => `<li>${esc(h)}</li>`).join("")}</ul>
              <div class="rv-spoiler-box ${showSpoilers ? "is-open" : ""}">
                <strong>${showSpoilers ? "Major Plot Twist" : "Spoiler Shield Active"}</strong>
                <p style="margin:4px 0 0;font-size:13px">${showSpoilers ? esc(a.spoiler) : "Toggle “Show spoilers” above to reveal key plot revelations."}</p>
              </div>
            </article>`).join("")}
        </div>`;
    }

    if (activeSec === "characters") {
      return `
        <div class="rv-sec-head">
          <div>
            <h2 class="h2" style="margin:0">Character Dossier (${s.characters.length})</h2>
            <p class="muted" style="margin:4px 0 0;font-size:13.5px">Click any character for full details and spoiler-guarded arc notes.</p>
          </div>
          <label class="rv-toggle"><input type="checkbox" id="sp-spoil" ${showSpoilers ? "checked" : ""}><span>Show spoilers</span></label>
        </div>
        <div class="rv-char-grid">
          ${s.characters.map((c) => `
            <button type="button" class="panel rv-char-card" data-sp-char="${esc(c.name)}" style="--char-color:${esc(c.accent)}">
              <div class="rv-char-head">
                <span class="rv-char-avatar">${esc(c.name.slice(0, 1))}</span>
                <div style="min-width:0;text-align:left">
                  <strong class="rv-char-name">${esc(c.name)}</strong>
                  <span class="rv-char-species">${esc(c.species)}</span>
                </div>
              </div>
              <p class="rv-char-role">${esc(c.role)}</p>
              <p class="rv-char-bio">${esc(c.bio)}</p>
              <div class="rv-char-foot">
                <span class="pill">${esc(c.faction)}</span>
                <span class="muted" style="font-size:12px">${esc(c.focusArc)}</span>
              </div>
            </button>`).join("")}
        </div>`;
    }

    if (activeSec === "volumes") {
      const total = s.volumeRanges.length;
      const pct = total ? Math.round((doneSet.size / total) * 100) : 0;
      return `
        <div class="rv-sec-head">
          <div>
            <h2 class="h2" style="margin:0">Reading Progress Tracker</h2>
            <p class="muted" style="margin:4px 0 0;font-size:13.5px">Check off each saga/volume block as you read ${esc(s.title)}.</p>
          </div>
          <div style="display:flex;gap:8px">
            <button type="button" class="btn btn-sm btn-accent" id="sp-mark-all">Mark All Read</button>
            <button type="button" class="btn btn-sm btn-ghost" id="sp-reset">Reset</button>
          </div>
        </div>
        <div class="panel" style="margin-bottom:16px">
          <div style="display:flex;justify-content:space-between;margin-bottom:8px;font-size:14px">
            <span><strong>${doneSet.size}/${total}</strong> blocks completed</span>
            <strong>${pct}%</strong>
          </div>
          <div class="mg-progress-track"><div class="mg-progress-fill" style="width:${pct}%;background:${esc(s.accent2)}"></div></div>
        </div>
        <div class="rv-vol-grid">
          ${s.volumeRanges.map((v, idx) => {
            const done = doneSet.has(idx);
            return `
              <button type="button" class="panel rv-vol-card ${done ? "is-done" : ""}" data-sp-vol="${idx}" style="--vol-color:${esc(v.color)}">
                <div class="rv-vol-top">
                  <span class="rv-vol-num">${esc(v.label)}</span>
                  <span class="rv-vol-check">${done ? "✓ Read" : "Unread"}</span>
                </div>
                <strong style="font-size:14px;text-align:left">${esc(v.arc)}</strong>
                <span class="rv-vol-focus">${esc(v.focus)}</span>
              </button>`;
          }).join("")}
        </div>`;
    }

    if (activeSec === "compare") {
      return `
        <div class="rv-sec-head"><h2 class="h2" style="margin:0">Manga vs. Anime</h2></div>
        <div class="rv-compare-list">
          ${s.compare.map((r) => `
            <div class="panel rv-compare-row">
              <div class="rv-compare-label">${esc(r.aspect)}</div>
              <div class="rv-compare-col is-manga"><span class="pill">Manga</span><p style="margin:6px 0 0;font-size:13.5px">${esc(r.manga)}</p></div>
              <div class="rv-compare-col is-anime"><span class="pill">Anime</span><p style="margin:6px 0 0;font-size:13.5px">${esc(r.anime)}</p></div>
            </div>`).join("")}
        </div>`;
    }

    return `
      <div class="rv-sec-head"><h2 class="h2" style="margin:0">Themes &amp; Read Next</h2></div>
      <div class="rv-theme-grid" style="margin-bottom:22px">
        ${s.reflections.map((q, idx) => `
          <div class="panel rv-quote-card">
            <span class="pill" style="align-self:flex-start">${esc(q.category)}</span>
            <p style="margin:10px 0 8px;font-size:14.5px;line-height:1.5">“${esc(q.text)}”</p>
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">
              <span class="muted" style="font-size:12px">${esc(q.character)} · ${esc(q.note)}</span>
              <button type="button" class="btn btn-sm" data-sp-save-q="${idx}">${icon("bookmark")}Save to Vault</button>
            </div>
          </div>`).join("")}
      </div>
      <h3 class="h3" style="margin:0 0 10px">Read next</h3>
      <div class="rv-next-grid">
        ${s.readNext.map((r) => `
          <a class="panel rv-next-card" href="#manga/browse/${encodeURIComponent(r.title)}">
            <strong>${esc(r.title)}</strong>
            <p class="muted" style="margin:4px 0 0;font-size:13px">${esc(r.reason)}</p>
            <span class="rv-next-link">Browse in Kitsune ${icon("next")}</span>
          </a>`).join("")}
      </div>`;
  };

  const renderPage = () => {
    const inWish = wish.some((w) => (ani?.id && w.id === ani.id) || (w.title || "").toLowerCase() === s.title.toLowerCase());
    view.innerHTML = headHtml("spotlight", `<a class="btn" href="#manga/spotlights">${icon("back")}All Spotlights</a>`) + `
      <div class="rv-hero ms-hero ${modeOn ? "is-alt" : ""}" style="--sp-a:${esc(s.accent)};--sp-b:${esc(s.accent2)}">
        <div class="rv-hero-art">${ani?.cover ? coverHtml(ani.cover, ani.title, { color: ani.color || s.accent, badge: ani.score ? ani.score + "%" : "Manga" }) : crestSvg(s.crest, s.accent, s.accent2, modeOn)}</div>
        <div class="rv-hero-main">
          <div class="rv-eyebrow-row">
            <span class="rv-badge" style="background:${esc(modeOn ? s.accent2 : s.accent)}">Manga Spotlight</span>
            <span class="rv-sub-meta">${esc(s.magazine)} · ${esc(s.years)} · ${esc(s.status)}</span>
          </div>
          <h2 class="rv-hero-title">${esc(s.title)}</h2>
          <p class="rv-hero-native">${esc(s.nativeTitle)} · by <strong>${esc(s.author)}</strong></p>
          <blockquote class="rv-seal-quote" style="border-left-color:${esc(modeOn ? s.accent2 : s.accent)}">“${esc(modeOn ? s.innerQuote : s.outerQuote)}”</blockquote>
          <p class="rv-hero-desc">${esc(s.synopsis)}</p>
          <div class="rv-stats-strip">
            <div><strong>${s.volumes}${s.status === "Ongoing" ? "+" : ""}</strong><span>Volumes</span></div>
            <div><strong>${s.chapters}${s.status === "Ongoing" ? "+" : ""}</strong><span>Chapters</span></div>
            <div><strong>${doneSet.size}/${s.volumeRanges.length}</strong><span>Tracked</span></div>
            <div><strong>${ani?.score ? ani.score + "%" : s.demographic}</strong><span>${ani?.score ? "AniList Score" : "Demo"}</span></div>
          </div>
          <div class="rv-banner-actions">
            <button type="button" class="btn btn-accent" id="sp-toggle-mode">${icon("moon")}${esc(modeOn ? "Switch to " + s.sealOffLabel : "Activate " + s.sealOnLabel)}</button>
            <button type="button" class="btn" id="sp-wish" ${inWish ? "disabled" : ""}>${icon("star")}${inWish ? "In Wishlist" : "Add to Wishlist"}</button>
            ${ani?.id ? `<a class="btn" href="#manga/${ani.id}">${icon("book")}AniList Page</a>` : `<a class="btn" href="#manga/browse/${encodeURIComponent(s.title)}">${icon("book")}Search Catalog</a>`}
            <a class="btn" href="#find/${encodeURIComponent(s.title)}">${icon("search")}Where to Read</a>
          </div>
        </div>
      </div>

      <div class="tabs rv-subtabs" role="tablist">
        ${[
          ["arcs", `Story Arcs (${s.arcs.length})`, "list"],
          ["characters", `Characters (${s.characters.length})`, "star"],
          ["volumes", `Tracker (${doneSet.size}/${s.volumeRanges.length})`, "check"],
          ["compare", "Manga vs. Anime", "spark"],
          ["themes", "Themes & Read Next", "bookmark"],
        ].map(([k, l, ic]) => `<button type="button" role="tab" data-sp-sec="${k}" aria-selected="${activeSec === k}">${icon(ic)}${l}</button>`).join("")}
      </div>

      <div id="sp-sec-body">${renderBody()}</div>
    `;

    wireTabs(view);
    $("#sp-toggle-mode", view).onclick = () => { modeOn = !modeOn; ls.set(sealKey, modeOn); renderPage(); };
    $("#sp-wish", view).onclick = async () => {
      const list = await kvGet("wishlist", []);
      const wid = ani?.id || "spotlight-" + s.slug;
      if (!list.some((w) => w.id === wid || (w.title || "").toLowerCase() === s.title.toLowerCase())) {
        list.unshift({ id: wid, title: s.title, cover: ani?.cover || "", color: ani?.color || s.accent, score: ani?.score || 0, country: "JP", genres: s.genres, priority: "normal", wantedVols: s.volumes, price: 0, added: Date.now() });
        await kvSet("wishlist", list);
        wish = list;
        toast(`Added ${s.title} to your Wishlist.`);
        renderPage();
      }
    };
    $$("[data-sp-sec]", view).forEach((b) => (b.onclick = () => { activeSec = b.dataset.spSec; renderPage(); }));
    const sp = $("#sp-spoil", view);
    if (sp) sp.onchange = () => { showSpoilers = sp.checked; renderPage(); };
    $$("[data-sp-char]", view).forEach((b) => (b.onclick = () => {
      const c = s.characters.find((x) => x.name === b.dataset.spChar);
      if (!c) return;
      modal({
        title: c.name,
        body: `<div style="display:grid;gap:10px">
          <div style="display:flex;gap:8px;flex-wrap:wrap"><span class="pill">${esc(c.faction)}</span><span class="pill">${esc(c.species)}</span><span class="pill">${esc(c.focusArc)}</span></div>
          <p style="margin:0"><strong>Role:</strong> ${esc(c.role)}</p>
          <p style="margin:0"><strong>Ability:</strong> ${esc(c.ability)}</p>
          <p style="margin:0;line-height:1.5">${esc(c.bio)}</p>
          <div class="rv-spoiler-box ${showSpoilers ? "is-open" : ""}"><strong>${showSpoilers ? "Late-Arc Spoiler" : "Spoiler Shield Active"}</strong><p style="margin:4px 0 0;font-size:13px">${showSpoilers ? esc(c.spoiler) : "Turn on “Show spoilers” to view this note."}</p></div>
        </div>`,
        actions: `<button class="btn btn-accent" type="button" data-close>Close</button>`,
      });
    }));
    $$("[data-sp-vol]", view).forEach((b) => (b.onclick = async () => {
      const idx = Number(b.dataset.spVol);
      if (doneSet.has(idx)) doneSet.delete(idx); else doneSet.add(idx);
      await saveDone();
      renderPage();
    }));
    const ma = $("#sp-mark-all", view);
    if (ma) ma.onclick = async () => { s.volumeRanges.forEach((_, i) => doneSet.add(i)); await saveDone(); renderPage(); };
    const rs = $("#sp-reset", view);
    if (rs) rs.onclick = async () => { doneSet.clear(); await saveDone(); renderPage(); };
    $$("[data-sp-save-q]", view).forEach((b) => (b.onclick = async () => {
      const q = s.reflections[Number(b.dataset.spSaveQ)];
      if (!q) return;
      const list = await kvGet("mangaQuotes", []);
      list.unshift({ id: uid("mq-"), text: q.text, series: s.title, character: q.character, category: q.category, note: q.note, date: today(), ts: Date.now() });
      await kvSet("mangaQuotes", list);
      b.disabled = true; b.textContent = "✓ Saved";
      toast("Saved to Quotes Vault.");
    }));
  };

  renderPage();
  fetchAniListCover(s.title).then((m) => { if (m) { ani = m; renderPage(); } }).catch(() => {});
}

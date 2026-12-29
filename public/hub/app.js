// Kitsune OS Hub — Live Cross-App Telemetry & Unified Launcher
const $ = (s) => document.querySelector(s);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const ls = (k, fb) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : fb; } catch { return fb; } };

function getApps() {
  const fStats = ls("folio.stats", { secondsRead: 0 });
  const fHl = Object.values(ls("folio.highlights", {})).reduce((a, b) => a + (b?.length || 0), 0);

  const aKoban = ls("kitsuneArcade.koban", 0);
  const aTrophies = Object.keys(ls("kitsuneArcade.trophies", {})).length;

  const sDrafts = ls("kitsuneStudio.drafts", []);
  const sWords = sDrafts.reduce((sum, d) => sum + ((d.body || "").trim() ? d.body.trim().split(/\s+/).length : 0), 0);

  const amSessions = ls("kitsuneAmbient.sessions", 0);

  const ecCash = Number(ls("kitsuneEconomy.cash", 1000));

  const brSession = ls("kitsuneBrowser.session", null);
  const brTabs = brSession?.tabs?.length || 1;
  const brBm = ls("kitsuneBrowser.bookmarks", []).length;

  const cvBoards = ls("kitsuneCanvas.boards", []);
  const cvCards = cvBoards.reduce((sum, b) => sum + (b.nodes?.length || 0), 0);

  const plTasks = ls("kitsunePlanner.tasks", []);
  const plDone = plTasks.filter((t) => t.status === "done").length;

  const rpg = ls("kitsuneRPG.save", null);
  const rpgBosses = rpg?.defeatedBosses ? Object.keys(rpg.defeatedBosses).length : 0;
  const rpgBest = rpg?.pagoda?.best || 0;
  const rpgMetric = rpg
    ? `Lv ${rpg.level || 1} · ${rpgBosses} bosses · F${rpgBest} Pagoda${rpg.ngPlus ? ` · NG+${rpg.ngPlus}` : ""}`
    : "12 heroes · 8 realms · Turn-based JRPG";

  const chThreads = ls("kitsuneChat.threads.v1", []);
  const chMsgs = chThreads.reduce((sum, t) => sum + (t.messages?.length || 0), 0);

  const s3Best = ls("kitsuneSnake3D.best", { wrap: 0, solid: 0, terrace: 0 });
  const s3Top = Math.max(s3Best.wrap || 0, s3Best.solid || 0, s3Best.terrace || 0);
  const s3Koban = Number(ls("kitsuneSnake3D.koban", 0)) || 0;

  const trJournal = ls("kitsuneTarot.journal", []);
  const trDaily = ls("kitsuneTarot.daily", { streak: 0 });

  const gdState = ls("kitsuneGarden.state", null);
  const gdProps = gdState?.props?.length ?? 6;
  const gdStrokes = gdState?.strokes || 0;

  const obState = ls("kitsuneObservatory.state.v1", null);
  const obFound = obState?.discovered ? Object.keys(obState.discovered).length : 0;
  const obMeteors = obState?.meteorsCaught || 0;

  const hnState = ls("kitsuneHanabi.state.v1", null);
  const hnShells = hnState?.shellsLaunched || 0;
  const hnLanterns = hnState?.lanternsFloated || 0;

  const ktState = ls("kitsuneKoto.state.v1", null);
  const ktNotes = ktState?.notesPlayed || 0;

  const ogState = ls("kitsuneOrigami.state.v1", null);
  const ogFolded = ogState?.shelf?.length || 0;

  const thState = ls("kitsuneTeaHouse.state.v1", null);
  const thServed = thState?.served || 0;
  const thKoban = thState?.koban || 0;

  return [
    { name: "Kitsune Hanabi", path: "/hanabi/", icon: "花", color: "#fbbf24", desc: "Festival fireworks bay: 14 shells, 12 palettes, yakatabune boat, sky & river lanterns, 2027 countdown & combo fever.", metric: `${hnShells} shells · ${hnLanterns} lanterns` },
    { name: "Kitsune Koto", path: "/koto/", icon: "琴", color: "#f5c368", desc: "13-string Japanese koto sanctuary: 5 scales, oshide bends, 6 melodies, live recorder & Zen percussion loop.", metric: `${ktNotes.toLocaleString()} notes played` },
    { name: "Kitsune Origami", path: "/origami/", icon: "鶴", color: "#f9a8d4", desc: "Washi folding studio: 6 classic models, 8 paper patterns, crisp audio foley, radial crease lab & personal shelf.", metric: `${ogFolded} folded pieces` },
    { name: "Kitsune Tea House", path: "/teahouse/", icon: "茶", color: "#86efac", desc: "Cozy matcha & shrine café: brew 6 bases, 4 preps & toppings for Foxhold regulars, earn Koban & place décor.", metric: `${thServed} served · ${thKoban} Koban` },
    { name: "Kitsune Observatory", path: "/observatory/", icon: "星", color: "#fde047", desc: "Interactive celestial dome: trace 12 constellations, catch meteors, real moon phase & star-harp.", metric: `${obFound}/12 constellations · ${obMeteors} meteors` },
    { name: "Madison VN", path: "/madison-vn/", icon: "🎭", color: "#f472b6", desc: "MADISON: DEAD AIR — 4-act psychological horror visual novel with 12 endings, 24 clues & procedural audio.", metric: "4 Acts · 12 Endings" },
    { name: "Kitsune Chat", path: "/chat/", icon: "💬", color: "#f59e42", desc: "Deep local AI workbench with 10K–100M LLMs, KOM2 router, Best-of-N, Arena, memory & multimodal cards.", metric: `${chThreads.length} threads · ${chMsgs} messages` },
    { name: "Kitsune Quest", path: "/rpg/", icon: "剣", color: "#ef6351", desc: "Standalone JRPG featuring Incarnate, Calypso & Blackwood heroes across 8 living realms, Forge & Eclipse Pagoda.", metric: rpgMetric },
    { name: "Kitsune Tarot", path: "/tarot/", icon: "占", color: "#f0b15a", desc: "22 shrine-inspired Major Arcana with procedural filigree art, 3D flips, spreads & private journal.", metric: `${trDaily.streak || 0}d streak · ${trJournal.length} saved readings` },
    { name: "Kitsune Garden", path: "/garden/", icon: "庭", color: "#72c48c", desc: "Interactive karesansui rock garden with live 3D-shaded sand raking, glowing lanterns & seasons.", metric: `${gdProps} objects · ${gdStrokes} rake strokes` },
    { name: "Folio Reader", path: "/reader/", icon: "📖", color: "#f2a65a", desc: "Deep book & manga reader with Typography Studio, X-Ray, highlights & loupe.", metric: `${Math.round((fStats.secondsRead || 0) / 60)}m read · ${fHl} highlights` },
    { name: "Kitsune Arcade", path: "/arcade/", icon: "🎮", color: "#ff7b7b", desc: "8 playable canvas, puzzle & word cabinets with Web Audio synth SFX.", metric: `${aKoban} Koban · ${aTrophies}/8 trophies` },
    { name: "Serpent 3D", path: "/snake3d/", icon: "巳", color: "#4ecdc4", desc: "Volumetric 3D lantern snake with 25 real-species skins, 4 biomes, combos & torii terrace.", metric: `Best ${s3Top} · ${s3Koban} Koban` },
    { name: "Kitsune Studio", path: "/studio/", icon: "✍️", color: "#7aa7f5", desc: "Distraction-free Markdown writing desk with live preview & ambience.", metric: `${sDrafts.length} drafts · ${sWords.toLocaleString()} words` },
    { name: "Soundscape", path: "/ambient/", icon: "🌧️", color: "#4ecdc4", desc: "6-layer procedural audio mixer, Pomodoro orb & breathing guide.", metric: `${amSessions} focus sessions today` },
    { name: "Economy", path: "/economy/", icon: "🪙", color: "#eab354", desc: "Live Koban exchange, SVG sparklines, yield vault & trading desk.", metric: `${ecCash.toLocaleString(undefined, { maximumFractionDigits: 0 })} KBN liquid cash` },
    { name: "Kitsune Browser", path: "/browser/", icon: "🌐", color: "#a78bfa", desc: "Tabbed workspace with Kitsune Search, Live Proxy, Reader Mode & 320+ APIs.", metric: `${brTabs} tabs · ${brBm} bookmarks` },
    { name: "Kitsune Canvas", path: "/canvas/", icon: "🖌️", color: "#f472b6", desc: "Freehand ink sketch & mind-map board with bezier connectors & PNG export.", metric: `${cvBoards.length} boards · ${cvCards} cards` },
    { name: "Kitsune Planner", path: "/planner/", icon: "暦", color: "#34d399", desc: "Daily rituals, drag-and-drop Kanban board & 28-day habit heatmap.", metric: `${plDone}/${plTasks.length} rituals completed` },
    { name: "Kitsune Radio", path: "/radio/", icon: "📻", color: "#fb923c", desc: "Live global Lo-Fi, Jazz, Ambient & Tokyo stations with spinning vinyl deck.", metric: `${ls("kitsuneRadio.favs", []).length} favorite stations` },
    { name: "Kitsune Cinema", path: "/cinema/", icon: "🎬", color: "#e879f9", desc: "Public-domain classic film theater via Internet Archive with VLC & Watchlist.", metric: `${ls("kitsuneCinema.watchlist", []).length} saved films` },
    { name: "Main Kitsune", path: "/", icon: "🦊", color: "#f59e42", desc: "The complete original Kitsune platform with libraries, lore, world & settings.", metric: "Full Suite Edition" },
    { name: "Classic Kitsune v1", path: "/v1/", icon: "旧", color: "#94a3b8", desc: "Preserved original Classic v1 Kitsune interface.", metric: "Classic Edition" },
  ];
}

let filtered = [];
function render(q = "") {
  const low = q.trim().toLowerCase();
  filtered = getApps().filter((a) => !low || `${a.name} ${a.desc} ${a.path}`.toLowerCase().includes(low));
  $("#app-grid").innerHTML = filtered.map((a) => `
    <a class="app-card" href="${a.path}" style="--c:${a.color}">
      <div class="app-card-top">
        <div class="app-ico" aria-hidden="true">${a.icon}</div>
        <span class="app-path">${esc(a.path)}</span>
      </div>
      <div>
        <h2>${esc(a.name)}</h2>
        <p>${esc(a.desc)}</p>
      </div>
      <div class="app-metric">${esc(a.metric)}</div>
    </a>
  `).join("");
}

function updateClock() {
  const now = new Date();
  const h = now.getHours();
  $("#hub-clock").textContent = now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  $("#hub-date").textContent = now.toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" });
  $("#hub-greeting").textContent = h < 12 ? "Good morning." : h < 18 ? "Good afternoon." : "Good evening.";
}

updateClock();
setInterval(updateClock, 15000);
render();

$("#hub-search").oninput = (e) => render(e.target.value);
$("#hub-search-form").onsubmit = (e) => {
  e.preventDefault();
  if (filtered[0]) location.href = filtered[0].path;
};
window.addEventListener("keydown", (e) => {
  if (e.altKey || e.ctrlKey || e.metaKey) return;
  if (e.key === "/" && !e.target.matches("input, textarea, select") && e.target.id !== "kitsune-os-dock-host") { e.preventDefault(); $("#hub-search").focus(); }
});

// Search everything (⌘K / Ctrl+K / "/").
import { $, $$, esc, icon, modal } from "./util.js";
import { lib, coverSrc, kvGet } from "./store.js";

const PAGES = [
  ["Home", "home", "home"],
  ["Tools", "hub", "grid"],
  ["Library", "library", "shelf"],
  ["Series", "library/series", "shelf"],
  ["Up next", "library/queue", "clock"],
  ["AniList tracking", "library/tracking", "star"],
  ["Books (Project Gutenberg)", "books", "book"],
  ["Scanned books (Internet Archive)", "books/scans", "book"],
  ["Audiobooks (LibriVox)", "books/audio", "headphones"],
  ["Originals & free releases", "books/free", "clock"],
  ["Manga: Spotlight", "manga", "spark"],
  ["Manga: Read Now (Sources)", "manga/sources", "book"],
  ["Manga: Browse & Filter", "manga/browse", "compass"],
  ["Manga: Charts & Rankings", "manga/charts", "chart"],
  ["Manga: Kitsune Originals", "manga/originals", "star"],
  ["Manga: Classic & Public Domain", "manga/classic", "pages"],
  ["Manga: Your Shelf", "manga/shelf", "shelf"],
  ["Comics: webcomics, xkcd, Pepper&Carrot", "comics", "comics"],
  ["Discover: trending", "discover", "compass"],
  ["Classic manga (public domain)", "discover/classic", "compass"],
  ["Kitsune Browser", "web", "browser"],
  ["Kitsune World", "world", "atlas"],
  ["Originals wiki & lore", "lore", "list"],
  ["Notebook: highlights & notes", "notebook", "highlight"],
  ["Feeds", "feeds", "list"],
  ["Wikis: Wikipedia, Fandom, Miraheze", "wiki", "globe"],
  ["Link & import", "link", "link"],
  ["Reading Stats", "stats", "chart"],
  ["Library Tools", "tools", "sliders"],
  ["AI Helper", "ai", "spark"],
  ["Writing Studio", "write", "edit"],
  ["Manga Creator", "create", "edit"],
  ["Panel studio", "panels", "grid"],
  ["Arcade & Cards", "arcade", "star"],
  ["Collectibles Vault", "collectibles", "gem"],
  ["Clubs & Club Wars", "clubs", "fire"],
  ["WebSim Plaza (Kitsune World)", "world/websim", "atlas"],
  ["WebSim Celebration", "websim", "spark"],
  ["Custom sources", "sources", "link"],
  ["Accounts, subscriptions & API keys", "accounts", "gear"],
  ["Membership: Free, Plus & Premium", "premium", "star"],
  ["Settings", "settings", "gear"],
  ["UI Studio & Dock (Settings)", "settings/studio", "sliders"],
  ["Backup & restore", "settings/data", "download"],
];

const ACTIONS = [
  ["Spinoff: Kitsune OS Hub (all 21 standalone apps)", "grid", () => { location.href = "/hub/"; }],
  ["Spinoff: Kitsune Hanabi Fireworks Festival (/hanabi/)", "spark", () => { location.href = "/hanabi/"; }],
  ["Spinoff: Kitsune Koto 13-String Sanctuary (/koto/)", "headphones", () => { location.href = "/koto/"; }],
  ["Spinoff: Kitsune Origami Folding Studio (/origami/)", "pages", () => { location.href = "/origami/"; }],
  ["Spinoff: Kitsune Tea House Matcha Café (/teahouse/)", "sun", () => { location.href = "/teahouse/"; }],
  ["Spinoff: Kitsune Observatory Celestial Dome (/observatory/)", "star", () => { location.href = "/observatory/"; }],
  ["Spinoff: Madison VN (/madison-vn/)", "book", () => { location.href = "/madison-vn/"; }],
  ["Spinoff: Folio Deep Reader (/reader/)", "book", () => { location.href = "/reader/"; }],
  ["Spinoff: Kitsune Browser Workspace (/browser/)", "browser", () => { location.href = "/browser/"; }],
  ["Spinoff: Kitsune Chat Omni AI Workbench (/chat/)", "spark", () => { location.href = "/chat/"; }],
  ["Spinoff: Kitsune Quest Spirit-Realm RPG (/rpg/)", "atlas", () => { location.href = "/rpg/"; }],
  ["Spinoff: Serpent 3D Shrine Snake (/snake3d/)", "pages", () => { location.href = "/snake3d/"; }],
  ["Spinoff: Kitsune Tarot Shrine Oracle (/tarot/)", "moon", () => { location.href = "/tarot/"; }],
  ["Spinoff: Kitsune Arcade — 8 games (/arcade/)", "star", () => { location.href = "/arcade/"; }],
  ["Spinoff: Kitsune Garden Karesansui Sandbox (/garden/)", "sun", () => { location.href = "/garden/"; }],
  ["Spinoff: Kitsune Studio Writing Desk (/studio/)", "edit", () => { location.href = "/studio/"; }],
  ["Spinoff: Soundscape Ambient Mixer (/ambient/)", "headphones", () => { location.href = "/ambient/"; }],
  ["Spinoff: Kitsune Radio Vinyl Deck (/radio/)", "play", () => { location.href = "/radio/"; }],
  ["Spinoff: Kitsune Canvas Ink & Mind-Map (/canvas/)", "highlight", () => { location.href = "/canvas/"; }],
  ["Spinoff: Kitsune Planner & Kanban (/planner/)", "clock", () => { location.href = "/planner/"; }],
  ["Spinoff: Kitsune Cinema Public-Domain Films (/cinema/)", "comics", () => { location.href = "/cinema/"; }],
  ["Spinoff: Kitsune Economy Koban Exchange (/economy/)", "coin", () => { location.href = "/economy/"; }],
  ["Spinoff: Classic Kitsune v1 (/v1/)", "back", () => { location.href = "/v1/"; }],
  ["Toggle Lite mode (fast, zero-bloat reading)", "spark", async () => (await import("./lite.js")).toggleLite(true)],
  ["Lite mode: Paper theme (warm reading)", "sun", async () => { const L = await import("./lite.js"); L.setLiteTheme("paper"); if (!L.isLite()) L.setLite(true, true); }],
  ["Lite mode: Dark theme (slate)", "moon", async () => { const L = await import("./lite.js"); L.setLiteTheme("dark"); if (!L.isLite()) L.setLite(true, true); }],
  ["Lite mode: OLED black theme", "moon", async () => { const L = await import("./lite.js"); L.setLiteTheme("oled"); if (!L.isLite()) L.setLite(true, true); }],
  ["Lite mode: Serif font", "type", async () => { const L = await import("./lite.js"); L.setLiteFont("serif"); if (!L.isLite()) L.setLite(true, true); }],
  ["Lite mode: Sans font", "type", async () => { const L = await import("./lite.js"); L.setLiteFont("sans"); if (!L.isLite()) L.setLite(true, true); }],
  ["Lite mode: Mono font", "type", async () => { const L = await import("./lite.js"); L.setLiteFont("mono"); if (!L.isLite()) L.setLite(true, true); }],
  ["Open No-JS Mode (/nojs.html)", "globe", () => { location.href = "/nojs.html"; }],
  ["Open UI Studio (themes, fonts, dock & layout)", "sliders", () => window.KitsuneUIStudio?.open()],
  ["Open Focus / Pomodoro Studio card", "clock", () => window.KitsuneUIExtras?.toggleFocusCard(true)],
  ["Open searchable Keyboard Shortcuts HUD", "spark", () => window.KitsuneUIExtras?.toggleKbdHud(true)],
  ["Toggle Zen Reading Mode", "expand", () => window.KitsuneUIStudio?.toggleZen()],
  ["Toggle Quick Scratchpad note", "edit", () => window.KitsuneUIStudio?.toggleScratchpad()],
  ["Cycle atmosphere preset (Amber / OLED / Sepia / Dusk / Matcha)", "spark", () => window.KitsuneUIStudio?.cyclePreset()],
  ["Add files you own", "upload", async () => (await import("./views/link.js")).openImport()],
  ["Switch to dark theme", "moon", async () => { const s = await import("./store.js"); s.settings.theme = "dark"; s.saveSettings(); }],
  ["Switch to light theme", "sun", async () => { const s = await import("./store.js"); s.settings.theme = "light"; s.saveSettings(); }],
  ["Follow the system theme", "gear", async () => { const s = await import("./store.js"); s.settings.theme = "system"; s.saveSettings(); }],
  ["Review my highlights", "highlight", async () => (await import("./recall.js")).openReview()],
  ["Quote card maker", "pages", async () => (await import("./recall.js")).openQuoteCard({})],
  ["Search inside my books", "search", async () => (await import("./fulltext.js")).openFullText()],
  ["Library tools: Pick for me", "shelf", () => (location.hash = "tools/pick")],
  ["Library tools: Almost done", "shelf", () => (location.hash = "tools/almost")],
  ["Library tools: Series gaps", "shelf", () => (location.hash = "tools/gaps")],
  ["Library tools: Find duplicates", "shelf", () => (location.hash = "tools/dupes")],
  ["Library tools: Tidy up library", "shelf", () => (location.hash = "tools/tidy")],
  ["Library tools: Bulk tags", "shelf", () => (location.hash = "tools/tags")],
  ["Library tools: Smart shelves", "shelf", () => (location.hash = "tools/smart")],
  ["Library tools: Release radar", "shelf", () => (location.hash = "tools/radar")],
  ["Library tools: Export library", "shelf", () => (location.hash = "tools/export")],
  ["Continue reading", "book", async () => {
    const s = await import("./store.js"); const p = await s.allProgress();
    const it = s.lib.items.filter((i) => p[i.id] && s.progressPct(p[i.id]) < 100).sort((a, b) => p[b.id].updated - p[a.id].updated)[0];
    if (it) (await import("./views/common.js")).openItem(it); else location.hash = "library";
  }],
  ["Surprise me with a classic manga", "compass", () => { location.hash = "discover/classic"; setTimeout(() => document.querySelector("#c-surprise")?.click(), 900); }],
  ["Surprise me with a Kitsune Original manga", "spark", async () => {
    const [{ ORIGINALS, addOriginal, itemOut }, { openItem }, { isKids }] = await Promise.all([import("./originals.js"), import("./views/common.js"), import("./profiles.js")]);
    const pool = ORIGINALS.filter((o) => o.type === "manga" && itemOut(o) && (!o.mature || !isKids()));
    if (!pool.length) return;
    openItem(await addOriginal(pool[Math.floor(Math.random() * pool.length)]));
  }],
  ["Surprise me with a free ebook", "book", () => { location.hash = "books/ebooks"; setTimeout(() => document.querySelector("#b-surprise")?.click(), 900); }],
  ["Review vocabulary flashcards", "star", () => (location.hash = "notebook/vocab")],
  ["New writing project", "plus", async () => (await import("./views/write.js")).newProject()],
  ["Visual novels: play any story", "book", () => (location.hash = "vn")],
  ["Random xkcd", "compass", async () => { const { api } = await import("./util.js"); const l = await api("comics/xkcd/latest"); location.hash = "comics/xkcd/" + (1 + Math.floor(Math.random() * l.num)); }],
  ["Recently deleted", "trash", () => (location.hash = "library/trash")],
  ["Make a backup", "download", () => (location.hash = "settings/data")],
  ["Incognito: turn on or off", "moon", async () => { const p = await import("./privacy.js"); p.setIncognito(!p.isIncognito()); }],
  ["Lock Kitsune now", "x", async () => (await import("./privacy.js")).lockNow()],
  ["Panic / boss screen (Alt+Shift+X)", "eye", async () => (await import("./privacy.js")).triggerPanic()],
  ["Privacy: toggle discreet tab title", "eye", async () => { const p = await import("./privacy.js"); p.setPrivacyPref("discreetTitle", !p.privacyPrefs().discreetTitle); }],
  ["Privacy: toggle blur when away", "eye", async () => { const p = await import("./privacy.js"); p.setPrivacyPref("blurOnHide", !p.privacyPrefs().blurOnHide); }],
  ["Privacy: toggle cover blur", "eye", async () => { const p = await import("./privacy.js"); p.setPrivacyPref("blurCovers", !p.privacyPrefs().blurCovers); }],
  ["Privacy: toggle strict no-referrer", "eye", async () => { const p = await import("./privacy.js"); p.setPrivacyPref("strictReferrer", !p.privacyPrefs().strictReferrer); }],
  ["Privacy: open encrypted vault", "lock", async () => (await import("./privacy-tools.js")).openVaultDialog()],
  ["Privacy: link tracker cleaner", "link", async () => (await import("./privacy-tools.js")).openLinkCleanerDialog()],
  ["Privacy: strip image metadata (EXIF)", "image", async () => (await import("./privacy-tools.js")).openExifStripperDialog()],
  ["Privacy: password & passphrase generator", "lock", async () => (await import("./privacy-lab.js")).openPasswordToolDialog()],
  ["Privacy: encrypt / decrypt any file", "lock", async () => (await import("./privacy-lab.js")).openFileEncryptorDialog()],
  ["Privacy: invisible tracker stripper", "type", async () => (await import("./privacy-lab.js")).openTextSanitizerDialog()],
  ["Privacy: PII & secret redactor", "type", async () => (await import("./privacy-lab.js")).openRedactorDialog()],
  ["Privacy: SHA-256 / SHA-512 hash verifier", "star", async () => (await import("./privacy-lab.js")).openHashToolDialog()],
  ["Privacy: fingerprint surface inspector", "eye", async () => (await import("./privacy-lab.js")).openFingerprintInspectorDialog()],
  ["Privacy: toggle reading curtain", "eye", async () => { const p = await import("./privacy.js"); p.setPrivacyPref("privacyCurtain", !p.privacyPrefs().privacyCurtain); }],
  ["Privacy: burn session now (Alt+Shift+B)", "trash", async () => (await import("./privacy.js")).burnSession()],
  ["Privacy: run checkup", "star", async () => (await import("./privacy.js")).openCheckup()],
  ["Privacy settings", "gear", () => (location.hash = "settings/privacy")],
  ["Focus timer: 25 minutes", "clock", async () => (await import("./focus.js")).startFocus(25)],
  ["Focus timer: 45 minutes", "clock", async () => (await import("./focus.js")).startFocus(45)],
  ["Stop the focus timer", "x", async () => (await import("./focus.js")).stopFocus()],
  ["Keyboard shortcuts", "type", async () => (await import("./main.js")).showShortcuts()],
  ["Accessibility: open quick panel (Alt+Shift+A)", "a11y", async () => (await import("./a11y.js")).openA11yPanel()],
  ["Accessibility: full settings", "a11y", () => (location.hash = "settings/a11y")],
  ["Accessibility: toggle reading ruler (Alt+Shift+L)", "a11y", async () => { const s = await import("./store.js"); s.settings.a11y.readingRuler = !s.settings.a11y.readingRuler; s.saveSettings(); }],
  ["Accessibility: toggle bionic reading", "a11y", async () => { const s = await import("./store.js"); s.settings.a11y.bionicReading = !s.settings.a11y.bionicReading; s.saveSettings(); }],
  ["Accessibility: toggle higher contrast (Alt+Shift+C)", "a11y", async () => { const s = await import("./store.js"); s.settings.a11y.contrast = !s.settings.a11y.contrast; s.saveSettings(); }],
  ["Accessibility: toggle large high-contrast cursor", "a11y", async () => { const s = await import("./store.js"); s.settings.a11y.bigCursor = !s.settings.a11y.bigCursor; s.saveSettings(); }],
  ["Accessibility: toggle sound captions", "speak", async () => { const s = await import("./store.js"); s.settings.a11y.soundCaptions = !s.settings.a11y.soundCaptions; s.saveSettings(); }],
  ["Accessibility: read selection or page aloud (Alt+Shift+R)", "speak", async () => (await import("./a11y.js")).readSelectionOrPage()],
  ["Accessibility: preset — Low vision", "a11y", async () => (await import("./a11y.js")).applyPreset("lowVision")],
  ["Accessibility: preset — Dyslexia friendly", "a11y", async () => (await import("./a11y.js")).applyPreset("dyslexia")],
  ["Accessibility: preset — Calm & migraine", "a11y", async () => (await import("./a11y.js")).applyPreset("sensory")],
  ["Accessibility: preset — Motor & keyboard", "a11y", async () => (await import("./a11y.js")).applyPreset("motor")],
  ["Accessibility: reset all to default", "a11y", async () => (await import("./a11y.js")).applyPreset("default")],
  ["Accessibility: run page checker / audit", "a11y", async () => (await import("./a11y.js")).openA11yAudit()],
  ["Accessibility: toggle focus mode (Alt+Shift+F)", "a11y", async () => { const s = await import("./store.js"); s.settings.a11y.focusMode = !s.settings.a11y.focusMode; s.saveSettings(); }],
  ["Accessibility: toggle dwell click (Alt+Shift+D)", "a11y", async () => { const s = await import("./store.js"); s.settings.a11y.dwellClick = !s.settings.a11y.dwellClick; s.saveSettings(); }],
  ["Accessibility: toggle text loupe (Alt+Shift+Z)", "a11y", async () => { const s = await import("./store.js"); s.settings.a11y.loupe = !s.settings.a11y.loupe; s.saveSettings(); }],
  ["Accessibility: toggle reading progress bar", "a11y", async () => { const s = await import("./store.js"); s.settings.a11y.readingBar = !s.settings.a11y.readingBar; s.saveSettings(); }],
  ["Accessibility: toggle floating focus tracker", "a11y", async () => { const s = await import("./store.js"); s.settings.a11y.focusTrail = !s.settings.a11y.focusTrail; s.saveSettings(); }],
  ["Accessibility: toggle visual notification pulse", "a11y", async () => { const s = await import("./store.js"); s.settings.a11y.visualFlash = !s.settings.a11y.visualFlash; s.saveSettings(); }],
  ["Accessibility: toggle button label tooltips", "a11y", async () => { const s = await import("./store.js"); s.settings.a11y.showLabels = !s.settings.a11y.showLabels; s.saveSettings(); }],
  ["Accessibility: export profile (JSON)", "download", async () => (await import("./a11y.js")).exportA11yProfile()],
  ["Accessibility: import profile (JSON)", "upload", async () => (await import("./a11y.js")).importA11yProfile()],
  ["Accessibility: jump to heading (Alt+Shift+H)", "list", async () => (await import("./a11y.js")).openHeadingNav()],
  ["Accessibility: quick jump menu (Alt+Shift+J)", "compass", async () => (await import("./a11y.js")).openJumpMenu()],
  ["Accessibility: toggle crosshair guides (Alt+Shift+G)", "a11y", async () => { const s = await import("./store.js"); s.settings.a11y.crosshair = !s.settings.a11y.crosshair; s.saveSettings(); }],
  ["Accessibility: theme — High-contrast Dark", "moon", async () => { const s = await import("./store.js"); s.settings.a11y.contrastTheme = s.settings.a11y.contrastTheme === "hc-dark" ? "none" : "hc-dark"; s.saveSettings(); }],
  ["Accessibility: theme — High-contrast Light", "sun", async () => { const s = await import("./store.js"); s.settings.a11y.contrastTheme = s.settings.a11y.contrastTheme === "hc-light" ? "none" : "hc-light"; s.saveSettings(); }],
  ["Accessibility: theme — Warm paper", "book", async () => { const s = await import("./store.js"); s.settings.a11y.contrastTheme = s.settings.a11y.contrastTheme === "paper" ? "none" : "paper"; s.saveSettings(); }],
  ["Accessibility: toggle highlight links", "link", async () => { const s = await import("./store.js"); s.settings.a11y.highlightLinks = !s.settings.a11y.highlightLinks; s.saveSettings(); }],
  ["Accessibility: toggle highlight headings", "type", async () => { const s = await import("./store.js"); s.settings.a11y.highlightHeadings = !s.settings.a11y.highlightHeadings; s.saveSettings(); }],
  ["Accessibility: toggle highlight active paragraph", "highlight", async () => { const s = await import("./store.js"); s.settings.a11y.paraHighlight = !s.settings.a11y.paraHighlight; s.saveSettings(); }],
  ["Accessibility: toggle instant scroll", "a11y", async () => { const s = await import("./store.js"); s.settings.a11y.noSmoothScroll = !s.settings.a11y.noSmoothScroll; s.saveSettings(); }],
  ["Accessibility: color contrast checker", "a11y", async () => (await import("./a11y.js")).openContrastChecker()],
  ["Accessibility: toggle bold body text", "type", async () => { const s = await import("./store.js"); s.settings.a11y.boldText = !s.settings.a11y.boldText; s.saveSettings(); }],
  ["Accessibility: toggle text-only mode (dim images)", "a11y", async () => { const s = await import("./store.js"); s.settings.a11y.hideImages = !s.settings.a11y.hideImages; s.saveSettings(); }],
  ["Accessibility: toggle floating page-scroll buttons", "a11y", async () => { const s = await import("./store.js"); s.settings.a11y.pageButtons = !s.settings.a11y.pageButtons; s.saveSettings(); }],
  ["Accessibility: toggle announce page changes", "speak", async () => { const s = await import("./store.js"); s.settings.a11y.announceRoutes = !s.settings.a11y.announceRoutes; s.saveSettings(); }],
  ["Accessibility: toggle mute all audio & video", "speak", async () => { const s = await import("./store.js"); s.settings.a11y.muteAudio = !s.settings.a11y.muteAudio; s.saveSettings(); }],
  ["Accessibility: word-by-word RSVP speed reader", "book", async () => (await import("./a11y.js")).openRsvpReader()],
  ["Accessibility: toggle docked assistive quick bar", "a11y", async () => { const s = await import("./store.js"); s.settings.a11y.quickBar = !s.settings.a11y.quickBar; s.saveSettings(); }],
  ["Accessibility: toggle page landmark outlines", "a11y", async () => { const s = await import("./store.js"); s.settings.a11y.showLandmarks = !s.settings.a11y.showLandmarks; s.saveSettings(); }],
  ["Accessibility: toggle tab-order number badges", "a11y", async () => { const s = await import("./store.js"); s.settings.a11y.focusNumbers = !s.settings.a11y.focusNumbers; s.saveSettings(); }],
  ["Accessibility: toggle reading mask (focus blinder)", "a11y", async () => { const s = await import("./store.js"); s.settings.a11y.readingMask = !s.settings.a11y.readingMask; s.saveSettings(); }],
  ["Accessibility: toggle click/tap ripple feedback", "a11y", async () => { const s = await import("./store.js"); s.settings.a11y.clickRipple = !s.settings.a11y.clickRipple; s.saveSettings(); }],
  ["Accessibility: toggle larger shortcut badges", "type", async () => { const s = await import("./store.js"); s.settings.a11y.bigKbd = !s.settings.a11y.bigKbd; s.saveSettings(); }],
  ["My Reader Profile", "book", () => (location.hash = "profile")],
  ["Onboarding & Interactive Tutorial", "star", async () => (await import("./onboarding.js")).openOnboarding()],
  ["Live Spotlight UI Tour", "search", async () => (await import("./onboarding.js")).startSpotlightTour()],
  ["Who's reading? (Switch profile)", "grid", async () => (await import("./profile-ui.js")).openProfileSwitcher()],
  ["Edit my profile", "edit", async () => { const [{ currentProfile }, UI] = await Promise.all([import("./profiles.js"), import("./profile-ui.js")]); UI.openProfileEditor(currentProfile()); }],
  ["Switch or add a profile", "gear", () => (location.hash = "settings/profiles")],
  ["Settings: Browser", "gear", () => (location.hash = "settings/browser")],
  ["Settings: Sound effects", "gear", () => (location.hash = "settings/sounds")],
  ["Reading reminder", "clock", () => (location.hash = "settings/reminder")],
  ["Rescan library folder", "folder", async () => { const s = await import("./store.js"); if (!s.lib.features.libraryFolder) return (await import("./util.js")).toast("The library folder only exists when Kitsune runs on your computer."); const n = await s.rescanFolder(); (await import("./util.js")).toast(`Found ${n} volumes.`); }],
];

export function openPalette() {
  if ($(".palette")) return;
  const m = modal({ title: "Search", body: "" });
  m.root.classList.add("palette");
  const card = $(".modal-card", m.root);
  card.innerHTML = `<div class="palette-input">${icon("search")}<input id="pal-q" type="search" placeholder="Search your library, or type to search the web sources" autocomplete="off" aria-label="Search"><kbd>esc</kbd></div>
    <div class="palette-list" id="pal-list" role="listbox"></div>
    <div class="palette-foot"><span><kbd>↑</kbd> <kbd>↓</kbd> move</span><span><kbd>↵</kbd> open</span></div>`;
  const input = $("#pal-q", card), list = $("#pal-list", card);
  let results = [], sel = 0, inside = [], insideQ = "", insideT;
  // Full-text search through books whose text is stored on this device.
  const searchInside = (q) => {
    clearTimeout(insideT);
    if (q.length < 3) { inside = []; insideQ = ""; return; }
    insideT = setTimeout(() => {
      const hits = [];
      const needle = q.toLowerCase();
      for (const it of lib.items) {
        const text = it.type === "book" && (it.source?.cachedText || (it.source?.kind === "text" && it.source.text));
        if (!text) continue;
        const lower = text.toLowerCase();
        let at = lower.indexOf(needle), n = 0;
        while (at >= 0 && n < 2) {
          hits.push({ group: "Inside your books", label: it.title, sub: "…" + text.slice(Math.max(0, at - 50), at + needle.length + 70).replace(/\s+/g, " ") + "…", img: coverSrc(it), run: async () => (await import("./views/common.js")).openItem(it, { find: q }) });
          at = lower.indexOf(needle, at + needle.length + 400); n++;
        }
        if (hits.length >= 8) break;
      }
      inside = hits; insideQ = q;
      if (input.value.trim().toLowerCase() === q.toLowerCase()) draw();
    }, 250);
  };

  let webPages = [], feedSpaces = [], miniApps = [];
  Promise.all([kvGet("webBookmarks", []), kvGet("webHistory", []), kvGet("feedSpaces", []), import("./extensions.js").then((m) => m.getInstalledMiniApps())]).then(([b, h, sp, apps]) => { const seen = new Set(); webPages = [...(b || []).map((x) => ({ ...x, mark: true })), ...(h || [])].filter((x) => x?.url && !seen.has(x.url) && seen.add(x.url)); feedSpaces = sp || []; miniApps = apps || []; if (input.value.trim()) draw(); }).catch(() => {});
  const draw = () => {
    const q = input.value.trim().toLowerCase();
    const hostOf = (u) => { try { return new URL(u).hostname.replace(/^www\./, ""); } catch { return ""; } };
    const webHits = q.length > 1 ? webPages.filter((p) => ((p.title || "") + " " + p.url).toLowerCase().includes(q)).slice(0, 5).map((p) => ({ group: "From your browser", label: p.title || p.url, sub: (p.mark ? "Bookmark · " : "") + hostOf(p.url), icon: p.mark ? "bookmark" : "browser", href: "web/" + encodeURIComponent(p.url) })) : [];
    const spaceHits = feedSpaces.filter((s) => !q || `${s.name} ${s.description || ""} ${(s.include || []).join(" ")}`.toLowerCase().includes(q)).slice(0, 4).map((s) => ({ group: "Feed Spaces", label: `${s.icon || "✦"} ${s.name}`, sub: s.description || (s.include || []).join(", "), icon: "list", href: "feeds/sp/" + encodeURIComponent(s.id) }));
    const items = lib.items.filter((i) => !q || [i.title, i.series, i.author, i.link?.title, ...(i.tags || [])].join(" ").toLowerCase().includes(q))
      .sort((a, b) => (b.lastRead || 0) - (a.lastRead || 0)).slice(0, 8)
      .map((i) => ({ group: "Your library", label: i.title, sub: [i.series || i.author, i.type].filter(Boolean).join(" · "), img: coverSrc(i), href: "item/" + encodeURIComponent(i.id) }));
    const pages = PAGES.filter(([l]) => !q || l.toLowerCase().includes(q)).slice(0, q ? 4 : 12).map(([label, href, ic]) => ({ group: "Go to", label, icon: ic, href }));
    const web = q ? [
      { group: `Search the web for “${input.value.trim()}”`, label: "Search everywhere: every free source at once", icon: "search", href: "search/" + encodeURIComponent(input.value.trim()) },
      { group: "", label: "Where can I read it? (shops and services)", icon: "search", href: "find/" + encodeURIComponent(input.value.trim()) },
      { group: "", label: "Ask AI", sub: "Uses the AI engine you chose (optional)", icon: "spark", run: async () => (await import("./ai.js")).askPanel({ prompt: input.value.trim() }) },
      { group: "", label: "Wikipedia", icon: "globe", href: "wiki/en-wikipedia-org/" + encodeURIComponent(input.value.trim()).replace(/%20/g, "_") },
      { group: "", label: "Manga on AniList", icon: "compass", href: "discover/search/" + encodeURIComponent(input.value.trim()) },
      { group: "", label: "Ebooks on Project Gutenberg", icon: "book", href: "books/ebooks/" + encodeURIComponent(input.value.trim()) },
      { group: "", label: "Scanned books on Internet Archive", icon: "book", href: "books/scans/" + encodeURIComponent(input.value.trim()) },
      { group: "", label: "Audiobooks on LibriVox", icon: "headphones", href: "books/audio/" + encodeURIComponent(input.value.trim()) },
    ] : [];
    const actions = ACTIONS.filter(([l]) => !q || l.toLowerCase().includes(q)).slice(0, q ? 4 : 6).map(([label, ic, run]) => ({ group: "Actions", label, icon: ic, run }));
    const appHits = miniApps.filter((a) => !q || `${a.name} ${a.tagline}`.toLowerCase().includes(q)).slice(0, 4).map((a) => ({ group: "Installed Mini-Apps", label: a.name, sub: a.tagline, icon: a.icon || "grid", run: async () => (await import("./extensions.js")).launchMiniApp(a) }));
    results = [...items, ...(insideQ && insideQ.toLowerCase() === q ? inside : []), ...appHits, ...spaceHits, ...webHits, ...web, ...actions, ...pages];
    sel = Math.min(sel, Math.max(0, results.length - 1));
    let lastGroup = null;
    list.innerHTML = results.map((r, i) => {
      const g = r.group !== lastGroup && r.group ? `<div class="palette-group">${esc(r.group)}</div>` : "";
      if (r.group) lastGroup = r.group;
      return g + `<button class="palette-item" type="button" role="option" data-i="${i}" aria-selected="${i === sel}">
        ${r.img ? `<img src="${esc(r.img)}" alt="" loading="lazy">` : `<span class="ph">${icon(r.icon || "book")}</span>`}
        <div><strong>${esc(r.label)}</strong>${r.sub ? `<span>${esc(r.sub)}</span>` : ""}</div></button>`;
    }).join("") || `<p class="status" style="padding:16px">Nothing matches.</p>`;
  };
  const openSel = (i = sel) => { const r = results[i]; if (!r) return; m.close(); if (r.run) r.run(); else location.hash = r.href; };
  input.addEventListener("input", () => { sel = 0; draw(); searchInside(input.value.trim()); });
  input.addEventListener("keydown", (e) => {
    if (e.key === "ArrowDown") { e.preventDefault(); sel = Math.min(results.length - 1, sel + 1); draw(); $$('[aria-selected="true"]', list)[0]?.scrollIntoView({ block: "nearest" }); }
    if (e.key === "ArrowUp") { e.preventDefault(); sel = Math.max(0, sel - 1); draw(); $$('[aria-selected="true"]', list)[0]?.scrollIntoView({ block: "nearest" }); }
    if (e.key === "Enter") { e.preventDefault(); openSel(); }
  });
  list.addEventListener("click", (e) => { const b = e.target.closest("[data-i]"); if (b) openSel(Number(b.dataset.i)); });
  draw();
  input.focus();
}

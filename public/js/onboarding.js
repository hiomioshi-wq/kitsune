// Premium Interactive Onboarding Wizard & Live Spotlight Tour for Kitsune
// Multi-step setup (Welcome -> Look -> Taste & Pace -> Safety -> Feature Tour -> Launchpad)
// plus a floating DOM spotlight coach-mark tour (startSpotlightTour).

import { $, $$, esc, icon, toast } from "./util.js";
import {
  PROFILE_COLORS,
  PROFILE_BANNERS,
  PROFILE_AVATARS,
  PROFILE_MOODS,
  PROFILE_GENRES,
  PROFILE_RATINGS,
  bannerStyle,
  formatProfileAvatar,
  moodLabel,
  currentId,
  currentProfile,
  updateProfile,
  getProfiles,
} from "./profiles.js";
import { isAskOnLaunch, setAskOnLaunch } from "./profile-ui.js";

const DONE_KEY = "kitsune.onboardingDone.v1";
const DISMISS_KEY = "kitsune.onboardingDismissed.v1";
const CHECKLIST_HIDE_KEY = "kitsune.onboardingChecklistHidden.v1";
const CARD_SHARED_KEY = "kitsune.profileCardShared.v1";

export function isChecklistHidden() {
  try { return localStorage.getItem(CHECKLIST_HIDE_KEY) === "1"; } catch { return false; }
}
export function hideChecklist() {
  try { localStorage.setItem(CHECKLIST_HIDE_KEY, "1"); } catch {}
}
export function markCardShared() {
  try { localStorage.setItem(CARD_SHARED_KEY, "1"); } catch {}
}

export function getSetupChecklist(profile, { itemCount = 0 } = {}) {
  const p = profile || currentProfile();
  let cardShared = false;
  try { cardShared = localStorage.getItem(CARD_SHARED_KEY) === "1"; } catch {}
  return [
    { id: "look", label: "Customize avatar or banner", done: !!(p?.avatar || p?.bannerImage), step: 1, cta: "Customize" },
    { id: "bio", label: "Add a short bio or shelf motto", done: !!(p?.bio || p?.quickNote), action: "edit", cta: "Add bio" },
    { id: "genres", label: "Pick favorite reading genres", done: !!(p?.genres?.length), step: 2, cta: "Pick genres" },
    { id: "goal", label: "Set a daily reading goal", done: Number(p?.goalPages || 0) > 0, step: 2, cta: "Set goal" },
    { id: "first", label: "Add your first title to the shelf", done: itemCount > 0, hash: "books", cta: "Browse books" },
    { id: "tour", label: "Complete the Kitsune tour", done: isOnboardingDone(), step: 4, cta: "Take tour" },
    { id: "png", label: "Export your PNG reader card", done: cardShared, action: "png", cta: "Export PNG" },
  ];
}

function spawnCelebration(container) {
  if (!container || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const layer = document.createElement("div");
  layer.className = "ob-confetti-layer";
  layer.setAttribute("aria-hidden", "true");
  const colors = ["#c9661a", "#c2456f", "#3e55c2", "#4f7a28", "#e0b04b", "#0f8b8d"];
  for (let i = 0; i < 22; i++) {
    const piece = document.createElement("i");
    piece.style.left = `${8 + Math.random() * 84}%`;
    piece.style.background = colors[i % colors.length];
    piece.style.animationDelay = `${(Math.random() * 0.35).toFixed(2)}s`;
    piece.style.setProperty("--ob-dx", `${Math.round((Math.random() - 0.5) * 90)}px`);
    layer.appendChild(piece);
  }
  container.appendChild(layer);
  setTimeout(() => layer.remove(), 1800);
}

const VIBE_PRESETS = [
  { id: "classic", emoji: "📚", label: "Classic Reader", desc: "Novels, history & cozy evenings", mood: "cozy", banner: "gold", color: "#c9661a", genres: ["Classics", "Historical", "Mystery"], goalPages: 30, kids: false },
  { id: "manga", emoji: "⚡", label: "Manga Binger", desc: "Fast spreads & long-strip marathons", mood: "binge", banner: "ember", color: "#d94e4e", genres: ["Manga", "Action", "Fantasy"], goalPages: 50, kids: false },
  { id: "night", emoji: "🌙", label: "Night Owl", desc: "Late-night sci-fi, horror & lore", mood: "night", banner: "indigo", color: "#3e55c2", genres: ["Sci-Fi", "Horror", "Mystery"], goalPages: 35, kids: false },
  { id: "audio", emoji: "🎧", label: "Audio Explorer", desc: "Hands-free audiobooks & stories", mood: "audio", banner: "aurora", color: "#0f8b8d", genres: ["Non-fiction", "Adventure", "Sci-Fi"], goalPages: 25, kids: false },
  { id: "kids", emoji: "🌸", label: "Kids Safe Mode", desc: "Family-friendly classics & own shelf", mood: "cozy", banner: "sakura", color: "#c2456f", genres: ["Adventure", "Fantasy", "Comedy"], goalPages: 20, kids: true },
];

const TOUR_CARDS = [
  {
    id: "library",
    icon: "shelf",
    badge: "Your Shelf",
    title: "Keep every file & series together",
    desc: "Import your own CBZ, PDF, or EPUB files. Progress, bookmarks, highlights, and notes stay private on this device.",
    hash: "library",
    cta: "Open Library",
    tip: "Files stay local—nothing is uploaded.",
  },
  {
    id: "books",
    icon: "book",
    badge: "Free Classics",
    title: "Read & listen to thousands of books",
    desc: "Browse curated public-domain classics, literature, and free audiobooks directly inside Kitsune's distraction-free reader.",
    hash: "books",
    cta: "Browse Books",
    tip: "Tap Aa in any book to customize font, theme & spacing.",
  },
  {
    id: "manga",
    icon: "pages",
    badge: "Manga Reader",
    title: "Made for spreads & webtoons",
    desc: "Switch between right-to-left, left-to-right, double-page spread, and vertical long-strip modes—remembered per series.",
    hash: "manga",
    cta: "Browse Manga",
    tip: "Arrow keys turn pages · F enters fullscreen.",
  },
  {
    id: "palette",
    icon: "search",
    badge: "Speed Navigation",
    title: "Jump anywhere with ⌘K or /",
    desc: "Search your library, launch tools, toggle accessibility modes, or switch profiles in a keystroke from anywhere.",
    hash: "",
    cta: "Try ⌘K Search",
    action: "palette",
    tip: "Press Esc anytime to close overlays.",
  },
  {
    id: "profile",
    icon: "star",
    badge: "Reader Profiles",
    title: "Personalize & share on one device",
    desc: "Build your custom banner, avatar, reading mood, goals, milestones, household leaderboard, and shareable PNG reader card.",
    hash: "profile",
    cta: "Open My Profile",
    tip: "Add PIN locks for kids mode or private profiles.",
  },
];

export function isOnboardingDone() {
  try { return localStorage.getItem(DONE_KEY) === "1"; } catch { return true; }
}

export function markOnboardingDone() {
  try { localStorage.setItem(DONE_KEY, "1"); } catch {}
}

export function markOnboardingDismissed() {
  try { localStorage.setItem(DISMISS_KEY, "1"); } catch {}
}
export function resetOnboarding() {
  try {
    localStorage.removeItem(DONE_KEY);
    localStorage.removeItem(DISMISS_KEY);
    localStorage.removeItem(CHECKLIST_HIDE_KEY);
  } catch {}
}

export function shouldAutoOpenOnboarding() {
  try {
    if (isOnboardingDone()) return false;
    if (localStorage.getItem(DISMISS_KEY) === "1") return false;
    // Don't interrupt returning users who already created extra profiles.
    if (getProfiles().length > 1) return false;
    return true;
  } catch {
    return false;
  }
}

let activeOverlay = null;
let activeSpot = null;

function closeActiveOverlay() {
  if (activeOverlay) {
    activeOverlay.remove();
    activeOverlay = null;
  }
}

function closeSpotTour() {
  if (activeSpot) {
    activeSpot.cleanup?.();
    activeSpot.root?.remove();
    activeSpot = null;
  }
}

export function openOnboarding({ startStep = 0, onComplete, onClose } = {}) {
  closeActiveOverlay();
  closeSpotTour();

  const base = currentProfile();
  const state = {
    id: base.id,
    name: base.name || "Me",
    handle: base.handle || "",
    pronouns: base.pronouns || "",
    bio: base.bio || "",
    quickNote: base.quickNote || "",
    color: base.color || PROFILE_COLORS[0],
    banner: base.banner || PROFILE_BANNERS[0].id,
    bannerImage: base.bannerImage || "",
    avatar: base.avatar || "",
    mood: base.mood || "cozy",
    genres: [...(base.genres || [])],
    goalPages: base.goalPages || 30,
    yearGoal: base.yearGoal || 12,
    kids: !!base.kids,
    maxRating: base.maxRating || (base.kids ? "kids" : "all"),
    hideMature: !!base.hideMature || !!base.kids,
    pin: base.pin || "",
    lockOnEnter: !!base.lockOnEnter,
    askOnLaunch: isAskOnLaunch(),
    vibe: "",
  };

  const STEPS = [
    { key: "welcome", label: "Welcome" },
    { key: "look", label: "Look" },
    { key: "taste", label: "Taste" },
    { key: "safety", label: "Safety" },
    { key: "tour", label: "Tour" },
    { key: "done", label: "Ready" },
  ];

  let step = Math.max(0, Math.min(STEPS.length - 1, Number(startStep) || 0));
  let tourIdx = 0;

  const root = document.createElement("div");
  root.className = "ob-overlay";
  root.setAttribute("role", "dialog");
  root.setAttribute("aria-modal", "true");
  root.setAttribute("aria-label", "Kitsune setup and tutorial");
  document.body.appendChild(root);
  activeOverlay = root;

  const saveProfileDraft = () => {
    const cleanPin = (state.pin || "").replace(/\D/g, "").slice(0, 8);
    const kids = state.id === "main" ? false : !!state.kids;
    const maxRating = kids ? "kids" : (state.maxRating || "all");
    updateProfile(state.id, {
      name: (state.name || "").trim() || base.name || "Reader",
      handle: state.handle,
      pronouns: state.pronouns,
      bio: state.bio,
      quickNote: state.quickNote,
      color: state.color,
      banner: state.banner,
      bannerImage: state.bannerImage,
      avatar: state.avatar,
      mood: state.mood,
      genres: state.genres,
      goalPages: Number(state.goalPages) || 0,
      yearGoal: Number(state.yearGoal) || 0,
      kids,
      maxRating,
      hideMature: kids || maxRating !== "all" || !!state.hideMature,
      pin: cleanPin.length >= 4 ? cleanPin : (cleanPin === "" ? "" : base.pin || ""),
      lockOnEnter: cleanPin.length >= 4 && !!state.lockOnEnter,
    });
    setAskOnLaunch(!!state.askOnLaunch);
    window.dispatchEvent(new CustomEvent("kitsune:profile-updated", { detail: { id: state.id } }));
  };

  const finishAndClose = ({ runSpot = false, goHash = "" } = {}) => {
    saveProfileDraft();
    markOnboardingDone();
    closeActiveOverlay();
    onComplete?.(state);
    if (goHash) location.hash = goHash;
    if (runSpot) setTimeout(() => startSpotlightTour(), 220);
  };

  const dismissAndClose = () => {
    markOnboardingDismissed();
    closeActiveOverlay();
    onClose?.();
  };

  const previewCardHtml = (compact = false) => `<div class="ob-preview${compact ? " is-compact" : ""}">
    <div class="ob-preview-banner" style="${esc(bannerStyle(state))}"></div>
    <div class="ob-preview-body">
      ${formatProfileAvatar({ ...state, name: state.name || "Reader" }, { size: compact ? 52 : 64, className: "ob-preview-av" })}
      <div class="ob-preview-meta">
        <strong>${esc(state.name || "Reader")}${state.pronouns ? ` <small>${esc(state.pronouns)}</small>` : ""}</strong>
        <span>${state.handle ? `@${esc(state.handle)}` : "Local reader profile"}${state.mood ? ` · ${esc(moodLabel(state.mood))}` : ""}</span>
        ${state.genres.length ? `<div class="ob-preview-tags">${state.genres.slice(0, 4).map((g) => `<em>${esc(g)}</em>`).join("")}</div>` : ""}
      </div>
    </div>
  </div>`;

  const estBooksPerYear = () => Math.max(1, Math.round(((Number(state.goalPages) || 25) * 365) / 280));

  const renderStepBody = () => {
    const key = STEPS[step].key;
    if (key === "welcome") {
      return `<div class="ob-step">
        <div class="ob-hero-mark" aria-hidden="true">🦊</div>
        <p class="ob-eyebrow">Welcome to Kitsune</p>
        <h2 class="ob-title">Let's build your reading sanctuary</h2>
        <p class="ob-sub">In under a minute, personalize your profile, pace, safety settings, and take a quick guided tour of everything Kitsune can do.</p>
        <div class="ob-fields-row">
          <label class="ob-field"><span>Display name</span><input class="field" id="ob-name" value="${esc(state.name)}" maxlength="24" placeholder="Your name"></label>
          <label class="ob-field"><span>Handle (optional)</span><input class="field" id="ob-handle" value="${esc(state.handle)}" maxlength="24" placeholder="kitsune_fan"></label>
        </div>
        <span class="ob-label">Pick a starter vibe</span>
        <div class="ob-vibe-grid" id="ob-vibes">
          ${VIBE_PRESETS.filter((v) => state.id !== "main" || !v.kids).map((v) => `<button type="button" class="ob-vibe${state.vibe === v.id ? " is-on" : ""}" data-vibe="${v.id}">
            <span class="ob-vibe-em">${v.emoji}</span>
            <strong>${esc(v.label)}</strong>
            <small>${esc(v.desc)}</small>
          </button>`).join("")}
        </div>
      </div>`;
    }
    if (key === "look") {
      return `<div class="ob-step">
        <p class="ob-eyebrow">Step 2 · Appearance</p>
        <h2 class="ob-title">Make your profile unmistakably yours</h2>
        <div id="ob-prev-slot">${previewCardHtml()}</div>
        <div class="ob-look-section">
          <span class="ob-label">Accent color</span>
          <div class="ob-swatches" id="ob-colors">
            ${PROFILE_COLORS.map((c) => `<button type="button" class="swatch" data-c="${c}" aria-pressed="${state.color === c}" style="background:${c}" aria-label="Color ${c}"></button>`).join("")}
          </div>
        </div>
        <div class="ob-look-section">
          <span class="ob-label">Banner gradient</span>
          <div class="ob-banners" id="ob-banners">
            ${PROFILE_BANNERS.map((b) => `<button type="button" class="ob-banner-btn" data-b="${b.id}" aria-pressed="${!state.bannerImage && state.banner === b.id}" style="background:${b.css}"><span>${esc(b.label)}</span></button>`).join("")}
          </div>
        </div>
        <div class="ob-look-section">
          <div class="ob-row-head"><span class="ob-label" style="margin:0">Avatar icon</span><button type="button" class="btn btn-sm btn-ghost" id="ob-av-reset">Use initial</button></div>
          <div class="ob-emojis" id="ob-emojis">
            ${PROFILE_AVATARS.map((em) => `<button type="button" class="ob-emoji-btn" data-em="${esc(em)}" aria-pressed="${state.avatar === em}">${em}</button>`).join("")}
          </div>
        </div>
      </div>`;
    }
    if (key === "taste") {
      return `<div class="ob-step">
        <p class="ob-eyebrow">Step 3 · Taste &amp; Pace</p>
        <h2 class="ob-title">What do you love to read?</h2>
        <div class="ob-look-section">
          <span class="ob-label">Favorite genres <em class="muted">(pick up to 5)</em></span>
          <div class="chips" id="ob-genres">
            ${PROFILE_GENRES.map((g) => `<button type="button" class="chip" data-g="${esc(g)}" aria-pressed="${state.genres.includes(g)}">${esc(g)}</button>`).join("")}
          </div>
        </div>
        <div class="ob-look-section">
          <span class="ob-label">Current reading mood</span>
          <div class="chips" id="ob-moods">
            ${PROFILE_MOODS.map((m) => `<button type="button" class="chip" data-m="${m.id}" aria-pressed="${state.mood === m.id}">${m.emoji} ${esc(m.label)}</button>`).join("")}
          </div>
        </div>
        <div class="ob-pace-box">
          <div class="ob-row-head">
            <span class="ob-label" style="margin:0">Daily reading goal</span>
            <strong id="ob-goal-lbl">${state.goalPages} pages/day</strong>
          </div>
          <input type="range" id="ob-goal-range" min="5" max="150" step="5" value="${state.goalPages}">
          <p class="ob-pace-hint" id="ob-goal-est">At this pace, you'll finish roughly <b>${estBooksPerYear()}</b> books a year.</p>
          <label class="ob-field" style="margin-top:8px"><span>Yearly challenge (titles to finish)</span><input class="field" id="ob-year-goal" type="number" min="1" max="500" value="${state.yearGoal}" style="max-width:140px"></label>
        </div>
      </div>`;
    }
    if (key === "safety") {
      return `<div class="ob-step">
        <p class="ob-eyebrow">Step 4 · Safety &amp; Privacy</p>
        <h2 class="ob-title">Set your comfort &amp; lock options</h2>
        <p class="ob-sub">Everything stays stored locally on this device. Adjust these anytime in Settings → Profiles.</p>
        <div class="ob-safety-list">
          ${state.id === "main" ? "" : `<label class="ob-toggle-card">
            <input type="checkbox" id="ob-kids" ${state.kids ? "checked" : ""}>
            <span><strong>Kids safe profile</strong><small>Public-domain books &amp; classic manga only; hides Discover, Trending Manga, AI, and Feeds.</small></span>
          </label>`}
          <label class="ob-field">
            <span>Content rating ceiling</span>
            <select class="field" id="ob-rating" ${state.kids ? "disabled" : ""}>
              ${PROFILE_RATINGS.map((r) => `<option value="${r.id}" ${state.maxRating === r.id ? "selected" : ""}>${esc(r.label)}</option>`).join("")}
            </select>
          </label>
          <label class="ob-toggle-card">
            <input type="checkbox" id="ob-mature" ${state.hideMature || state.kids ? "checked" : ""} ${state.kids ? "disabled" : ""}>
            <span><strong>Hide mature-tagged titles</strong><small>Filters mature entries from shelves and quick recommendations.</small></span>
          </label>
          <label class="ob-toggle-card">
            <input type="checkbox" id="ob-ask-launch" ${state.askOnLaunch ? "checked" : ""}>
            <span><strong>Ask "Who's reading?" on launch</strong><small>Great for shared devices with 2 or more profiles.</small></span>
          </label>
          <div class="ob-pin-card">
            <label class="ob-field"><span>Optional PIN lock (4–8 digits)</span><input class="field" id="ob-pin" type="password" inputmode="numeric" maxlength="8" value="${esc(state.pin)}" placeholder="Leave empty for no PIN" autocomplete="off" style="max-width:220px"></label>
            <label class="check" style="margin-top:8px"><input type="checkbox" id="ob-lock-enter" ${state.lockOnEnter ? "checked" : ""}> Require PIN when switching into this profile</label>
          </div>
        </div>
      </div>`;
    }
    if (key === "tour") {
      const card = TOUR_CARDS[tourIdx];
      return `<div class="ob-step">
        <p class="ob-eyebrow">Step 5 · Interactive Tour (${tourIdx + 1} of ${TOUR_CARDS.length})</p>
        <h2 class="ob-title">Explore Kitsune's core features</h2>
        <div class="ob-tour-tabs">
          ${TOUR_CARDS.map((t, i) => `<button type="button" class="ob-tour-pill${i === tourIdx ? " is-on" : ""}" data-tidx="${i}">${esc(t.badge)}</button>`).join("")}
        </div>
        <div class="ob-tour-card">
          <div class="ob-tour-icon">${icon(card.icon)}</div>
          <span class="ob-tour-badge">${esc(card.badge)}</span>
          <h3>${esc(card.title)}</h3>
          <p>${esc(card.desc)}</p>
          <div class="ob-tour-tip">💡 ${esc(card.tip)}</div>
          <div class="ob-kbd-row" aria-label="Helpful keyboard shortcuts">
            <span><kbd>⌘K</kbd> Search</span>
            <span><kbd>←</kbd><kbd>→</kbd> Turn page</span>
            <span><kbd>F</kbd> Fullscreen</span>
            <span><kbd>B</kbd> Bookmark</span>
            <span><kbd>Esc</kbd> Close</span>
          </div>
          <div class="ob-tour-actions">
            <button type="button" class="btn btn-sm" id="ob-tour-prev" ${tourIdx === 0 ? "disabled" : ""}>← Previous</button>
            <button type="button" class="btn btn-sm btn-accent" id="ob-tour-try">${esc(card.cta)}</button>
            <button type="button" class="btn btn-sm" id="ob-tour-next">${tourIdx === TOUR_CARDS.length - 1 ? "Finish tour →" : "Next feature →"}</button>
          </div>
        </div>
      </div>`;
    }
    return `<div class="ob-step ob-done">
      <div class="ob-confetti-burst" aria-hidden="true">✨</div>
      <p class="ob-eyebrow">You're all set</p>
      <h2 class="ob-title">Welcome home, ${esc(state.name || "Reader")}!</h2>
      <p class="ob-sub">Your profile is saved and ready. Take the live UI spotlight tour to point out controls right on screen, or jump straight into reading.</p>
      ${previewCardHtml(true)}
      <div class="ob-launch-grid">
        <button type="button" class="ob-launch-btn is-primary" id="ob-go-spot">
          <span>🎯</span><strong>Live UI Spotlight Tour</strong><small>Guided walkthrough on the real interface</small>
        </button>
        <button type="button" class="ob-launch-btn" id="ob-go-profile">
          <span>🦊</span><strong>Open My Profile</strong><small>See goals, milestones &amp; PNG card</small>
        </button>
        <button type="button" class="ob-launch-btn" id="ob-go-books">
          <span>📚</span><strong>Browse Free Books</strong><small>Start reading or listening immediately</small>
        </button>
        <button type="button" class="ob-launch-btn" id="ob-go-library">
          <span>🗂️</span><strong>Open My Library</strong><small>Import CBZ, PDF, or EPUB files</small>
        </button>
      </div>
    </div>`;
  };

  const draw = () => {
    const pct = Math.round(((step + 1) / STEPS.length) * 100);
    root.innerHTML = `<div class="ob-backdrop" data-ob-dismiss></div>
      <div class="ob-card">
        <div class="ob-top">
          <div class="ob-progress-track" aria-hidden="true"><i style="width:${pct}%"></i></div>
          <div class="ob-steps-nav" role="tablist" aria-label="Onboarding steps">
            ${STEPS.map((s, i) => `<button type="button" class="ob-dot${i === step ? " is-active" : i < step ? " is-done" : ""}" data-step="${i}" role="tab" aria-selected="${i === step}">${i < step ? "✓" : i + 1}<span>${esc(s.label)}</span></button>`).join("")}
          </div>
          <button type="button" class="ob-close" id="ob-close" aria-label="Close tutorial">✕</button>
        </div>
        <div class="ob-body">${renderStepBody()}</div>
        <div class="ob-foot">
          <button type="button" class="btn btn-ghost btn-sm" id="ob-skip">${step === STEPS.length - 1 ? "Close" : "Skip for now"}</button>
          <div class="ob-foot-nav">
            ${step > 0 ? `<button type="button" class="btn" id="ob-back">← Back</button>` : ""}
            ${step < STEPS.length - 1
              ? `<button type="button" class="btn btn-accent" id="ob-next">${step === 0 ? "Get started →" : "Continue →"}</button>`
              : `<button type="button" class="btn btn-accent" id="ob-finish">Start reading</button>`}
          </div>
        </div>
      </div>`;

    // Global nav handlers
    $("#ob-close", root).onclick = dismissAndClose;
    $("[data-ob-dismiss]", root).onclick = dismissAndClose;
    $("#ob-skip", root).onclick = step === STEPS.length - 1 ? () => finishAndClose() : dismissAndClose;
    $("#ob-back", root)?.addEventListener("click", () => { step = Math.max(0, step - 1); draw(); });
    $("#ob-next", root)?.addEventListener("click", () => {
      if (step === 3 && state.pin && state.pin.replace(/\D/g, "").length < 4) {
        toast("Use 4–8 digits for the PIN, or leave it empty.");
        return;
      }
      saveProfileDraft();
      step = Math.min(STEPS.length - 1, step + 1);
      draw();
    });
    $("#ob-finish", root)?.addEventListener("click", () => finishAndClose());

    $$("[data-step]", root).forEach((b) => {
      b.onclick = () => {
        saveProfileDraft();
        step = Number(b.dataset.step) || 0;
        draw();
      };
    });

    // Step-specific bindings
    const k = STEPS[step].key;
    if (k === "welcome") {
      $("#ob-name", root).oninput = (e) => { state.name = e.target.value; };
      $("#ob-handle", root).oninput = (e) => { state.handle = e.target.value.replace(/^@+/, "").replace(/[^a-zA-Z0-9._-]/g, ""); };
      $("#ob-vibes", root).onclick = (e) => {
        const b = e.target.closest("[data-vibe]");
        if (!b) return;
        const v = VIBE_PRESETS.find((x) => x.id === b.dataset.vibe);
        if (!v) return;
        state.vibe = v.id;
        state.mood = v.mood;
        state.banner = v.banner;
        state.bannerImage = "";
        state.color = v.color;
        state.genres = [...v.genres];
        state.goalPages = v.goalPages;
        if (state.id !== "main") {
          state.kids = v.kids;
          if (v.kids) { state.maxRating = "kids"; state.hideMature = true; }
        }
        draw();
      };
    } else if (k === "look") {
      const updatePrev = () => { const slot = $("#ob-prev-slot", root); if (slot) slot.innerHTML = previewCardHtml(); };
      $("#ob-colors", root).onclick = (e) => {
        const b = e.target.closest("[data-c]");
        if (!b) return;
        state.color = b.dataset.c;
        $$("#ob-colors .swatch", root).forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
        updatePrev();
      };
      $("#ob-banners", root).onclick = (e) => {
        const b = e.target.closest("[data-b]");
        if (!b) return;
        state.banner = b.dataset.b;
        state.bannerImage = "";
        $$("#ob-banners .ob-banner-btn", root).forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
        updatePrev();
      };
      $("#ob-emojis", root).onclick = (e) => {
        const b = e.target.closest("[data-em]");
        if (!b) return;
        state.avatar = b.dataset.em;
        $$("#ob-emojis .ob-emoji-btn", root).forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
        updatePrev();
      };
      $("#ob-av-reset", root).onclick = () => {
        state.avatar = "";
        $$("#ob-emojis .ob-emoji-btn", root).forEach((x) => x.setAttribute("aria-pressed", "false"));
        updatePrev();
      };
    } else if (k === "taste") {
      $("#ob-genres", root).onclick = (e) => {
        const b = e.target.closest("[data-g]");
        if (!b) return;
        const g = b.dataset.g;
        if (state.genres.includes(g)) state.genres = state.genres.filter((x) => x !== g);
        else if (state.genres.length < 5) state.genres = [...state.genres, g];
        else { toast("Pick up to 5 favorite genres."); return; }
        b.setAttribute("aria-pressed", String(state.genres.includes(g)));
      };
      $("#ob-moods", root).onclick = (e) => {
        const b = e.target.closest("[data-m]");
        if (!b) return;
        state.mood = b.dataset.m;
        $$("#ob-moods .chip", root).forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      };
      $("#ob-goal-range", root).oninput = (e) => {
        state.goalPages = Number(e.target.value) || 25;
        $("#ob-goal-lbl", root).textContent = `${state.goalPages} pages/day`;
        $("#ob-goal-est", root).innerHTML = `At this pace, you'll finish roughly <b>${estBooksPerYear()}</b> books a year.`;
      };
      $("#ob-year-goal", root).oninput = (e) => {
        state.yearGoal = Math.max(1, Math.min(500, Number(e.target.value) || 12));
      };
    } else if (k === "safety") {
      const kidsEl = $("#ob-kids", root);
      const ratingEl = $("#ob-rating", root);
      const matEl = $("#ob-mature", root);
      kidsEl?.addEventListener("change", () => {
        state.kids = kidsEl.checked;
        if (state.kids) {
          state.maxRating = "kids";
          state.hideMature = true;
          ratingEl.value = "kids";
          ratingEl.disabled = true;
          matEl.checked = true;
          matEl.disabled = true;
        } else {
          ratingEl.disabled = false;
          matEl.disabled = false;
          if (state.maxRating === "kids") { state.maxRating = "teen"; ratingEl.value = "teen"; }
        }
      });
      ratingEl.onchange = () => {
        state.maxRating = ratingEl.value;
        if (state.maxRating !== "all") { state.hideMature = true; matEl.checked = true; }
      };
      matEl.onchange = () => { state.hideMature = matEl.checked; };
      $("#ob-ask-launch", root).onchange = (e) => { state.askOnLaunch = e.target.checked; };
      $("#ob-pin", root).oninput = (e) => { state.pin = e.target.value.replace(/\D/g, "").slice(0, 8); };
      $("#ob-lock-enter", root).onchange = (e) => { state.lockOnEnter = e.target.checked; };
    } else if (k === "tour") {
      $$("[data-tidx]", root).forEach((b) => { b.onclick = () => { tourIdx = Number(b.dataset.tidx) || 0; draw(); }; });
      $("#ob-tour-prev", root).onclick = () => { if (tourIdx > 0) { tourIdx--; draw(); } };
      $("#ob-tour-next", root).onclick = () => {
        if (tourIdx < TOUR_CARDS.length - 1) { tourIdx++; draw(); }
        else { step++; draw(); }
      };
      $("#ob-tour-try", root).onclick = async () => {
        const card = TOUR_CARDS[tourIdx];
        if (card.action === "palette") {
          finishAndClose();
          const { openPalette } = await import("./palette.js");
          setTimeout(() => openPalette(), 120);
        } else if (card.hash) {
          finishAndClose({ goHash: card.hash });
        }
      };
    } else if (k === "done") {
      spawnCelebration($(".ob-card", root));
      $("#ob-go-spot", root).onclick = () => finishAndClose({ runSpot: true });
      $("#ob-go-profile", root).onclick = () => finishAndClose({ goHash: "profile" });
      $("#ob-go-books", root).onclick = () => finishAndClose({ goHash: "books" });
      $("#ob-go-library", root).onclick = () => finishAndClose({ goHash: "library" });
    }
  };

  const onKey = (e) => {
    if (!root.isConnected) { window.removeEventListener("keydown", onKey); return; }
    if (e.key === "Escape") { e.preventDefault(); dismissAndClose(); }
  };
  window.addEventListener("keydown", onKey);

  draw();
  return { close: dismissAndClose };
}

// Live floating DOM spotlight coach-mark tour
const SPOT_STEPS = [
  {
    selector: "#profile-btn, #profile-btn-m",
    title: "Your Reader Profile",
    body: "Click here anytime to view your #profile page, edit your avatar & banner, switch readers, or lock with a PIN.",
  },
  {
    selector: "#nav, #tabbar",
    title: "Core Navigation",
    body: "Jump between Home, your Library, Free Books, Manga, Browser, World, and Tools & Suites in one click.",
  },
  {
    selector: ".side-search, #search-btn, [data-palette]",
    title: "Instant Command Search",
    body: "Press ⌘K (or /) from anywhere in Kitsune to search your shelf, open tools, or run profile actions.",
  },
  {
    selector: "#view, main",
    title: "Your Reading Workspace",
    body: "Every view stays fast, offline-capable, and scoped to the active profile. You're ready to explore!",
  },
];

export function startSpotlightTour() {
  closeActiveOverlay();
  closeSpotTour();

  const steps = SPOT_STEPS.map((s) => {
    const el = s.selector.split(",").map((sel) => document.querySelector(sel.trim())).find((node) => {
      if (!node) return false;
      const r = node.getBoundingClientRect();
      return r.width > 8 && r.height > 8;
    });
    return { ...s, el };
  }).filter((s) => s.el);

  if (!steps.length) {
    toast("Tour complete! Open #profile anytime to customize your setup.");
    return;
  }

  let idx = 0;
  const root = document.createElement("div");
  root.className = "ob-spot-root";
  root.innerHTML = `<div class="ob-spot-ring"></div><div class="ob-spot-card" role="dialog" aria-modal="true"></div>`;
  document.body.appendChild(root);

  const ring = $(".ob-spot-ring", root);
  const card = $(".ob-spot-card", root);

  const position = () => {
    const s = steps[idx];
    const r = s.el.getBoundingClientRect();
    const pad = 6;
    const top = Math.max(4, r.top - pad);
    const left = Math.max(4, r.left - pad);
    const width = Math.min(window.innerWidth - 8, r.width + pad * 2);
    const height = Math.min(window.innerHeight - 8, r.height + pad * 2);
    ring.style.top = `${top}px`;
    ring.style.left = `${left}px`;
    ring.style.width = `${width}px`;
    ring.style.height = `${height}px`;

    // Place card near target without clipping off-screen
    const cw = Math.min(340, window.innerWidth - 24);
    card.style.width = `${cw}px`;
    let cTop = top + height + 14;
    if (cTop + 190 > window.innerHeight) cTop = Math.max(12, top - 190);
    let cLeft = Math.max(12, Math.min(window.innerWidth - cw - 12, left));
    if (width > window.innerWidth * 0.65) {
      cTop = Math.max(12, Math.min(window.innerHeight - 200, window.innerHeight / 2 - 90));
      cLeft = Math.max(12, (window.innerWidth - cw) / 2);
    }
    card.style.top = `${cTop}px`;
    card.style.left = `${cLeft}px`;
  };

  const renderCard = () => {
    const s = steps[idx];
    s.el.scrollIntoView?.({ behavior: "smooth", block: "nearest", inline: "nearest" });
    card.innerHTML = `<div class="ob-spot-meta"><span>Spotlight Tour</span><span>${idx + 1} / ${steps.length}</span></div>
      <h4>${esc(s.title)}</h4>
      <p>${esc(s.body)}</p>
      <div class="ob-spot-actions">
        <button type="button" class="btn btn-sm btn-ghost" data-sp-skip>Skip</button>
        <div style="display:flex;gap:6px">
          ${idx > 0 ? `<button type="button" class="btn btn-sm" data-sp-prev>Back</button>` : ""}
          <button type="button" class="btn btn-sm btn-accent" data-sp-next>${idx === steps.length - 1 ? "Done ✓" : "Next →"}</button>
        </div>
      </div>`;
    position();
    $("[data-sp-skip]", card).onclick = closeSpotTour;
    $("[data-sp-prev]", card)?.addEventListener("click", () => { idx = Math.max(0, idx - 1); renderCard(); });
    $("[data-sp-next]", card).onclick = () => {
      if (idx < steps.length - 1) { idx++; renderCard(); }
      else { markOnboardingDone(); closeSpotTour(); toast("All set—happy reading!"); }
    };
  };

  const onResize = () => position();
  const onKey = (e) => {
    if (!root.isConnected) return;
    if (e.key === "Escape") closeSpotTour();
    else if (e.key === "ArrowRight") { if (idx < steps.length - 1) { idx++; renderCard(); } }
    else if (e.key === "ArrowLeft") { if (idx > 0) { idx--; renderCard(); } }
  };
  window.addEventListener("resize", onResize);
  window.addEventListener("keydown", onKey);
  activeSpot = {
    root,
    cleanup: () => {
      window.removeEventListener("resize", onResize);
      window.removeEventListener("keydown", onKey);
    },
  };

  renderCard();
}

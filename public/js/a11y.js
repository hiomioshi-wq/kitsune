// Kitsune Accessibility Suite: color filters, reading ruler, text spacing, bionic reading,
// screen tint & dimmer, read-aloud helper, sound captions, presets, and quick panel.
import { $, $$, esc, icon, modal, toast } from "./util.js";
import { settings, saveSettings, DEFAULT_SETTINGS, applyA11y } from "./store.js";

export const A11Y_EXTRA_DEFAULTS = {
  colorFilter: "none",     // none | protanopia | deuteranopia | tritanopia | grayscale | inverted
  screenTint: "none",      // none | warm | amber | sepia | green | rose
  dimmer: "0",             // 0 | 15 | 30 | 45
  lineHeight: "default",   // default | relaxed | spacious
  letterSpacing: "default",// default | wide | wider
  wordSpacing: "default",  // default | wide | wider
  paraSpacing: "default",  // default | relaxed | spacious
  toastDuration: "normal", // normal | long | sticky
  readingRuler: false,
  readingRulerSubtle: false,
  bionicReading: false,
  noItalics: false,
  bigCursor: false,
  noTransparency: false,
  alwaysScrollbars: false,
  borderControls: false,
  simpleUi: false,
  pauseMedia: false,
  soundCaptions: false,
  ttsHelper: false,
  focusMode: false,
  readingBar: false,
  focusTrail: false,
  dwellClick: false,
  dwellMs: "1200",
  showLabels: false,
  loupe: false,
  visualFlash: false,
  contrastTheme: "none",   // none | hc-dark | hc-light | paper
  measure: "default",      // default | narrow | wide
  highlightLinks: false,
  highlightHeadings: false,
  paraHighlight: false,
  highlightInputs: false,
  noSmoothScroll: false,
  crosshair: false,
  boldText: false,
  hideImages: false,
  oneHanded: "none",       // none | left | right
  pageButtons: false,
  announceRoutes: false,
  muteAudio: false,
  quickBar: false,
  rulerColor: "accent",    // accent | yellow | blue | green | pink
  rulerHeight: "normal",   // compact | normal | tall
  showLandmarks: false,
  focusNumbers: false,
  readingMask: false,
  clickRipple: false,
  bigKbd: false,
};

export const A11Y_PRESETS = {
  default: {
    label: "Reset to default",
    desc: "Turns off all custom accessibility adjustments.",
    values: { ...DEFAULT_SETTINGS.a11y, ...A11Y_EXTRA_DEFAULTS },
  },
  lowVision: {
    label: "Low vision",
    desc: "Larger text, Hyperlegible font, higher contrast, strong focus rings, underlines, larger controls, crisp borders, always-on scrollbars.",
    values: {
      font: "hyperlegible",
      scale: "125",
      underline: true,
      focus: true,
      contrast: true,
      targets: true,
      borderControls: true,
      alwaysScrollbars: true,
      noTransparency: true,
      bigCursor: true,
    },
  },
  dyslexia: {
    label: "Dyslexia friendly",
    desc: "OpenDyslexic font, relaxed line/letter/word spacing, no italics, reading ruler, warm screen tint.",
    values: {
      font: "dyslexic",
      lineHeight: "relaxed",
      letterSpacing: "wide",
      wordSpacing: "wide",
      paraSpacing: "relaxed",
      noItalics: true,
      readingRuler: true,
      screenTint: "warm",
    },
  },
  sensory: {
    label: "Calm & migraine",
    desc: "Reduce motion, pause animations, opaque surfaces, simplified interface, warm tint, 15% screen dimmer.",
    values: {
      motion: "reduce",
      pauseMedia: true,
      noTransparency: true,
      simpleUi: true,
      screenTint: "warm",
      dimmer: "15",
    },
  },
  motor: {
    label: "Motor & keyboard",
    desc: "Larger controls, strong focus outlines, always-on scrollbars, extended notices, untimed fishing, deliberate VN advance.",
    values: {
      targets: true,
      focus: true,
      alwaysScrollbars: true,
      borderControls: true,
      toastDuration: "long",
      shortcuts: true,
      untimedFishing: true,
      explicitDialogueControls: true,
      worldStepControls: true,
    },
  },
};

const CVD_SVG = `<svg id="a11y-svg-filters" width="0" height="0" aria-hidden="true" focusable="false" style="position:absolute;pointer-events:none;overflow:hidden">
  <defs>
    <filter id="a11y-filter-protanopia">
      <feColorMatrix type="matrix" values="
        0.567 0.433 0     0 0
        0.558 0.442 0     0 0
        0     0.242 0.758 0 0
        0     0     0     1 0"/>
    </filter>
    <filter id="a11y-filter-deuteranopia">
      <feColorMatrix type="matrix" values="
        0.625 0.375 0   0 0
        0.7   0.3   0   0 0
        0     0.3   0.7 0 0
        0     0     0   1 0"/>
    </filter>
    <filter id="a11y-filter-tritanopia">
      <feColorMatrix type="matrix" values="
        0.95 0.05  0     0 0
        0    0.433 0.567 0 0
        0    0.475 0.525 0 0
        0    0     0     1 0"/>
    </filter>
  </defs>
</svg>`;

const ensureNode = (id, tag = "div", html = "") => {
  let el = document.getElementById(id);
  if (!el && document.body) {
    el = document.createElement(tag);
    el.id = id;
    el.setAttribute("aria-hidden", "true");
    if (html) el.innerHTML = html;
    document.body.appendChild(el);
  }
  return el;
};

let svgInjected = false;
function ensureSvgFilters() {
  if (svgInjected || !document.body || document.getElementById("a11y-svg-filters")) return;
  svgInjected = true;
  document.body.insertAdjacentHTML("beforeend", CVD_SVG);
}

// --- Reading Ruler ---
let rulerBound = false;
let rulerY = Math.round(window.innerHeight * 0.4);
function placeRuler(y) {
  rulerY = Math.max(20, Math.min(window.innerHeight - 20, y));
  const el = document.getElementById("a11y-ruler");
  if (el) el.style.top = rulerY + "px";
}
function bindRuler() {
  if (rulerBound) return;
  rulerBound = true;
  let raf = 0, lastY = 0;
  window.addEventListener("pointermove", (e) => {
    if (!document.documentElement.classList.contains("a11y-ruler")) return;
    lastY = e.clientY;
    if (raf) return;
    raf = requestAnimationFrame(() => { raf = 0; placeRuler(lastY); });
  }, { passive: true });
  document.addEventListener("focusin", (e) => {
    if (!document.documentElement.classList.contains("a11y-ruler")) return;
    const rect = e.target?.getBoundingClientRect?.();
    if (rect && rect.height > 0) placeRuler(rect.top + rect.height / 2);
  });
}

// --- Bionic / Emphasis Reading (reversible TreeWalker) ---
const BIONIC_SKIP = "script, style, svg, code, pre, kbd, input, textarea, select, button, [contenteditable], .visually-hidden, .a11y-bw, #a11y-tts-bar, #a11y-caption, .nav, .tabbar, .topbar, .side";
const BIONIC_SELECTOR = "main p, main li, main dd, main blockquote, .book-body p, .prose p, .pgt-text p";

function boldPrefixLen(len) {
  if (len <= 1) return 1;
  if (len <= 3) return 1;
  if (len <= 5) return 2;
  if (len <= 8) return 3;
  return Math.ceil(len * 0.42);
}

function restoreBionic(root = document) {
  const wraps = root.querySelectorAll("span[data-a11y-bionic]");
  wraps.forEach((span) => {
    const parent = span.parentNode;
    if (!parent) return;
    parent.replaceChild(document.createTextNode(span.textContent || ""), span);
    parent.normalize();
  });
}

export function applyBionicReading(enabled) {
  if (!enabled) {
    restoreBionic(document);
    return;
  }
  const containers = document.querySelectorAll(BIONIC_SELECTOR);
  containers.forEach((el) => {
    if (el.closest(BIONIC_SKIP) || el.querySelector("[data-a11y-bionic]")) return;
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, {
      acceptNode(node) {
        if (!node.nodeValue || !node.nodeValue.trim()) return NodeFilter.FILTER_REJECT;
        if (node.parentElement?.closest(BIONIC_SKIP)) return NodeFilter.FILTER_REJECT;
        return NodeFilter.FILTER_ACCEPT;
      },
    });
    const nodes = [];
    let n;
    while ((n = walker.nextNode())) nodes.push(n);
    for (const textNode of nodes) {
      const txt = textNode.nodeValue || "";
      if (!/[A-Za-zÀ-ÖØ-öø-ÿ]{2,}/.test(txt)) continue;
      const frag = document.createDocumentFragment();
      const wrap = document.createElement("span");
      wrap.setAttribute("data-a11y-bionic", "1");
      const parts = txt.split(/(\s+)/);
      for (const part of parts) {
        if (!part) continue;
        if (/^\s+$/.test(part)) {
          wrap.appendChild(document.createTextNode(part));
          continue;
        }
        const m = /^([^A-Za-zÀ-ÖØ-öø-ÿ]*)([A-Za-zÀ-ÖØ-öø-ÿ]+)([^A-Za-zÀ-ÖØ-öø-ÿ]*)$/.exec(part);
        if (!m || m[2].length < 2) {
          wrap.appendChild(document.createTextNode(part));
          continue;
        }
        const [, pre, word, post] = m;
        const k = boldPrefixLen(word.length);
        if (pre) wrap.appendChild(document.createTextNode(pre));
        const b = document.createElement("span");
        b.className = "a11y-bw";
        b.textContent = word.slice(0, k);
        wrap.appendChild(b);
        if (word.length > k) wrap.appendChild(document.createTextNode(word.slice(k)));
        if (post) wrap.appendChild(document.createTextNode(post));
      }
      frag.appendChild(wrap);
      textNode.parentNode?.replaceChild(frag, textNode);
    }
  });
}

// --- Sound Captions ---
const SFX_LABELS = {
  tap: "Tap sound",
  toggle: "Toggle sound",
  hover: "Hover tick",
  open: "Dialog opened",
  close: "Dialog closed",
  turn: "Page turn sound",
  done: "Story complete chime",
  bookmark: "Bookmark chime",
  success: "Success chime",
  error: "Error tone",
  choice: "Choice selected",
  blip: "Text blip",
  ticket: "Ticket chime",
  spin: "Wheel spin",
  fortune: "Fortune chime",
  plush: "Plush pop",
};
let captionTimer = 0;
let captionBound = false;
function bindCaptions() {
  if (captionBound) return;
  captionBound = true;
  document.addEventListener("kitsune:sfx", (e) => {
    if (!settings.a11y?.soundCaptions) return;
    const kind = e.detail?.kind;
    if (!kind || kind === "hover" || kind === "blip") return;
    const cap = ensureNode("a11y-caption", "div");
    if (!cap) return;
    cap.setAttribute("role", "status");
    cap.setAttribute("aria-live", "polite");
    cap.removeAttribute("aria-hidden");
    cap.innerHTML = `${icon("speak")}<span>${esc(SFX_LABELS[kind] || kind)}</span>`;
    cap.classList.add("is-on");
    clearTimeout(captionTimer);
    captionTimer = setTimeout(() => cap.classList.remove("is-on"), 1500);
  });
}

// --- Read Selection / Page Aloud Helper ---
let ttsBar = null;
function ensureTtsBar() {
  if (ttsBar && ttsBar.isConnected) return ttsBar;
  if (!document.body) return null;
  ttsBar = document.createElement("div");
  ttsBar.id = "a11y-tts-bar";
  ttsBar.setAttribute("role", "region");
  ttsBar.setAttribute("aria-label", "Read aloud controls");
  ttsBar.hidden = true;
  ttsBar.innerHTML = `
    <span class="a11y-tts-label">${icon("speak")} Read aloud</span>
    <button class="btn btn-sm" type="button" id="a11y-tts-play" aria-label="Read selection or page">Play</button>
    <button class="btn btn-sm" type="button" id="a11y-tts-pause" aria-label="Pause or resume reading">Pause</button>
    <button class="btn btn-sm" type="button" id="a11y-tts-stop" aria-label="Stop reading">Stop</button>
    <select class="field" id="a11y-tts-rate" aria-label="Speaking rate">
      <option value="0.75">0.75×</option>
      <option value="1" selected>1×</option>
      <option value="1.25">1.25×</option>
      <option value="1.5">1.5×</option>
      <option value="2">2×</option>
    </select>
    <select class="field" id="a11y-tts-voice" aria-label="Voice">
      <option value="">Default voice</option>
    </select>
    <button class="btn btn-sm" type="button" id="a11y-tts-copy" aria-label="Copy readable text">Copy</button>
    <button class="icon-btn" type="button" id="a11y-tts-close" aria-label="Hide read aloud bar">${icon("x")}</button>
  `;
  document.body.appendChild(ttsBar);
  const populateVoices = () => {
    const sel = $("#a11y-tts-voice", ttsBar);
    if (!sel || !("speechSynthesis" in window)) return;
    const voices = speechSynthesis.getVoices();
    if (!voices.length) return;
    let savedVoice = "";
    try { savedVoice = localStorage.getItem("kitsune.a11y.ttsVoice") || ""; } catch {}
    sel.innerHTML = `<option value="">Default voice</option>` + voices.map((v) =>
      `<option value="${esc(v.name)}"${v.name === savedVoice ? " selected" : ""}>${esc(v.name)} (${esc(v.lang)})</option>`
    ).join("");
  };
  populateVoices();
  try { window.speechSynthesis?.addEventListener?.("voiceschanged", populateVoices); } catch {}
  $("#a11y-tts-voice", ttsBar).onchange = (e) => {
    try { localStorage.setItem("kitsune.a11y.ttsVoice", e.target.value); } catch {}
  };
  $("#a11y-tts-copy", ttsBar).onclick = async () => {
    const sel = String(window.getSelection?.() || "").trim();
    const txt = sel || ((document.getElementById("view") || document.body)?.innerText || "").replace(/\s+/g, " ").trim();
    try {
      await navigator.clipboard.writeText(txt);
      toast(sel ? "Copied selected text." : "Copied page text.");
    } catch {
      toast("Couldn't copy text.");
    }
  };
  $("#a11y-tts-play", ttsBar).onclick = () => readSelectionOrPage();
  $("#a11y-tts-pause", ttsBar).onclick = () => {
    if (!("speechSynthesis" in window)) return;
    if (speechSynthesis.paused) {
      speechSynthesis.resume();
      $("#a11y-tts-pause", ttsBar).textContent = "Pause";
    } else if (speechSynthesis.speaking) {
      speechSynthesis.pause();
      $("#a11y-tts-pause", ttsBar).textContent = "Resume";
    }
  };
  $("#a11y-tts-stop", ttsBar).onclick = () => stopReadAloud();
  $("#a11y-tts-rate", ttsBar).onchange = (e) => {
    try { localStorage.setItem("kitsune.a11y.ttsRate", e.target.value); } catch {}
  };
  $("#a11y-tts-close", ttsBar).onclick = () => {
    stopReadAloud();
    settings.a11y.ttsHelper = false;
    saveSettings();
  };
  try {
    const saved = localStorage.getItem("kitsune.a11y.ttsRate");
    if (saved) $("#a11y-tts-rate", ttsBar).value = saved;
  } catch {}
  return ttsBar;
}

export function stopReadAloud() {
  try { window.speechSynthesis?.cancel(); } catch {}
  const btn = document.getElementById("a11y-tts-pause");
  if (btn) btn.textContent = "Pause";
}

export function readSelectionOrPage() {
  if (!("speechSynthesis" in window)) {
    toast("Read aloud isn't supported in this browser.");
    return;
  }
  const selected = String(window.getSelection?.() || "").trim();
  const main = document.getElementById("view") || document.body;
  const text = selected || (main?.innerText || "").replace(/\s+/g, " ").trim().slice(0, 6000);
  if (!text) {
    toast("No readable text found on this page.");
    return;
  }
  stopReadAloud();
  const bar = ensureTtsBar();
  if (bar && settings.a11y?.ttsHelper) bar.hidden = false;
  const u = new SpeechSynthesisUtterance(text);
  const rateSel = document.getElementById("a11y-tts-rate");
  let savedRate = 1;
  try { savedRate = Number(localStorage.getItem("kitsune.a11y.ttsRate")) || 1; } catch {}
  u.rate = rateSel ? Number(rateSel.value) || savedRate : savedRate;
  try {
    const savedVoice = document.getElementById("a11y-tts-voice")?.value || localStorage.getItem("kitsune.a11y.ttsVoice") || "";
    if (savedVoice) {
      const match = speechSynthesis.getVoices().find((v) => v.name === savedVoice);
      if (match) u.voice = match;
    }
  } catch {}
  u.onend = () => { toast("Finished reading aloud."); };
  u.onerror = () => { toast("Couldn't read aloud."); };
  speechSynthesis.speak(u);
  toast(selected ? "Reading selected text aloud." : "Reading page aloud.");
}

// --- Apply all extended accessibility settings ---
export function applyA11yExtras(a = settings.a11y || {}) {
  const root = document.documentElement;
  if (a.colorFilter && a.colorFilter !== "none") {
    ensureSvgFilters();
    root.dataset.a11yCvd = a.colorFilter;
  } else {
    delete root.dataset.a11yCvd;
  }
  if (a.screenTint && a.screenTint !== "none") root.dataset.a11yTint = a.screenTint;
  else delete root.dataset.a11yTint;
  if (a.dimmer && a.dimmer !== "0") root.dataset.a11yDim = String(a.dimmer);
  else delete root.dataset.a11yDim;
  if ((a.screenTint && a.screenTint !== "none") || (a.dimmer && a.dimmer !== "0")) {
    ensureNode("a11y-tint-overlay", "div");
  }

  for (const [prop, attr] of [
    ["lineHeight", "a11yLh"],
    ["letterSpacing", "a11yLs"],
    ["wordSpacing", "a11yWs"],
    ["paraSpacing", "a11yPs"],
  ]) {
    if (a[prop] && a[prop] !== "default") root.dataset[attr] = a[prop];
    else delete root.dataset[attr];
  }

  root.classList.toggle("a11y-no-italics", !!a.noItalics);
  root.classList.toggle("a11y-big-cursor", !!a.bigCursor);
  root.classList.toggle("a11y-no-transparency", !!a.noTransparency);
  root.classList.toggle("a11y-scrollbars", !!a.alwaysScrollbars);
  root.classList.toggle("a11y-borders", !!a.borderControls);
  root.classList.toggle("a11y-simple", !!a.simpleUi);
  root.classList.toggle("a11y-pause-media", !!a.pauseMedia);
  root.classList.toggle("a11y-ruler", !!a.readingRuler);
  root.classList.toggle("a11y-ruler-subtle", !!a.readingRulerSubtle);
  root.classList.toggle("a11y-focus-mode", !!a.focusMode);
  root.classList.toggle("a11y-reading-bar", !!a.readingBar);
  root.classList.toggle("a11y-focus-trail", !!a.focusTrail);
  root.classList.toggle("a11y-visual-flash", !!a.visualFlash);
  if (a.contrastTheme && a.contrastTheme !== "none") root.dataset.a11yTheme = a.contrastTheme;
  else delete root.dataset.a11yTheme;
  if (a.measure && a.measure !== "default") root.dataset.a11yMeasure = a.measure;
  else delete root.dataset.a11yMeasure;
  root.classList.toggle("a11y-hl-links", !!a.highlightLinks);
  root.classList.toggle("a11y-hl-headings", !!a.highlightHeadings);
  root.classList.toggle("a11y-para-hl", !!a.paraHighlight);
  root.classList.toggle("a11y-hl-inputs", !!a.highlightInputs);
  root.classList.toggle("a11y-no-smooth", !!a.noSmoothScroll);
  root.classList.toggle("a11y-crosshair", !!a.crosshair);
  if (a.crosshair) {
    ensureNode("a11y-crosshair-x", "div");
    ensureNode("a11y-crosshair-y", "div");
    bindCrosshair();
  }
  root.classList.toggle("a11y-bold-text", !!a.boldText);
  root.classList.toggle("a11y-hide-images", !!a.hideImages);
  if (a.oneHanded && a.oneHanded !== "none") root.dataset.a11yHanded = a.oneHanded;
  else delete root.dataset.a11yHanded;
  root.classList.toggle("a11y-page-btns", !!a.pageButtons);
  if (a.pageButtons) ensurePageButtons();
  applyMuteAudio(!!a.muteAudio);
  if (a.rulerColor && a.rulerColor !== "accent") root.dataset.a11yRulerC = a.rulerColor;
  else delete root.dataset.a11yRulerC;
  if (a.rulerHeight && a.rulerHeight !== "normal") root.dataset.a11yRulerH = a.rulerHeight;
  else delete root.dataset.a11yRulerH;
  root.classList.toggle("a11y-quick-bar", !!a.quickBar);
  if (a.quickBar) ensureQuickBar();
  root.classList.toggle("a11y-landmarks", !!a.showLandmarks);
  applyFocusNumbers(!!a.focusNumbers);
  root.classList.toggle("a11y-mask", !!a.readingMask);
  if (a.readingMask) {
    ensureNode("a11y-mask-top", "div");
    ensureNode("a11y-mask-bottom", "div");
    bindMask();
  }
  root.classList.toggle("a11y-big-kbd", !!a.bigKbd);
  if (a.clickRipple) bindRipple();

  if (a.readingBar) {
    ensureNode("a11y-progress-bar", "div");
    bindReadingBar();
    updateReadingBar();
  }
  if (a.focusTrail) {
    ensureNode("a11y-focus-box", "div");
    bindFocusTrail();
  }
  if (a.dwellClick) bindDwellClick();
  if (a.showLabels) bindLabelHelper();
  if (a.loupe) bindLoupe();
  if (a.visualFlash) bindVisualFlash();

  if (a.readingRuler) {
    ensureNode("a11y-ruler", "div");
    bindRuler();
    placeRuler(rulerY);
  }
  if (a.soundCaptions) bindCaptions();
  if (a.ttsHelper) {
    const bar = ensureTtsBar();
    if (bar) bar.hidden = false;
  } else if (ttsBar) {
    ttsBar.hidden = true;
  }
  applyBionicReading(!!a.bionicReading);
}

// --- Toast duration helper ---
export function getToastDuration(baseMs = 3600) {
  const mode = settings.a11y?.toastDuration || "normal";
  if (mode === "sticky") return 0;
  if (mode === "long") return Math.max(baseMs * 2.5, 9000);
  return baseMs;
}

// --- Top-edge Reading Progress Bar ---
let barBound = false;
function updateReadingBar() {
  const bar = document.getElementById("a11y-progress-bar");
  if (!bar) return;
  const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
  const pct = Math.max(0, Math.min(100, (window.scrollY / max) * 100));
  bar.style.width = pct.toFixed(1) + "%";
}
let barRaf = 0;
function bindReadingBar() {
  if (barBound) return;
  barBound = true;
  const schedule = () => {
    if (barRaf || !document.documentElement.classList.contains("a11y-reading-bar")) return;
    barRaf = requestAnimationFrame(() => { barRaf = 0; updateReadingBar(); });
  };
  window.addEventListener("scroll", schedule, { passive: true });
  window.addEventListener("resize", schedule, { passive: true });
}

// --- Floating Keyboard Focus Tracker ---
let trailBound = false;
function placeFocusBox(el) {
  const box = ensureNode("a11y-focus-box", "div");
  if (!box || !el || el === document.body || el === document.documentElement) {
    box?.classList.remove("is-on");
    return;
  }
  const r = el.getBoundingClientRect();
  if (r.width === 0 || r.height === 0) {
    box.classList.remove("is-on");
    return;
  }
  const pad = 4;
  box.style.top = Math.max(0, r.top - pad) + "px";
  box.style.left = Math.max(0, r.left - pad) + "px";
  box.style.width = (r.width + pad * 2) + "px";
  box.style.height = (r.height + pad * 2) + "px";
  box.classList.add("is-on");
}
function bindFocusTrail() {
  if (trailBound) return;
  trailBound = true;
  document.addEventListener("focusin", (e) => {
    if (settings.a11y?.focusTrail) placeFocusBox(e.target);
  });
  document.addEventListener("focusout", () => {
    document.getElementById("a11y-focus-box")?.classList.remove("is-on");
  });
  let trailRaf = 0;
  window.addEventListener("scroll", () => {
    if (trailRaf || !settings.a11y?.focusTrail || !document.activeElement) return;
    trailRaf = requestAnimationFrame(() => {
      trailRaf = 0;
      if (settings.a11y?.focusTrail && document.activeElement) placeFocusBox(document.activeElement);
    });
  }, { passive: true });
}

// --- Dwell Click (Auto-click on hover for motor assistance) ---
let dwellBound = false, dwellRaf = 0, dwellStart = 0, dwellTarget = null;
const DWELL_SELECTOR = "button:not(:disabled), a[href], summary, input[type='checkbox'], input[type='radio'], [role='button'], .chip";
function cancelDwell() {
  cancelAnimationFrame(dwellRaf);
  dwellRaf = 0;
  dwellTarget = null;
  document.getElementById("a11y-dwell-ring")?.classList.remove("is-on");
}
function bindDwellClick() {
  if (dwellBound) return;
  dwellBound = true;
  document.addEventListener("pointermove", (e) => {
    if (!settings.a1y?.dwellClick) {
      if (dwellTarget || dwellRaf) cancelDwell();
      return;
    }
    const hit = e.target?.closest?.(DWELL_SELECTOR);
    const ring = ensureNode("a11y-dwell-ring", "div");
    if (!hit || !ring) return cancelDwell();
    ring.style.left = e.clientX + "px";
    ring.style.top = e.clientY + "px";
    if (hit === dwellTarget) return;
    cancelDwell();
    dwellTarget = hit;
    dwellStart = performance.now();
    ring.style.setProperty("--dwell-pct", "0");
    ring.classList.add("is-on");
    const dur = Math.max(400, Number(settings.a11y?.dwellMs) || 1200);
    const tick = (now) => {
      if (!settings.a11y?.dwellClick || dwellTarget !== hit || !hit.isConnected) return cancelDwell();
      const pct = Math.min(100, ((now - dwellStart) / dur) * 100);
      ring.style.setProperty("--dwell-pct", pct.toFixed(1));
      if (pct >= 100) {
        cancelDwell();
        try { hit.click(); } catch {}
        return;
      }
      dwellRaf = requestAnimationFrame(tick);
    };
    dwellRaf = requestAnimationFrame(tick);
  }, { passive: true });
  document.addEventListener("pointerdown", cancelDwell, { passive: true });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") cancelDwell(); });
}

// --- Hover / Focus Label Helper for Icon Buttons ---
let labelBound = false;
function showLabelFor(el) {
  const tip = ensureNode("a11y-label-tip", "div");
  if (!tip || !settings.a11y?.showLabels) return;
  const target = el?.closest?.("button, a[href], [role='button']");
  if (!target) { tip.classList.remove("is-on"); return; }
  const txt = (target.getAttribute("aria-label") || target.getAttribute("title") || target.textContent || "").replace(/\s+/g, " ").trim();
  if (!txt) { tip.classList.remove("is-on"); return; }
  const r = target.getBoundingClientRect();
  tip.textContent = txt.slice(0, 80);
  tip.style.left = Math.max(8, Math.min(window.innerWidth - 260, r.left)) + "px";
  tip.style.top = (r.bottom + 8 > window.innerHeight - 48 ? Math.max(8, r.top - 36) : r.bottom + 8) + "px";
  tip.classList.add("is-on");
}
function bindLabelHelper() {
  if (labelBound) return;
  labelBound = true;
  document.addEventListener("pointerover", (e) => { if (settings.a11y?.showLabels) showLabelFor(e.target); }, { passive: true });
  document.addEventListener("focusin", (e) => { if (settings.a11y?.showLabels) showLabelFor(e.target); });
  document.addEventListener("pointerout", () => document.getElementById("a11y-label-tip")?.classList.remove("is-on"), { passive: true });
  document.addEventListener("focusout", () => document.getElementById("a11y-label-tip")?.classList.remove("is-on"));
}

// --- Text Loupe / Magnifier ---
let loupeBound = false;
function bindLoupe() {
  if (loupeBound) return;
  loupeBound = true;
  let raf = 0, lx = 0, ly = 0;
  document.addEventListener("pointermove", (e) => {
    if (!settings.a11y?.loupe) {
      document.getElementById("a11y-loupe")?.classList.remove("is-on");
      return;
    }
    lx = e.clientX;
    ly = e.clientY;
    if (raf) return;
    raf = requestAnimationFrame(() => {
      raf = 0;
      const loupe = ensureNode("a11y-loupe", "div");
      if (!loupe || !settings.a11y?.loupe) { loupe?.classList.remove("is-on"); return; }
      const el = document.elementFromPoint(lx, ly);
      const txt = (el && !el.closest("#a11y-loupe") ? (el.getAttribute?.("aria-label") || el.innerText || "") : "").replace(/\s+/g, " ").trim();
      if (!txt || txt.length > 600) { loupe.classList.remove("is-on"); return; }
      loupe.textContent = txt.slice(0, 180);
      loupe.style.left = Math.max(12, Math.min(window.innerWidth - 380, lx + 20)) + "px";
      loupe.style.top = Math.max(12, Math.min(window.innerHeight - 140, ly + 24)) + "px";
      loupe.classList.add("is-on");
    });
  }, { passive: true });
}

// --- Visual Notification Pulse (D/deaf & Silent Mode) ---
let flashBound = false, flashTimer = 0;
function bindVisualFlash() {
  if (flashBound) return;
  flashBound = true;
  document.addEventListener("kitsune:toast", () => {
    if (!settings.a11y?.visualFlash) return;
    const root = document.documentElement;
    root.classList.add("is-flashing");
    clearTimeout(flashTimer);
    flashTimer = setTimeout(() => root.classList.remove("is-flashing"), 500);
  });
}

// --- Built-in Accessibility Checker / Audit ---
export function openA11yAudit() {
  const scope = document.getElementById("view") || document.body;
  const issues = [];
  const push = (kind, msg, el) => issues.push({ kind, msg, el });

  scope.querySelectorAll("img").forEach((img) => {
    if (img.closest("[aria-hidden='true']")) return;
    if (!img.hasAttribute("alt")) push("Alt text", "Image is missing an alt attribute.", img);
  });
  scope.querySelectorAll("button, a[href]").forEach((el) => {
    if (el.closest("[aria-hidden='true'], [hidden]")) return;
    const r = el.getBoundingClientRect();
    if (r.width === 0 || r.height === 0) return;
    const name = (el.getAttribute("aria-label") || el.getAttribute("title") || el.textContent || el.querySelector("img[alt]")?.getAttribute("alt") || "").trim();
    if (!name) push("Label", `${el.tagName.toLowerCase()} has no accessible name.`, el);
    if (r.width < 24 || r.height < 24) push("Target size", `${el.tagName.toLowerCase()} is smaller than 24×24px (${Math.round(r.width)}×${Math.round(r.height)}).`, el);
  });
  scope.querySelectorAll("input:not([type='hidden']):not([type='submit']):not([type='button']), select, textarea").forEach((el) => {
    if (el.closest("[aria-hidden='true'], [hidden]")) return;
    const id = el.id;
    const hasLabel = !!(el.getAttribute("aria-label") || el.getAttribute("aria-labelledby") || el.closest("label") || (id && document.querySelector(`label[for="${CSS.escape(id)}"]`)));
    if (!hasLabel) push("Form label", `${el.tagName.toLowerCase()} is missing an associated label.`, el);
  });
  let lastLevel = 0;
  scope.querySelectorAll("h1, h2, h3, h4, h5, h6").forEach((h) => {
    const lvl = Number(h.tagName[1]);
    if (lastLevel && lvl > lastLevel + 1) push("Heading", `Heading jumps from H${lastLevel} to H${lvl}: "${(h.textContent || "").trim().slice(0, 40)}".`, h);
    lastLevel = lvl;
  });

  const counts = {
    total: issues.length,
    alt: issues.filter((i) => i.kind === "Alt text").length,
    labels: issues.filter((i) => i.kind === "Label" || i.kind === "Form label").length,
    targets: issues.filter((i) => i.kind === "Target size").length,
    headings: issues.filter((i) => i.kind === "Heading").length,
  };
  const body = `
    <div class="a11y-audit-summary">
      <div class="a11y-audit-stat"><strong>${counts.total}</strong><span>Total issues</span></div>
      <div class="a11y-audit-stat"><strong>${counts.alt}</strong><span>Alt text</span></div>
      <div class="a11y-audit-stat"><strong>${counts.labels}</strong><span>Labels</span></div>
      <div class="a11y-audit-stat"><strong>${counts.targets}</strong><span>Small targets</span></div>
      <div class="a11y-audit-stat"><strong>${counts.headings}</strong><span>Headings</span></div>
    </div>
    ${issues.length
      ? `<div class="a11y-audit-list">${issues.slice(0, 80).map((it, idx) =>
          `<div class="a11y-audit-item"><span class="badge">${esc(it.kind)}</span><span style="flex:1">${esc(it.msg)}</span><button class="btn btn-sm" type="button" data-audit-jump="${idx}">Show</button></div>`
        ).join("")}</div>${issues.length > 80 ? `<p class="muted" style="margin-top:8px">Showing first 80 of ${issues.length} findings.</p>` : ""}`
      : `<p><strong>Great news!</strong> No automated accessibility issues were found in the current view.</p>`}
  `;
  const m = modal({ title: "Accessibility checker", wide: true, body });
  $$("[data-audit-jump]", m.root).forEach((btn) => {
    btn.onclick = () => {
      const it = issues[Number(btn.dataset.auditJump)];
      if (!it?.el) return;
      document.querySelectorAll(".a11y-audit-highlight").forEach((x) => x.classList.remove("a11y-audit-highlight"));
      it.el.classList.add("a11y-audit-highlight");
      it.el.scrollIntoView({ behavior: "smooth", block: "center" });
      m.close();
      setTimeout(() => it.el.classList.remove("a11y-audit-highlight"), 4000);
    };
  });
}

// --- Pointer Crosshair Alignment Guides ---
let crossBound = false;
function bindCrosshair() {
  if (crossBound) return;
  crossBound = true;
  let raf = 0, cx = 0, cy = 0;
  window.addEventListener("pointermove", (e) => {
    if (!document.documentElement.classList.contains("a11y-crosshair")) return;
    cx = e.clientX;
    cy = e.clientY;
    if (raf) return;
    raf = requestAnimationFrame(() => {
      raf = 0;
      const x = document.getElementById("a11y-crosshair-x");
      const y = document.getElementById("a11y-crosshair-y");
      if (x) x.style.top = cy + "px";
      if (y) y.style.left = cx + "px";
    });
  }, { passive: true });
}

// --- Heading Outline Navigator (Alt+Shift+H) ---
export function openHeadingNav() {
  const scope = document.getElementById("view") || document.body;
  const headings = [...scope.querySelectorAll("h1, h2, h3, h4, h5, h6")].filter((h) => {
    const r = h.getBoundingClientRect();
    return r.width > 0 && r.height > 0 && (h.textContent || "").trim();
  });
  const body = headings.length
    ? `<div class="a11y-jump-list">${headings.map((h, i) => {
        const lvl = Number(h.tagName[1]);
        const pad = (lvl - 1) * 14;
        return `<button class="btn" type="button" data-hj="${i}" style="padding-left:${12 + pad}px"><span class="a11y-heading-lvl">H${lvl}</span><span>${esc((h.textContent || "").trim().slice(0, 90))}</span></button>`;
      }).join("")}</div>`
    : `<p class="muted">No headings found on this page.</p>`;
  const m = modal({ title: "Jump to heading", wide: true, body });
  $$("[data-hj]", m.root).forEach((btn) => {
    btn.onclick = () => {
      const h = headings[Number(btn.dataset.hj)];
      if (!h) return;
      m.close();
      if (!h.hasAttribute("tabindex")) h.setAttribute("tabindex", "-1");
      h.scrollIntoView({ behavior: settings.a11y?.noSmoothScroll ? "auto" : "smooth", block: "center" });
      h.focus({ preventScroll: true });
    };
  });
}

// --- Keyboard Quick Jump Menu (Alt+Shift+J) ---
export function openJumpMenu() {
  const targets = [
    ["Main content", () => { const v = document.getElementById("view"); v?.focus(); v?.scrollIntoView({ block: "start" }); }],
    ["Sidebar navigation", () => document.querySelector("#nav a")?.focus()],
    ["Search everything (⌘K)", () => document.getElementById("open-palette")?.click()],
    ["Topbar tools", () => document.getElementById("topbar-tools-btn")?.focus()],
    ["Jump to heading (Alt+Shift+H)", () => openHeadingNav()],
    ["Accessibility panel (Alt+Shift+A)", () => openA11yPanel()],
    ["Accessibility checker", () => openA11yAudit()],
    ["Top of page", () => window.scrollTo({ top: 0, behavior: settings.a11y?.noSmoothScroll ? "auto" : "smooth" })],
    ["Bottom of page", () => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: settings.a11y?.noSmoothScroll ? "auto" : "smooth" })],
  ];
  const m = modal({
    title: "Quick jump",
    body: `<div class="a11y-jump-list">${targets.map(([label], i) => `<button class="btn" type="button" data-jj="${i}">${esc(label)}</button>`).join("")}</div>`,
  });
  $$("[data-jj]", m.root).forEach((btn) => {
    btn.onclick = () => {
      m.close();
      targets[Number(btn.dataset.jj)]?.[1]();
    };
  });
}

// --- Floating Page Up / Down / Top Buttons ---
function ensurePageButtons() {
  let box = document.getElementById("a11y-page-btns");
  if (box || !document.body) return box;
  box = document.createElement("div");
  box.id = "a11y-page-btns";
  box.setAttribute("role", "region");
  box.setAttribute("aria-label", "Page scroll controls");
  box.innerHTML = `
    <button type="button" data-pb="top" aria-label="Scroll to top" title="Top">⇈</button>
    <button type="button" data-pb="up" aria-label="Scroll up" title="Page up">↑</button>
    <button type="button" data-pb="down" aria-label="Scroll down" title="Page down">↓</button>
  `;
  box.onclick = (e) => {
    const b = e.target.closest("[data-pb]");
    if (!b) return;
    const beh = settings.a11y?.noSmoothScroll ? "auto" : "smooth";
    const step = Math.round(window.innerHeight * 0.8);
    if (b.dataset.pb === "top") window.scrollTo({ top: 0, behavior: beh });
    else if (b.dataset.pb === "up") window.scrollBy({ top: -step, behavior: beh });
    else window.scrollBy({ top: step, behavior: beh });
  };
  document.body.appendChild(box);
  return box;
}

// --- Auto-Mute Media Guard ---
let muteBound = false;
function applyMuteAudio(on) {
  document.querySelectorAll("audio, video").forEach((m) => {
    m.muted = !!on;
  });
  if (on && !muteBound) {
    muteBound = true;
    document.addEventListener("play", (e) => {
      if (settings.a11y?.muteAudio && (e.target instanceof HTMLMediaElement)) {
        e.target.muted = true;
      }
    }, true);
  }
}

// --- WCAG Color Contrast Ratio Checker ---
function parseRgb(str) {
  const ctx = document.createElement("canvas").getContext("2d");
  if (!ctx) return [0, 0, 0];
  ctx.fillStyle = str;
  const c = ctx.fillStyle;
  if (c.startsWith("#") && c.length === 7) {
    return [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)];
  }
  const m = c.match(/\d+/g);
  return m ? [Number(m[0]), Number(m[1]), Number(m[2])] : [0, 0, 0];
}
function relLum([r, g, b]) {
  const f = (v) => {
    v /= 255;
    return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
}
function contrastRatio(c1, c2) {
  const l1 = relLum(parseRgb(c1));
  const l2 = relLum(parseRgb(c2));
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}
function rgbToHex(str) {
  const [r, g, b] = parseRgb(str);
  return "#" + [r, g, b].map((x) => Math.max(0, Math.min(255, x)).toString(16).padStart(2, "0")).join("");
}

export function openContrastChecker() {
  const cs = getComputedStyle(document.body);
  const initFg = rgbToHex(cs.color || "#ffffff");
  const initBg = rgbToHex(cs.backgroundColor || "#09090d");
  const body = `
    <div class="a11y-contrast-grid">
      <div style="display:flex;gap:14px;flex-wrap:wrap;align-items:center">
        <label style="display:flex;align-items:center;gap:8px;font-weight:600">Foreground <input type="color" id="cc-fg" value="${initFg}" aria-label="Foreground color"></label>
        <label style="display:flex;align-items:center;gap:8px;font-weight:600">Background <input type="color" id="cc-bg" value="${initBg}" aria-label="Background color"></label>
        <button class="btn btn-sm" type="button" id="cc-swap">Swap</button>
        <button class="btn btn-sm btn-accent" type="button" id="cc-theme">Sample current theme</button>
      </div>
      <div class="a11y-contrast-preview" id="cc-prev">The quick brown fox jumps over the lazy dog. 123</div>
      <div style="font-size:18px;font-weight:700;text-align:center" id="cc-ratio">Ratio: —</div>
      <div class="a11y-contrast-badges" id="cc-badges"></div>
    </div>`;
  const m = modal({ title: "Color contrast checker", wide: true, body });
  const update = () => {
    const fg = $("#cc-fg", m.root).value;
    const bg = $("#cc-bg", m.root).value;
    const ratio = contrastRatio(fg, bg);
    const prev = $("#cc-prev", m.root);
    prev.style.color = fg;
    prev.style.background = bg;
    $("#cc-ratio", m.root).textContent = `Contrast ratio: ${ratio.toFixed(2)}:1`;
    const badge = (label, ok) => `<div class="a11y-contrast-badge ${ok ? "pass" : "fail"}">${label}: ${ok ? "PASS" : "FAIL"}</div>`;
    $("#cc-badges", m.root).innerHTML =
      badge("AA Normal (4.5:1)", ratio >= 4.5) +
      badge("AA Large (3:1)", ratio >= 3) +
      badge("AAA Normal (7:1)", ratio >= 7) +
      badge("AAA Large (4.5:1)", ratio >= 4.5);
  };
  $("#cc-fg", m.root).oninput = update;
  $("#cc-bg", m.root).oninput = update;
  $("#cc-swap", m.root).onclick = () => {
    const fg = $("#cc-fg", m.root), bg = $("#cc-bg", m.root);
    [fg.value, bg.value] = [bg.value, fg.value];
    update();
  };
  $("#cc-theme", m.root).onclick = () => {
    const s = getComputedStyle(document.body);
    $("#cc-fg", m.root).value = rgbToHex(s.color || "#ffffff");
    $("#cc-bg", m.root).value = rgbToHex(s.backgroundColor || "#09090d");
    update();
  };
  update();
}

// --- Docked Assistive Quick Control Bar ---
function ensureQuickBar() {
  let bar = document.getElementById("a11y-quick-bar");
  if (bar || !document.body) return bar;
  bar = document.createElement("div");
  bar.id = "a11y-quick-bar";
  bar.setAttribute("role", "toolbar");
  bar.setAttribute("aria-label", "Accessibility quick bar");
  bar.innerHTML = `
    <button type="button" data-qb="back" aria-label="Go back">← Back</button>
    <button type="button" data-qb="home" aria-label="Go home">Home</button>
    <button type="button" data-qb="search" aria-label="Search">Search</button>
    <button type="button" data-qb="read" aria-label="Read aloud">Read</button>
    <button type="button" data-qb="contrast" aria-label="Toggle higher contrast">Contrast</button>
    <button type="button" data-qb="panel" aria-label="Open Accessibility panel">A11y</button>
  `;
  bar.onclick = (e) => {
    const b = e.target.closest("[data-qb]");
    if (!b) return;
    const act = b.dataset.qb;
    if (act === "back") history.back();
    else if (act === "home") location.hash = "home";
    else if (act === "search") document.getElementById("open-palette")?.click();
    else if (act === "read") readSelectionOrPage();
    else if (act === "contrast") { settings.a11y.contrast = !settings.a11y.contrast; saveSettings(); }
    else if (act === "panel") openA11yPanel();
  };
  document.body.appendChild(bar);
  return bar;
}

// --- Focus-Order Numbered Badges ---
function clearFocusNumbers() {
  document.querySelectorAll(".a11y-fo-badge").forEach((b) => b.remove());
}
function applyFocusNumbers(on) {
  clearFocusNumbers();
  if (!on || !document.body) return;
  const sel = 'a[href], button:not(:disabled), input:not([type="hidden"]):not(:disabled), select:not(:disabled), textarea:not(:disabled), summary, [tabindex]:not([tabindex="-1"])';
  let idx = 0;
  document.querySelectorAll(sel).forEach((el) => {
    if (el.closest("[hidden], [aria-hidden='true']")) return;
    const r = el.getBoundingClientRect();
    if (r.width === 0 || r.height === 0 || r.bottom < 0 || r.top > window.innerHeight) return;
    idx++;
    if (idx > 80) return;
    const b = document.createElement("span");
    b.className = "a11y-fo-badge";
    b.setAttribute("aria-hidden", "true");
    b.textContent = String(idx);
    b.style.top = Math.max(0, r.top - 8) + "px";
    b.style.left = Math.max(0, r.left - 8) + "px";
    document.body.appendChild(b);
  });
}

// --- RSVP Speed Reader (word-by-word with ORP highlight) ---
export function openRsvpReader() {
  const selected = String(window.getSelection?.() || "").trim();
  const raw = selected || ((document.getElementById("view") || document.body)?.innerText || "").replace(/\s+/g, " ").trim();
  const words = raw.split(/\s+/).filter(Boolean).slice(0, 2000);
  if (!words.length) {
    toast("No readable text found for speed reader.");
    return;
  }
  let idx = 0, playing = false, timer = 0, wpm = 300;
  const renderWord = (w) => {
    if (!w) return "";
    const orp = Math.max(0, Math.min(w.length - 1, Math.floor((w.length - 1) / 3)));
    return `${esc(w.slice(0, orp))}<span class="a11y-rsvp-orp">${esc(w[orp])}</span>${esc(w.slice(orp + 1))}`;
  };
  const body = `
    <div style="display:grid;gap:12px">
      <div class="a11y-rsvp-stage" id="rsvp-word" aria-live="off">${renderWord(words[0])}</div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;justify-content:space-between">
        <div style="display:flex;gap:8px;align-items:center">
          <button class="btn btn-sm btn-accent" type="button" id="rsvp-toggle">Play</button>
          <button class="btn btn-sm" type="button" id="rsvp-restart">Restart</button>
          <span class="muted" id="rsvp-pos">1 / ${words.length}</span>
        </div>
        <label style="display:flex;align-items:center;gap:8px;font-size:13px;font-weight:600">
          Speed <input type="range" id="rsvp-wpm" min="150" max="600" step="25" value="300"> <span id="rsvp-wpm-lbl">300 wpm</span>
        </label>
      </div>
    </div>`;
  const m = modal({ title: selected ? "Speed reader (selection)" : "Speed reader (page)", wide: true, body });
  const stop = () => { playing = false; clearTimeout(timer); const b = $("#rsvp-toggle", m.root); if (b) b.textContent = "Play"; };
  const paint = () => {
    const wEl = $("#rsvp-word", m.root), pEl = $("#rsvp-pos", m.root);
    if (!wEl) return stop();
    wEl.innerHTML = renderWord(words[idx]);
    if (pEl) pEl.textContent = `${idx + 1} / ${words.length}`;
  };
  const step = () => {
    if (!playing || !m.root.isConnected) return stop();
    paint();
    if (idx >= words.length - 1) return stop();
    const w = words[idx++];
    const delay = (60000 / wpm) * (/[.!?]$/.test(w) ? 1.8 : /[,;:]$/.test(w) ? 1.35 : 1);
    timer = setTimeout(step, delay);
  };
  $("#rsvp-toggle", m.root).onclick = () => {
    if (playing) return stop();
    if (idx >= words.length - 1) idx = 0;
    playing = true;
    $("#rsvp-toggle", m.root).textContent = "Pause";
    step();
  };
  $("#rsvp-restart", m.root).onclick = () => { stop(); idx = 0; paint(); };
  $("#rsvp-wpm", m.root).oninput = (e) => {
    wpm = Number(e.target.value) || 300;
    $("#rsvp-wpm-lbl", m.root).textContent = `${wpm} wpm`;
  };
  const origClose = m.close.bind(m);
  m.close = () => { stop(); origClose(); };
}

// --- Export / Import Accessibility Profile ---
export function exportA11yProfile() {
  const data = JSON.stringify({ kitsuneA11y: settings.a11y }, null, 2);
  const blob = new Blob([data], { type: "application/json" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "kitsune-accessibility-profile.json";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  toast("Exported accessibility profile.");
}

export function importA11yProfile() {
  const inp = document.createElement("input");
  inp.type = "file";
  inp.accept = "application/json,.json";
  inp.onchange = async () => {
    const file = inp.files?.[0];
    if (!file) return;
    try {
      const parsed = JSON.parse(await file.text());
      const incoming = parsed?.kitsuneA11y || parsed;
      if (!incoming || typeof incoming !== "object") throw new Error("Invalid file");
      settings.a11y = { ...DEFAULT_SETTINGS.a11y, ...A11Y_EXTRA_DEFAULTS, ...incoming };
      saveSettings();
      applyA11y();
      toast("Imported accessibility profile.");
    } catch {
      toast("Couldn't import that accessibility file.");
    }
  };
  inp.click();
}

// --- Apply a preset (with Undo toast) ---
let prevA11ySnapshot = null;
export function applyPreset(presetKey) {
  const p = A11Y_PRESETS[presetKey];
  if (!p) return;
  prevA11ySnapshot = { ...settings.a11y };
  settings.a11y = {
    ...DEFAULT_SETTINGS.a11y,
    ...A11Y_EXTRA_DEFAULTS,
    ...p.values,
  };
  saveSettings();
  applyA11y();
  toast(`Accessibility preset: ${p.label}`, {
    action: "Undo",
    onAction: () => {
      if (!prevA11ySnapshot) return;
      settings.a11y = prevA11ySnapshot;
      prevA11ySnapshot = null;
      saveSettings();
      applyA11y();
      toast("Restored previous accessibility settings.");
    },
  });
}

// --- Reading Mask (Heavy Focus Blinder) ---
let maskBound = false;
function placeMask(y) {
  const gap = 80;
  const top = document.getElementById("a11y-mask-top");
  const bot = document.getElementById("a11y-mask-bottom");
  if (top) top.style.height = Math.max(0, y - gap) + "px";
  if (bot) bot.style.height = Math.max(0, window.innerHeight - (y + gap)) + "px";
}
function bindMask() {
  if (maskBound) return;
  maskBound = true;
  placeMask(Math.round(window.innerHeight * 0.45));
  window.addEventListener("pointermove", (e) => {
    if (document.documentElement.classList.contains("a11y-mask")) placeMask(e.clientY);
  }, { passive: true });
  document.addEventListener("focusin", (e) => {
    if (!document.documentElement.classList.contains("a11y-mask")) return;
    const r = e.target?.getBoundingClientRect?.();
    if (r && r.height > 0) placeMask(r.top + r.height / 2);
  });
}

// --- Click / Tap Ripple Feedback ---
let rippleBound = false;
function bindRipple() {
  if (rippleBound) return;
  rippleBound = true;
  document.addEventListener("pointerdown", (e) => {
    if (!settings.a11y?.clickRipple || !document.body) return;
    const dot = document.createElement("span");
    dot.className = "a11y-click-ripple";
    dot.setAttribute("aria-hidden", "true");
    dot.style.left = e.clientX + "px";
    dot.style.top = e.clientY + "px";
    document.body.appendChild(dot);
    setTimeout(() => dot.remove(), 500);
  }, { passive: true });
}

function osPrefsSummaryHtml() {
  const items = [
    ["Reduced motion", "(prefers-reduced-motion: reduce)"],
    ["More contrast", "(prefers-contrast: more)"],
    ["Forced colors", "(forced-colors: active)"],
    ["Dark mode", "(prefers-color-scheme: dark)"],
    ["Reduced transparency", "(prefers-reduced-transparency: reduce)"],
  ];
  return `<div class="a11y-sys-pills">${items.map(([label, q]) => {
    let on = false;
    try { on = matchMedia(q).matches; } catch {}
    return `<span class="a11y-sys-pill${on ? " on" : ""}">${esc(label)}: ${on ? "On" : "Off"}</span>`;
  }).join("")}</div>`;
}

// --- Settings Panel HTML for extended features ---
export function a11yPanelExtraHtml(a, seg) {
  const checks = [
    ["readingRuler", "Reading ruler", "Highlights a horizontal line band that follows your pointer or keyboard focus. Shortcut: Alt+Shift+L."],
    ["readingRulerSubtle", "Reading ruler without dimming", "Keeps only the colored guide band without darkening the rest of the screen."],
    ["bionicReading", "Bionic reading emphasis", "Bolds the opening letters of words in paragraphs to guide eye movement while reading."],
    ["noItalics", "Remove italics & justification", "Displays italic text upright and aligns paragraphs to the start edge."],
    ["bigCursor", "Large high-contrast cursor", "Shows a larger, high-visibility pointer cursor across the app."],
    ["noTransparency", "Reduce transparency", "Replaces translucent glass surfaces and blurs with solid backgrounds."],
    ["alwaysScrollbars", "Always show scrollbars", "Keeps wide, high-contrast scrollbars visible in scrollable areas."],
    ["borderControls", "Show borders on all controls", "Adds clear visible outlines around buttons, chips, and inputs."],
    ["simpleUi", "Simplify interface", "Hides decorative badges, counts, subtle notes, and background wallpapers."],
    ["pauseMedia", "Pause decorative animations", "Freezes running CSS animations across the interface."],
    ["soundCaptions", "Visual sound captions", "Shows a subtle on-screen caption pill whenever an interface sound effect plays."],
    ["visualFlash", "Visual notification pulse", "Flashes a brief border pulse around the page whenever a notification appears."],
    ["ttsHelper", "Read-aloud toolbar", "Shows a floating Play / Pause / Stop / Voice bar to read selected text or the current page aloud. Shortcut: Alt+Shift+R."],
    ["focusMode", "Focus mode (dim navigation)", "Softly dims the sidebar and topbar while reading so your attention stays on the content. Shortcut: Alt+Shift+F."],
    ["readingBar", "Reading progress bar", "Shows a high-contrast progress bar along the top edge indicating scroll position."],
    ["focusTrail", "Floating keyboard focus tracker", "Animates a high-visibility border box around whichever control currently has keyboard focus."],
    ["dwellClick", "Dwell click (auto-click on hover)", "Hover over any button, link, or checkbox to click it automatically. Shortcut: Alt+Shift+D."],
    ["showLabels", "Show button labels on hover/focus", "Displays a crisp tooltip showing the accessible name of buttons and links."],
    ["loupe", "Text magnifier loupe", "Shows a large floating preview of the text under your pointer. Shortcut: Alt+Shift+Z."],
    ["highlightLinks", "Highlight all links", "Adds a high-contrast background and outline around links inside pages."],
    ["highlightHeadings", "Highlight headings", "Adds a crisp accent bar and subtle tint to page headings for quick scanning."],
    ["paraHighlight", "Highlight active paragraph", "Highlights the paragraph or list item under your pointer or keyboard focus."],
    ["highlightInputs", "Highlight focused form fields", "Adds a stronger background and glow around the active input, select, or text area."],
    ["noSmoothScroll", "Instant scrolling (no smooth scroll)", "Turns off smooth scrolling animations to prevent motion discomfort."],
    ["crosshair", "Pointer crosshair guides", "Shows thin horizontal and vertical guide lines following your pointer. Shortcut: Alt+Shift+G."],
    ["boldText", "Bold body text", "Increases font weight globally across text and controls for easier reading."],
    ["hideImages", "Text-only mode (dim images)", "Softly hides photos and videos to reduce visual noise and light sensitivity."],
    ["pageButtons", "Floating page-scroll buttons", "Shows large Up, Down, and Top buttons for easy scrolling without a wheel or scrollbar."],
    ["announceRoutes", "Announce page changes", "Politely announces the page title to screen readers after navigating."],
    ["muteAudio", "Mute all audio & video", "Keeps media elements muted to prevent unexpected sound."],
    ["quickBar", "Docked assistive quick bar", "Shows a compact toolbar at the bottom with Back, Home, Search, Read, Contrast, and A11y buttons."],
    ["showLandmarks", "Outline page landmarks", "Draws dashed outlines around header, nav, main, aside, footer, and dialog landmarks."],
    ["focusNumbers", "Show tab-order badges", "Displays numbered badges showing keyboard focus order across visible controls."],
    ["readingMask", "Reading mask (heavy focus blinder)", "Darkens the screen above and below your pointer or focus, leaving a clear horizontal strip."],
    ["clickRipple", "Click / tap ripple feedback", "Shows an expanding high-contrast ring wherever you click or tap."],
    ["bigKbd", "Larger shortcut badges", "Makes keyboard shortcut hints bigger with bold high-contrast borders."],
  ];
  return `
    <div class="setting">
      <div><strong>One-click presets</strong><p>Quickly configure Kitsune for common needs, or customize each option below.</p>
        <div class="a11y-presets">
          ${Object.entries(A11Y_PRESETS).map(([k, p]) => `<button class="btn btn-sm${k === "default" ? "" : " btn-accent"}" type="button" data-a11y-preset="${k}" title="${esc(p.desc)}">${esc(p.label)}</button>`).join("")}
        </div>
        ${osPrefsSummaryHtml()}
      </div>
    </div>
    <div class="setting"><div><strong id="s-a11y-colorFilter">Color vision filter</strong><p>Adjusts interface colors for color vision differences, grayscale, or smart dark/light inversion (photos stay natural).</p></div>
      <select class="field" data-a11y-sel="colorFilter" aria-labelledby="s-a11y-colorFilter" style="max-width:210px">
        ${[["none", "None"], ["protanopia", "Protanopia (red-weak)"], ["deuteranopia", "Deuteranopia (green-weak)"], ["tritanopia", "Tritanopia (blue-weak)"], ["grayscale", "Grayscale"], ["inverted", "Smart invert"]].map(([v, l]) => `<option value="${v}"${(a.colorFilter || "none") === v ? " selected" : ""}>${l}</option>`).join("")}
      </select>
    </div>
    <div class="setting"><div><strong id="s-a11y-contrastTheme">High-contrast theme override</strong><p>Overrides the current theme with maximum-contrast dark, light, or warm paper colors.</p></div>
      ${seg("contrastTheme", "a11y", [["none", "Off"], ["hc-dark", "HC Dark"], ["hc-light", "HC Light"], ["paper", "Warm paper"]])}
    </div>
    <div class="setting"><div><strong id="s-a11y-measure">Reading line length</strong><p>Limits paragraph width so lines are easier to track (WCAG 1.4.8 recommends 80 characters or fewer).</p></div>
      ${seg("measure", "a11y", [["default", "Default"], ["narrow", "62ch"], ["wide", "80ch"]])}
    </div>
    <div class="setting"><div><strong id="s-a11y-oneHanded">One-handed / visual-field layout</strong><p>Aligns the main content column to the left or right side on wide screens.</p></div>
      ${seg("oneHanded", "a11y", [["none", "Full width"], ["left", "Left"], ["right", "Right"]])}
    </div>
    <div class="setting"><div><strong id="s-a11y-screenTint">Screen tint overlay</strong><p>Soft color overlay that can reduce glare, eye strain, and light sensitivity.</p></div>
      ${seg("screenTint", "a11y", [["none", "Off"], ["warm", "Warm"], ["amber", "Amber"], ["sepia", "Sepia"], ["green", "Green"], ["rose", "Rose"]])}
    </div>
    <div class="setting"><div><strong id="s-a11y-dimmer">Screen dimmer</strong><p>Dims the entire viewport without changing your device brightness.</p></div>
      ${seg("dimmer", "a11y", [["0", "Off"], ["15", "15%"], ["30", "30%"], ["45", "45%"]])}
    </div>
    <div class="setting"><div><strong id="s-a11y-lineHeight">Line spacing</strong><p>Increases vertical space between lines of text (WCAG 1.4.12).</p></div>
      ${seg("lineHeight", "a11y", [["default", "Default"], ["relaxed", "1.75×"], ["spacious", "2.05×"]])}
    </div>
    <div class="setting"><div><strong id="s-a11y-letterSpacing">Letter spacing</strong><p>Adds breathing room between characters.</p></div>
      ${seg("letterSpacing", "a11y", [["default", "Default"], ["wide", "Wide"], ["wider", "Wider"]])}
    </div>
    <div class="setting"><div><strong id="s-a11y-wordSpacing">Word spacing</strong><p>Adds breathing room between words.</p></div>
      ${seg("wordSpacing", "a11y", [["default", "Default"], ["wide", "Wide"], ["wider", "Wider"]])}
    </div>
    <div class="setting"><div><strong id="s-a11y-paraSpacing">Paragraph spacing</strong><p>Adds extra vertical gaps between paragraphs.</p></div>
      ${seg("paraSpacing", "a11y", [["default", "Default"], ["relaxed", "Relaxed"], ["spacious", "Spacious"]])}
    </div>
    <div class="setting"><div><strong id="s-a11y-toastDuration">Notification duration</strong><p>How long status notices stay on screen before auto-closing.</p></div>
      ${seg("toastDuration", "a11y", [["normal", "Normal"], ["long", "Long (9s)"], ["sticky", "Stay open"]])}
    </div>
    <div class="setting"><div><strong id="s-a11y-dwellMs">Dwell click delay</strong><p>How long to hover before dwell click activates a control.</p></div>
      ${seg("dwellMs", "a11y", [["800", "0.8s"], ["1200", "1.2s"], ["1800", "1.8s"]])}
    </div>
    <div class="setting"><div><strong id="s-a11y-rulerColor">Reading ruler color</strong><p>Choose the guide band color that feels easiest to track.</p></div>
      ${seg("rulerColor", "a11y", [["accent", "Accent"], ["yellow", "Yellow"], ["blue", "Blue"], ["green", "Green"], ["pink", "Pink"]])}
    </div>
    <div class="setting"><div><strong id="s-a11y-rulerHeight">Reading ruler height</strong><p>Adjust the vertical height of the horizontal guide band.</p></div>
      ${seg("rulerHeight", "a11y", [["compact", "Compact"], ["normal", "Normal"], ["tall", "Tall"]])}
    </div>
    ${checks.map(([key, label, help]) => `<div class="setting"><div><label for="a11y-${key}"><strong>${label}</strong></label><p id="a11y-${key}-help">${help}</p></div><input type="checkbox" id="a11y-${key}" data-a11y="${key}" aria-describedby="a11y-${key}-help" ${a[key] ? "checked" : ""}></div>`).join("")}
    <div class="setting">
      <div><strong>Tools &amp; profile backup</strong><p>Check the current page for accessibility barriers, or back up and restore your preferences as JSON.</p></div>
      <div style="display:flex;gap:8px;flex-wrap:wrap">
        <button class="btn btn-sm btn-accent" type="button" id="a11y-run-audit">Run checker</button>
        <button class="btn btn-sm" type="button" id="a11y-contrast-tool">Contrast checker</button>
        <button class="btn btn-sm" type="button" id="a11y-rsvp">Speed reader</button>
        <button class="btn btn-sm" type="button" id="a11y-test-sr">Test announcer</button>
        <button class="btn btn-sm" type="button" id="a11y-headings">Headings</button>
        <button class="btn btn-sm" type="button" id="a11y-jump">Quick jump</button>
        <button class="btn btn-sm" type="button" id="a11y-export">Export profile</button>
        <button class="btn btn-sm" type="button" id="a11y-import">Import profile</button>
      </div>
    </div>
  `;
}

export function wireA11yPanelExtra(view, rerender) {
  $$("[data-a11y-sel]", view).forEach((sel) => {
    sel.onchange = () => {
      settings.a11y[sel.dataset.a11ySel] = sel.value;
      saveSettings();
      const status = $("#a11y-status", view);
      const label = $("#s-a11y-" + sel.dataset.a11ySel, view)?.textContent?.trim() || "Preference";
      if (status) status.textContent = `${label}: ${sel.options[sel.selectedIndex]?.text || sel.value} selected.`;
    };
  });
  $$("[data-a11y-preset]", view).forEach((btn) => {
    btn.onclick = () => {
      applyPreset(btn.dataset.a11yPreset);
      rerender?.();
    };
  });
  $("#a11y-run-audit", view)?.addEventListener("click", () => openA11yAudit());
  $("#a11y-contrast-tool", view)?.addEventListener("click", () => openContrastChecker());
  $("#a11y-rsvp", view)?.addEventListener("click", () => openRsvpReader());
  $("#a11y-test-sr", view)?.addEventListener("click", () => {
    const s = document.getElementById("toast-status");
    if (s) {
      s.textContent = "";
      setTimeout(() => { s.textContent = "Screen reader test: live announcements are working."; }, 60);
    }
    toast("Sent polite screen-reader announcement.");
  });
  $("#a11y-headings", view)?.addEventListener("click", () => openHeadingNav());
  $("#a11y-jump", view)?.addEventListener("click", () => openJumpMenu());
  $("#a11y-export", view)?.addEventListener("click", () => exportA11yProfile());
  $("#a11y-import", view)?.addEventListener("click", () => importA11yProfile());
}

// --- Quick Accessibility Panel (Alt+Shift+A or Topbar Button) ---
export function openA11yPanel() {
  if ($(".a11y-quick-grid")) return;
  const a = settings.a11y || { ...DEFAULT_SETTINGS.a11y, ...A11Y_EXTRA_DEFAULTS };
  const segRow = (key, label, opts) => `
    <div class="a11y-quick-row">
      <strong id="aq-${key}">${esc(label)}</strong>
      <div class="seg" role="group" aria-labelledby="aq-${key}" data-aq-seg="${key}">
        ${opts.map(([v, l]) => `<button type="button" data-v="${v}" aria-pressed="${String(a[key] ?? opts[0][0]) === String(v)}">${esc(l)}</button>`).join("")}
      </div>
    </div>`;
  const toggleItem = (key, label) => `
    <label class="a11y-quick-toggle">
      <span>${esc(label)}</span>
      <input type="checkbox" data-aq-chk="${key}" ${a[key] ? "checked" : ""}>
    </label>`;
  const body = `
    <div class="a11y-quick-grid">
      <div class="a11y-quick-section">
        <h4>Presets</h4>
        <div class="a11y-presets">
          ${Object.entries(A11Y_PRESETS).map(([k, p]) => `<button class="btn btn-sm${k === "default" ? "" : " btn-accent"}" type="button" data-aq-preset="${k}">${esc(p.label)}</button>`).join("")}
        </div>
      </div>
      <div class="a11y-quick-section">
        <h4>Display &amp; Text</h4>
        ${segRow("scale", "Text size", [["100", "100%"], ["112", "112%"], ["125", "125%"], ["140", "140%"], ["160", "160%"], ["180", "180%"]])}
        ${segRow("font", "Interface font", [["default", "Default"], ["hyperlegible", "Hyperlegible"], ["dyslexic", "OpenDyslexic"]])}
        ${segRow("screenTint", "Screen tint", [["none", "Off"], ["warm", "Warm"], ["amber", "Amber"], ["sepia", "Sepia"], ["green", "Green"], ["rose", "Rose"]])}
        ${segRow("dimmer", "Dimmer", [["0", "Off"], ["15", "15%"], ["30", "30%"], ["45", "45%"]])}
        ${segRow("contrastTheme", "Theme override", [["none", "Off"], ["hc-dark", "HC Dark"], ["hc-light", "HC Light"], ["paper", "Paper"]])}
        ${segRow("measure", "Line length", [["default", "Default"], ["narrow", "62ch"], ["wide", "80ch"]])}
        <div class="a11y-quick-row">
          <strong id="aq-cvd">Color filter</strong>
          <select class="field" id="aq-cvd-sel" aria-labelledby="aq-cvd" style="max-width:210px">
            ${[["none", "None"], ["protanopia", "Protanopia"], ["deuteranopia", "Deuteranopia"], ["tritanopia", "Tritanopia"], ["grayscale", "Grayscale"], ["inverted", "Smart invert"]].map(([v, l]) => `<option value="${v}"${(a.colorFilter || "none") === v ? " selected" : ""}>${l}</option>`).join("")}
          </select>
        </div>
      </div>
      <div class="a11y-quick-section">
        <h4>Quick Toggles</h4>
        <div class="a11y-quick-toggles">
          ${toggleItem("contrast", "Higher contrast")}
          ${toggleItem("focus", "Strong focus rings")}
          ${toggleItem("underline", "Underline links")}
          ${toggleItem("targets", "Larger controls")}
          ${toggleItem("readingRuler", "Reading ruler")}
          ${toggleItem("bionicReading", "Bionic reading")}
          ${toggleItem("noItalics", "No italics")}
          ${toggleItem("bigCursor", "Large cursor")}
          ${toggleItem("noTransparency", "Solid surfaces")}
          ${toggleItem("simpleUi", "Simplify UI")}
          ${toggleItem("soundCaptions", "Sound captions")}
          ${toggleItem("visualFlash", "Visual pulse")}
          ${toggleItem("ttsHelper", "Read-aloud bar")}
          ${toggleItem("focusMode", "Focus mode")}
          ${toggleItem("readingBar", "Reading progress bar")}
          ${toggleItem("focusTrail", "Focus tracker")}
          ${toggleItem("dwellClick", "Dwell click")}
          ${toggleItem("showLabels", "Show button labels")}
          ${toggleItem("loupe", "Text loupe")}
          ${toggleItem("highlightLinks", "Highlight links")}
          ${toggleItem("highlightHeadings", "Highlight headings")}
          ${toggleItem("paraHighlight", "Highlight paragraph")}
          ${toggleItem("highlightInputs", "Highlight inputs")}
          ${toggleItem("noSmoothScroll", "Instant scroll")}
          ${toggleItem("crosshair", "Crosshair guides")}
          ${toggleItem("boldText", "Bold body text")}
          ${toggleItem("hideImages", "Text-only mode")}
          ${toggleItem("pageButtons", "Page-scroll buttons")}
          ${toggleItem("announceRoutes", "Announce pages")}
          ${toggleItem("muteAudio", "Mute audio")}
        </div>
      </div>
      <div class="a11y-quick-section" style="display:flex;gap:8px;flex-wrap:wrap;justify-content:space-between;align-items:center">
        <div style="display:flex;gap:8px;flex-wrap:wrap">
          <button class="btn btn-sm btn-accent" type="button" id="aq-read">${icon("speak")}Read page aloud</button>
          <button class="btn btn-sm" type="button" id="aq-audit">Check page</button>
          <button class="btn btn-sm" type="button" id="aq-contrast">Contrast</button>
          <button class="btn btn-sm" type="button" id="aq-headings">Headings</button>
          <button class="btn btn-sm" type="button" id="aq-jump">Quick jump</button>
          <button class="btn btn-sm" type="button" id="aq-motion">${a.motion === "reduce" ? "Motion: Reduced" : "Reduce motion"}</button>
        </div>
        <a class="btn btn-sm" href="#settings/a11y" data-close>Full settings →</a>
      </div>
    </div>`;
  const m = modal({ title: "Accessibility", wide: true, body });
  const announce = (msg) => {
    const s = document.getElementById("toast-status");
    if (s) s.textContent = msg;
  };
  $$("[data-aq-seg]", m.root).forEach((g) => {
    g.onclick = (e) => {
      const b = e.target.closest("[data-v]");
      if (!b) return;
      settings.a11y[g.dataset.aqSeg] = b.dataset.v;
      saveSettings();
      $$("button", g).forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      announce(`${g.dataset.aqSeg}: ${b.textContent.trim()}`);
    };
  });
  $$("[data-aq-chk]", m.root).forEach((c) => {
    c.onchange = () => {
      settings.a11y[c.dataset.aqChk] = c.checked;
      saveSettings();
    };
  });
  $("#aq-cvd-sel", m.root).onchange = (e) => {
    settings.a11y.colorFilter = e.target.value;
    saveSettings();
  };
  $$("[data-aq-preset]", m.root).forEach((b) => {
    b.onclick = () => {
      applyPreset(b.dataset.aqPreset);
      m.close();
      openA11yPanel();
    };
  });
  $("#aq-read", m.root).onclick = () => {
    readSelectionOrPage();
  };
  $("#aq-audit", m.root).onclick = () => {
    m.close();
    openA11yAudit();
  };
  $("#aq-contrast", m.root).onclick = () => {
    m.close();
    openContrastChecker();
  };
  $("#aq-headings", m.root).onclick = () => {
    m.close();
    openHeadingNav();
  };
  $("#aq-jump", m.root).onclick = () => {
    m.close();
    openJumpMenu();
  };
  $("#aq-motion", m.root).onclick = (e) => {
    const next = settings.a11y.motion === "reduce" ? "system" : "reduce";
    settings.a11y.motion = next;
    saveSettings();
    e.currentTarget.textContent = next === "reduce" ? "Motion: Reduced" : "Reduce motion";
    toast(next === "reduce" ? "Motion reduced." : "Motion follows device setting.");
  };
}

// --- Initialization & Global Accessibility Shortcuts ---
let a11yInited = false;
export function initA11y() {
  if (a11yInited) return;
  a11yInited = true;
  bindRuler();
  bindCaptions();
  applyA11yExtras(settings.a11y);

  // Re-apply bionic reading & optionally announce route changes
  window.addEventListener("hashchange", () => {
    if (settings.a11y?.bionicReading) {
      setTimeout(() => applyBionicReading(true), 220);
      setTimeout(() => applyBionicReading(true), 850);
    }
    if (settings.a11y?.announceRoutes) {
      setTimeout(() => {
        const s = document.getElementById("toast-status");
        if (s) s.textContent = `Navigated to ${document.title || "page"}`;
      }, 280);
    }
    if (settings.a11y?.muteAudio) {
      setTimeout(() => applyMuteAudio(true), 250);
    }
  });

  // Global Alt+Shift shortcuts (never conflict with typing or normal keys)
  document.addEventListener("keydown", (e) => {
    if (e.defaultPrevented || e.isComposing || !e.altKey || !e.shiftKey || e.ctrlKey || e.metaKey) return;
    const k = e.key.toLowerCase();
    if (k === "a") {
      e.preventDefault();
      openA11yPanel();
    } else if (k === "r") {
      e.preventDefault();
      readSelectionOrPage();
    } else if (k === "l") {
      e.preventDefault();
      settings.a11y.readingRuler = !settings.a11y.readingRuler;
      saveSettings();
      toast(settings.a11y.readingRuler ? "Reading ruler on." : "Reading ruler off.");
    } else if (k === "c") {
      e.preventDefault();
      settings.a11y.contrast = !settings.a11y.contrast;
      saveSettings();
      toast(settings.a11y.contrast ? "Higher contrast on." : "Higher contrast off.");
    } else if (k === "d") {
      e.preventDefault();
      settings.a11y.dwellClick = !settings.a11y.dwellClick;
      saveSettings();
      toast(settings.a11y.dwellClick ? "Dwell click on." : "Dwell click off.");
    } else if (k === "z") {
      e.preventDefault();
      settings.a11y.loupe = !settings.a11y.loupe;
      saveSettings();
      toast(settings.a11y.loupe ? "Text loupe on." : "Text loupe off.");
    } else if (k === "f") {
      e.preventDefault();
      settings.a11y.focusMode = !settings.a11y.focusMode;
      saveSettings();
      toast(settings.a11y.focusMode ? "Focus mode on." : "Focus mode off.");
    } else if (k === "h") {
      e.preventDefault();
      openHeadingNav();
    } else if (k === "j") {
      e.preventDefault();
      openJumpMenu();
    } else if (k === "g") {
      e.preventDefault();
      settings.a11y.crosshair = !settings.a11y.crosshair;
      saveSettings();
      toast(settings.a11y.crosshair ? "Crosshair guides on." : "Crosshair guides off.");
    }
  });
}

// Kitsune Privacy Lab — advanced 100% on-device privacy & security utilities.
// Zero uploads, zero external requests, Web Crypto API only.

import { $, esc, toast, modal } from "./util.js";
import { copyWithAutoClear } from "./privacy-tools.js";

const dlBlob = (blob, name) => {
  const b = blob instanceof Blob ? blob : new Blob([blob], { type: "application/octet-stream" });
  const a = document.createElement("a");
  const u = URL.createObjectURL(b);
  a.href = u;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(u), 2000);
};
const fmtBytes = (n) => (n < 1024 ? `${n} B` : n < 1048576 ? `${(n / 1024).toFixed(1)} KB` : `${(n / 1048576).toFixed(2)} MB`);
const toHex = (buf) => [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");

// ---------- 1. Password & Diceware Passphrase Generator ----------
const WORDS = [
  "amber", "anchor", "atlas", "autumn", "bamboo", "beacon", "birch", "breeze", "canyon", "cedar",
  "cinder", "clover", "cobalt", "comet", "copper", "coral", "crane", "crystal", "cypress", "dahlia",
  "dawn", "delta", "drift", "ember", "fable", "falcon", "fern", "flint", "forest", "fox",
  "frost", "garden", "ginger", "glacier", "granite", "harbor", "hazel", "horizon", "indigo", "island",
  "ivory", "jade", "jasmine", "juniper", "lantern", "laurel", "linen", "lotus", "lunar", "maple",
  "marble", "meadow", "meteor", "mist", "moss", "nectar", "nimbus", "nutmeg", "oak", "obsidian",
  "ochre", "olive", "onyx", "orchid", "origin", "osprey", "paper", "pebble", "pepper", "petal",
  "phoenix", "pine", "plover", "plum", "polar", "poplar", "prism", "quartz", "quill", "rain",
  "raven", "reed", "ridge", "ripple", "river", "robin", "saffron", "sage", "salmon", "satin",
  "scroll", "shadow", "shell", "sierra", "silk", "silver", "slate", "snow", "solar", "sorrel",
  "spark", "sparrow", "spruce", "star", "stone", "stream", "summit", "sunset", "swift", "tea",
  "thistle", "timber", "topaz", "tulip", "valley", "velvet", "violet", "willow", "winter", "wren",
];

function randInt(max) {
  const arr = new Uint32Array(1);
  const limit = Math.floor(0x100000000 / max) * max;
  let v;
  do { crypto.getRandomValues(arr); v = arr[0]; } while (v >= limit);
  return v % max;
}
function estimateEntropy(pw) {
  if (!pw) return { bits: 0, label: "Empty" };
  let pool = 0;
  if (/[a-z]/.test(pw)) pool += 26;
  if (/[A-Z]/.test(pw)) pool += 26;
  if (/\d/.test(pw)) pool += 10;
  if (/[^a-zA-Z0-9]/.test(pw)) pool += 32;
  const bits = Math.round(pw.length * Math.log2(Math.max(pool, 1)));
  const label = bits >= 90 ? "Very strong" : bits >= 65 ? "Strong" : bits >= 45 ? "Fair" : "Weak";
  return { bits, label };
}
export function generatePassword(len = 20, { upper = true, lower = true, digits = true, symbols = true, noAmbig = true } = {}) {
  let chars = "";
  if (lower) chars += noAmbig ? "abcdefghijkmnopqrstuvwxyz" : "abcdefghijklmnopqrstuvwxyz";
  if (upper) chars += noAmbig ? "ABCDEFGHJKLMNPQRSTUVWXYZ" : "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  if (digits) chars += noAmbig ? "23456789" : "0123456789";
  if (symbols) chars += "!@#$%^&*()-_=+[]{}:;,.?";
  if (!chars) chars = "abcdefghijklmnopqrstuvwxyz";
  let out = "";
  for (let i = 0; i < len; i++) out += chars[randInt(chars.length)];
  return out;
}
export function generatePassphrase(words = 5, sep = "-", addNum = true) {
  const chosen = Array.from({ length: words }, () => WORDS[randInt(WORDS.length)]);
  if (addNum) chosen[randInt(chosen.length)] += String(randInt(90) + 10);
  return chosen.join(sep);
}
export function openPasswordToolDialog() {
  const m = modal({
    title: "Password & passphrase generator",
    body: `<div class="form">
      <div class="seg" id="pg-mode">
        <button type="button" data-m="phrase" aria-pressed="true">Passphrase</button>
        <button type="button" data-m="chars" aria-pressed="false">Random chars</button>
      </div>
      <div style="display:flex;gap:8px;align-items:center">
        <input class="field mono" id="pg-out" readonly aria-label="Generated password" style="font-size:15px">
        <button class="btn btn-accent" type="button" id="pg-regen">New</button>
        <button class="btn" type="button" id="pg-copy">Copy</button>
      </div>
      <div id="pg-opts-phrase" class="pv-actions" style="align-items:center">
        <label style="font-size:13px">Words: <input type="range" id="pg-words" min="4" max="9" value="5" style="accent-color:var(--accent)"> <span id="pg-words-v" class="mono">5</span></label>
        <label style="font-size:13px;display:inline-flex;gap:6px;align-items:center"><input type="checkbox" id="pg-num" checked style="accent-color:var(--accent)"> Add number</label>
      </div>
      <div id="pg-opts-chars" class="pv-actions" style="align-items:center" hidden>
        <label style="font-size:13px">Length: <input type="range" id="pg-len" min="10" max="48" value="22" style="accent-color:var(--accent)"> <span id="pg-len-v" class="mono">22</span></label>
        <label style="font-size:13px;display:inline-flex;gap:4px;align-items:center"><input type="checkbox" id="pg-up" checked style="accent-color:var(--accent)"> A–Z</label>
        <label style="font-size:13px;display:inline-flex;gap:4px;align-items:center"><input type="checkbox" id="pg-dg" checked style="accent-color:var(--accent)"> 0–9</label>
        <label style="font-size:13px;display:inline-flex;gap:4px;align-items:center"><input type="checkbox" id="pg-sy" checked style="accent-color:var(--accent)"> Symbols</label>
      </div>
      <p class="muted" id="pg-str" style="margin:0;font-size:13px"></p>
      <p class="muted" style="margin:0;font-size:12px">Generated locally with <code>crypto.getRandomValues()</code>. Copy auto-clears after 30 seconds.</p>
    </div>`,
    actions: `<button class="btn" type="button" data-close>Close</button>`,
  });
  let mode = "phrase";
  const gen = () => {
    const val = mode === "phrase"
      ? generatePassphrase(Number($("#pg-words", m.root).value), "-", $("#pg-num", m.root).checked)
      : generatePassword(Number($("#pg-len", m.root).value), { upper: $("#pg-up", m.root).checked, digits: $("#pg-dg", m.root).checked, symbols: $("#pg-sy", m.root).checked });
    $("#pg-out", m.root).value = val;
    const est = mode === "phrase"
      ? { bits: Math.round(Number($("#pg-words", m.root).value) * Math.log2(WORDS.length) + ($("#pg-num", m.root).checked ? 6.5 : 0)), label: Number($("#pg-words", m.root).value) >= 6 ? "Very strong" : "Strong" }
      : estimateEntropy(val);
    $("#pg-str", m.root).textContent = `Estimated entropy: ~${est.bits} bits (${est.label})`;
  };
  $("#pg-mode", m.root).onclick = (e) => {
    const b = e.target.closest("[data-m]"); if (!b) return;
    mode = b.dataset.m;
    m.root.querySelectorAll("#pg-mode button").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    $("#pg-opts-phrase", m.root).hidden = mode !== "phrase";
    $("#pg-opts-chars", m.root).hidden = mode !== "chars";
    gen();
  };
  $("#pg-words", m.root).oninput = (e) => { $("#pg-words-v", m.root).textContent = e.target.value; gen(); };
  $("#pg-len", m.root).oninput = (e) => { $("#pg-len-v", m.root).textContent = e.target.value; gen(); };
  ["#pg-num", "#pg-up", "#pg-dg", "#pg-sy"].forEach((s) => { $(s, m.root).onchange = gen; });
  $("#pg-regen", m.root).onclick = gen;
  $("#pg-copy", m.root).onclick = () => copyWithAutoClear($("#pg-out", m.root).value, 30);
  gen();
}

// ---------- 2. File Encryptor / Decryptor (AES-256-GCM, .kitsune.enc) ----------
const MAGIC = new TextEncoder().encode("KENC1");
async function deriveFileKey(pass, salt) {
  const mat = await crypto.subtle.importKey("raw", new TextEncoder().encode(pass), "PBKDF2", false, ["deriveKey"]);
  return crypto.subtle.deriveKey({ name: "PBKDF2", salt, iterations: 120_000, hash: "SHA-256" }, mat, { name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]);
}
export function openFileEncryptorDialog() {
  if (!window.crypto?.subtle) return toast("Web Crypto isn't available here.");
  const m = modal({
    title: "Encrypt / decrypt any file (AES-256-GCM)",
    body: `<form class="form" id="fe-form">
      <p class="muted" style="margin:0">Encrypt a file into a <code>.kitsune.enc</code> container—or select a <code>.kitsune.enc</code> file to restore the original. Everything runs in memory on your device.</p>
      <div class="pv-dropzone" id="fe-drop">
        <span>Drop a file or <code>.kitsune.enc</code> here, or click to pick</span>
        <input type="file" id="fe-file">
      </div>
      <p class="muted" id="fe-picked" style="margin:0;font-size:13px">No file selected.</p>
      <input class="field" id="fe-pass" type="password" autocomplete="off" placeholder="Passphrase (min 6 characters)" required>
      <p class="status" id="fe-status"></p>
      <div class="pv-actions">
        <button class="btn btn-accent" type="submit" id="fe-enc">Encrypt &amp; download</button>
        <button class="btn" type="button" id="fe-dec">Decrypt &amp; download</button>
      </div>
    </form>`,
    actions: `<button class="btn" type="button" data-close>Close</button>`,
  });
  let file = null;
  const pickFile = (f) => {
    file = f || null;
    $("#fe-picked", m.root).textContent = file ? `${file.name} (${fmtBytes(file.size)})` : "No file selected.";
  };
  const drop = $("#fe-drop", m.root);
  drop.ondragover = (e) => { e.preventDefault(); drop.classList.add("over"); };
  drop.ondragleave = () => drop.classList.remove("over");
  drop.ondrop = (e) => { e.preventDefault(); drop.classList.remove("over"); pickFile(e.dataTransfer?.files?.[0]); };
  $("#fe-file", m.root).onchange = (e) => pickFile(e.target.files?.[0]);
  const setStatus = (t, cls = "") => { const s = $("#fe-status", m.root); s.className = "status " + cls; s.textContent = t; };
  $("#fe-form", m.root).onsubmit = async (e) => {
    e.preventDefault();
    const pass = $("#fe-pass", m.root).value;
    if (!file) return setStatus("Choose a file first.", "err");
    if (pass.length < 6) return setStatus("Use at least 6 characters.", "err");
    try {
      setStatus("Encrypting locally…");
      const salt = crypto.getRandomValues(new Uint8Array(16));
      const iv = crypto.getRandomValues(new Uint8Array(12));
      const key = await deriveFileKey(pass, salt);
      const data = await file.arrayBuffer();
      const ct = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, data));
      const meta = new TextEncoder().encode(JSON.stringify({ name: file.name, type: file.type || "application/octet-stream", size: file.size }));
      const metaLen = new Uint8Array(4);
      new DataView(metaLen.buffer).setUint32(0, meta.length, false);
      const out = new Uint8Array(MAGIC.length + salt.length + iv.length + 4 + meta.length + ct.length);
      let o = 0;
      for (const part of [MAGIC, salt, iv, metaLen, meta, ct]) { out.set(part, o); o += part.length; }
      dlBlob(out, file.name + ".kitsune.enc");
      setStatus(`Encrypted ${file.name} (${fmtBytes(out.length)}).`, "ok");
    } catch {
      setStatus("Encryption failed.", "err");
    }
  };
  $("#fe-dec", m.root).onclick = async () => {
    const pass = $("#fe-pass", m.root).value;
    if (!file) return setStatus("Choose a .kitsune.enc file first.", "err");
    if (!pass) return setStatus("Enter the passphrase.", "err");
    try {
      setStatus("Decrypting locally…");
      const buf = new Uint8Array(await file.arrayBuffer());
      const head = new TextDecoder().decode(buf.slice(0, 5));
      if (head !== "KENC1") return setStatus("Not a valid Kitsune encrypted file.", "err");
      const salt = buf.slice(5, 21);
      const iv = buf.slice(21, 33);
      const metaLen = new DataView(buf.buffer, buf.byteOffset + 33, 4).getUint32(0, false);
      const meta = JSON.parse(new TextDecoder().decode(buf.slice(37, 37 + metaLen)));
      const ct = buf.slice(37 + metaLen);
      const key = await deriveFileKey(pass, salt);
      const pt = await crypto.subtle.decrypt({ name: "AES-GCM", iv }, key, ct);
      dlBlob(new Blob([pt], { type: meta.type || "application/octet-stream" }), meta.name || "decrypted.bin");
      setStatus(`Decrypted ${meta.name || "file"} (${fmtBytes(pt.byteLength)}).`, "ok");
    } catch {
      setStatus("Wrong passphrase or corrupted file.", "err");
    }
  };
}

// ---------- 3. Zero-Width & Invisible Character Stripper ----------
const INVIS_RE = /[\u200B-\u200F\u202A-\u202E\u2060-\u206F\uFEFF\u00AD]/g;
const MIXED_SCRIPT_RE = /(?=.*[A-Za-z])(?=.*[\u0400-\u04FF\u0370-\u03FF])/;
export function cleanInvisibleChars(text) {
  const hits = String(text || "").match(INVIS_RE) || [];
  const cleaned = String(text || "").replace(INVIS_RE, "");
  const mixedScript = MIXED_SCRIPT_RE.test(cleaned);
  return { cleaned, removedCount: hits.length, mixedScript };
}
export function openTextSanitizerDialog() {
  const m = modal({
    title: "Invisible tracker & watermark stripper",
    body: `<div class="form">
      <p class="muted" style="margin:0">Paste text or a suspicious URL to detect and strip zero-width watermarks (<code>U+200B</code>, <code>U+200C</code>, <code>U+2060</code>, bidi overrides, BOM, soft hyphens) and flag mixed-script lookalike phishing characters.</p>
      <textarea class="field" id="zw-in" rows="4" placeholder="Paste text to inspect…"></textarea>
      <div class="pv-actions">
        <button class="btn btn-accent" type="button" id="zw-go">Inspect &amp; clean</button>
        <button class="btn" type="button" id="zw-copy" disabled>Copy clean text</button>
      </div>
      <p class="status" id="zw-status"></p>
      <textarea class="field" id="zw-out" rows="4" readonly hidden></textarea>
    </div>`,
    actions: `<button class="btn" type="button" data-close>Close</button>`,
  });
  $("#zw-go", m.root).onclick = () => {
    const res = cleanInvisibleChars($("#zw-in", m.root).value);
    const out = $("#zw-out", m.root);
    out.hidden = false;
    out.value = res.cleaned;
    $("#zw-copy", m.root).disabled = false;
    const s = $("#zw-status", m.root);
    const warns = [];
    if (res.removedCount) warns.push(`Removed ${res.removedCount} hidden character${res.removedCount === 1 ? "" : "s"}`);
    else warns.push("No hidden zero-width characters found");
    if (res.mixedScript) warns.push("WARNING: Mixed Latin + Cyrillic/Greek scripts detected (possible lookalike spoofing)");
    s.className = "status " + (res.mixedScript ? "err" : res.removedCount ? "ok" : "");
    s.textContent = warns.join(" · ");
  };
  $("#zw-copy", m.root).onclick = () => copyWithAutoClear($("#zw-out", m.root).value, 0);
}

// ---------- 4. PII Text Redactor ----------
const PII_RULES = [
  ["emails", /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g, "[EMAIL]"],
  ["phones", /\b(?:\+?1[-.\s]?)?(?:\(?\d{3}\)?[-.\s])\d{3}[-.\s]\d{4}\b/g, "[PHONE]"],
  ["ipv4", /\b(?:(?:25[0-5]|2[0-4]\d|1?\d?\d)\.){3}(?:25[0-5]|2[0-4]\d|1?\d?\d)\b/g, "[IP]"],
  ["cards", /\b(?:\d{4}[-\s]?){3}\d{4}\b/g, "[CARD]"],
  ["ssn", /\b\d{3}-\d{2}-\d{4}\b/g, "[SSN]"],
  ["tokens", /\b(?:sk-[a-zA-Z0-9_-]{16,}|ghp_[a-zA-Z0-9]{20,}|AIza[0-9A-Za-z_-]{20,}|xox[baprs]-[a-zA-Z0-9-]{16,})\b/g, "[TOKEN]"],
];
export function redactPiiText(text) {
  let out = String(text || "");
  const counts = {};
  let total = 0;
  for (const [name, re, tag] of PII_RULES) {
    const matches = out.match(re);
    if (matches?.length) {
      counts[name] = matches.length;
      total += matches.length;
      out = out.replace(re, tag);
    }
  }
  return { redacted: out, counts, total };
}
export function openRedactorDialog() {
  const m = modal({
    title: "PII & secret redactor",
    body: `<div class="form">
      <p class="muted" style="margin:0">Automatically scrub emails, phone numbers, IPv4 addresses, card-like numbers, SSNs, and API tokens (<code>sk-...</code>, <code>ghp_...</code>, <code>AIza...</code>) before sharing or pasting text elsewhere.</p>
      <textarea class="field" id="rd-in" rows="4" placeholder="Paste text to redact…"></textarea>
      <div class="pv-actions">
        <button class="btn btn-accent" type="button" id="rd-go">Redact locally</button>
        <button class="btn" type="button" id="rd-copy" disabled>Copy redacted</button>
      </div>
      <p class="status" id="rd-status"></p>
      <textarea class="field" id="rd-out" rows="4" readonly hidden></textarea>
    </div>`,
    actions: `<button class="btn" type="button" data-close>Close</button>`,
  });
  $("#rd-go", m.root).onclick = () => {
    const res = redactPiiText($("#rd-in", m.root).value);
    const out = $("#rd-out", m.root);
    out.hidden = false;
    out.value = res.redacted;
    $("#rd-copy", m.root).disabled = false;
    const parts = Object.entries(res.counts).map(([k, v]) => `${v} ${k}`);
    $("#rd-status", m.root).className = "status " + (res.total ? "ok" : "");
    $("#rd-status", m.root).textContent = res.total ? `Redacted ${res.total} item${res.total === 1 ? "" : "s"}: ${parts.join(", ")}.` : "No common PII or secret patterns detected.";
  };
  $("#rd-copy", m.root).onclick = () => copyWithAutoClear($("#rd-out", m.root).value, 0);
}

// ---------- 5. File / Text SHA-256 & SHA-512 Integrity Hasher ----------
export function openHashToolDialog() {
  if (!window.crypto?.subtle) return toast("Web Crypto isn't available here.");
  const m = modal({
    title: "SHA-256 / SHA-512 integrity verifier",
    body: `<div class="form">
      <p class="muted" style="margin:0">Verify downloads, backups, or files locally without uploading anything.</p>
      <label class="btn" style="position:relative;justify-self:start">Choose file…
        <input type="file" id="hs-file" style="position:absolute;inset:0;opacity:0;cursor:pointer">
      </label>
      <input class="field mono" id="hs-text" placeholder="Or type/paste text to hash…">
      <input class="field mono" id="hs-exp" placeholder="Optional: paste expected SHA-256 or SHA-512 checksum to compare">
      <div id="hs-out" hidden>
        <label class="lbl">SHA-256</label>
        <input class="field mono" id="hs-256" readonly>
        <label class="lbl" style="margin-top:6px">SHA-512</label>
        <input class="field mono" id="hs-512" readonly>
        <p class="status" id="hs-cmp" style="margin-top:6px"></p>
      </div>
    </div>`,
    actions: `<button class="btn" type="button" data-close>Close</button>`,
  });
  let last256 = "", last512 = "";
  const compare = () => {
    const exp = $("#hs-exp", m.root).value.trim().toLowerCase();
    const cmp = $("#hs-cmp", m.root);
    if (!exp || (!last256 && !last512)) { cmp.textContent = ""; cmp.className = "status"; return; }
    if (exp === last256 || exp === last512) { cmp.className = "status ok"; cmp.textContent = "Checksum MATCH — file is intact."; }
    else { cmp.className = "status err"; cmp.textContent = "Checksum MISMATCH — file differs from expected hash."; }
  };
  const compute = async (buf) => {
    const [h256, h512] = await Promise.all([crypto.subtle.digest("SHA-256", buf), crypto.subtle.digest("SHA-512", buf)]);
    last256 = toHex(h256);
    last512 = toHex(h512);
    $("#hs-out", m.root).hidden = false;
    $("#hs-256", m.root).value = last256;
    $("#hs-512", m.root).value = last512;
    compare();
  };
  $("#hs-file", m.root).onchange = async (e) => { const f = e.target.files?.[0]; if (f) compute(await f.arrayBuffer()); };
  $("#hs-text", m.root).oninput = (e) => compute(new TextEncoder().encode(e.target.value));
  $("#hs-exp", m.root).oninput = compare;
}

// ---------- 6. Browser Privacy & Fingerprint Surface Inspector ----------
export async function openFingerprintInspectorDialog() {
  let quota = "Unknown";
  try {
    const est = await navigator.storage?.estimate?.();
    if (est?.usage != null) quota = `${fmtBytes(est.usage)} used of ${fmtBytes(est.quota || 0)}`;
  } catch {}
  let webgl = "Unavailable";
  try {
    const gl = document.createElement("canvas").getContext("webgl");
    const dbg = gl?.getExtension("WEBGL_debug_renderer_info");
    webgl = dbg ? String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL)) : gl ? "Enabled (renderer hidden)" : "Disabled";
  } catch {}
  const gpc = navigator.globalPrivacyControl === true ? "Enabled" : "Not signaled";
  const dnt = navigator.doNotTrack === "1" ? "Enabled" : "Not set";
  const rows = [
    ["Global Privacy Control (GPC)", gpc],
    ["Do Not Track (DNT)", dnt],
    ["Timezone", Intl.DateTimeFormat().resolvedOptions().timeZone || "Unknown"],
    ["Languages", (navigator.languages || [navigator.language]).join(", ")],
    ["Screen & pixel ratio", `${screen.width}×${screen.height} @ ${devicePixelRatio}×`],
    ["CPU cores (hint)", String(navigator.hardwareConcurrency || "Hidden")],
    ["Device memory (hint)", navigator.deviceMemory ? `${navigator.deviceMemory} GB` : "Hidden"],
    ["Cookies enabled", navigator.cookieEnabled ? "Yes" : "No"],
    ["WebGL renderer", webgl],
    ["Origin storage", quota],
    ["HTTPS context", location.protocol === "https:" ? "Yes (encrypted)" : location.hostname === "localhost" || location.hostname === "127.0.0.1" ? "Localhost" : "No (HTTP)"],
  ];
  modal({
    title: "Browser fingerprint surface",
    body: `<div class="form">
      <p class="muted" style="margin:0">What any website can read from this browser right now. Kitsune never sends this anywhere.</p>
      <div class="pv-check-list">${rows.map(([k, v]) => `
        <div class="pv-check-row">
          <strong>${esc(k)}</strong>
          <span class="muted mono" style="font-size:12px;text-align:right;word-break:break-word">${esc(v)}</span>
        </div>`).join("")}</div>
    </div>`,
    actions: `<button class="btn" type="button" data-close>Close</button>`,
  });
}

// ---------- 7. Privacy Reading Curtain (horizontal anti-shoulder-surf slit) ----------
let curtainMove = null;
export function syncPrivacyCurtain(on) {
  document.documentElement.classList.toggle("pv-curtain", !!on);
  let el = $("#pv-curtain");
  if (on && !el) {
    el = document.createElement("div");
    el.id = "pv-curtain";
    el.className = "pv-curtain-layer";
    el.setAttribute("aria-hidden", "true");
    document.body.appendChild(el);
    curtainMove = (e) => {
      const y = e.touches?.[0]?.clientY ?? e.clientY;
      if (typeof y === "number") el.style.setProperty("--pv-cy", `${Math.max(80, Math.min(innerHeight - 80, y))}px`);
    };
    addEventListener("pointermove", curtainMove, { passive: true });
    addEventListener("touchmove", curtainMove, { passive: true });
  } else if (!on) {
    el?.remove();
    if (curtainMove) {
      removeEventListener("pointermove", curtainMove);
      removeEventListener("touchmove", curtainMove);
      curtainMove = null;
    }
  }
}

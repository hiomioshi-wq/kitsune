// Kitsune Privacy Tools — 100% on-device, zero network uploads.
// Includes: AES-256-GCM encrypted vault, URL tracker cleaner, EXIF metadata stripper,
// Panic/Boss decoy screen, Privacy Score & Checkup, and local privacy report export.

import { $, esc, toast, modal, confirmBox } from "./util.js";
import { kvGet } from "./store.js";

const VAULT_KEY = "kitsune.vault.v1";
const TRACK_PARAMS = /^(utm_[a-z0-9_]+|fbclid|gclid|gclsrc|dclid|msclkid|yclid|twclid|igshid|igsh|mc_cid|mc_eid|_hsenc|_hsmi|mkt_tok|oly_anon_id|oly_enc_id|vero_id|vero_conv|ref_src|ref_url|s_cid|wickedid|__s|_ga|_gl|trk|trkCampaign|spm|scm|share_id|si|rb_clickid|s_kwcid|epik|pk_campaign|pk_kwd|matomo_campaign|mtm_campaign|mtm_source|mtm_medium|sc_campaign|sc_channel|vero_id|hsCtaTracking|zanpid|feature|pp|ab_channel)$/i;
const LOCAL_HOST = /^(localhost|127\.0\.0\.1|\[::1\]|.*\.local)$/i;

// ---------- URL tracker cleaner ----------
export function analyzeAndCleanUrl(raw, { autoHttps = true } = {}) {
  const input = String(raw || "").trim();
  if (!input) return { ok: false, error: "Paste a URL first." };
  let candidate = input;
  if (!/^https?:\/\//i.test(candidate) && /^[a-z0-9.-]+\.[a-z]{2,}(\/|$|\?)/i.test(candidate)) {
    candidate = "https://" + candidate;
  }
  let u;
  try { u = new URL(candidate); } catch { return { ok: false, error: "That doesn't look like a valid http(s) URL." }; }
  if (!/^https?:$/i.test(u.protocol)) return { ok: false, error: "Only http and https links can be cleaned." };
  const removed = [];
  for (const k of [...u.searchParams.keys()]) {
    if (TRACK_PARAMS.test(k)) {
      removed.push(`${k}=${u.searchParams.get(k)}`);
      u.searchParams.delete(k);
    }
  }
  let upgradedHttps = false;
  if (autoHttps && u.protocol === "http:" && !LOCAL_HOST.test(u.hostname)) {
    u.protocol = "https:";
    upgradedHttps = true;
  }
  return { ok: true, original: input, cleaned: u.href, removed, upgradedHttps, changed: u.href !== input };
}

export function copyWithAutoClear(text, seconds = 30) {
  if (!navigator.clipboard?.writeText) {
    toast("Clipboard isn't available in this browser.");
    return;
  }
  navigator.clipboard.writeText(text).then(() => {
    toast(seconds > 0 ? `Copied. Clipboard will clear in ${seconds}s.` : "Copied to clipboard.");
    if (seconds > 0) {
      setTimeout(async () => {
        try {
          const cur = await navigator.clipboard.readText?.();
          if (cur === text) await navigator.clipboard.writeText("");
        } catch {
          // Some browsers restrict readText without focus; ignore quietly.
        }
      }, seconds * 1000);
    }
  }).catch(() => toast("Couldn't copy to clipboard."));
}

export function openLinkCleanerDialog() {
  const m = modal({
    title: "Link tracker cleaner",
    body: `<div class="form">
      <p class="muted" style="margin:0">Paste any link to strip tracking parameters (<code>utm_*</code>, <code>fbclid</code>, <code>gclid</code>, <code>si</code>, <code>igsh</code>, etc.) and upgrade HTTP to HTTPS. Runs completely on this device.</p>
      <textarea class="field" id="lc-in" rows="3" placeholder="https://example.com/article?utm_source=x&fbclid=123"></textarea>
      <div class="pv-actions">
        <button class="btn btn-accent" type="button" id="lc-go">Clean link</button>
        <button class="btn" type="button" id="lc-paste">Paste</button>
        <label style="display:inline-flex;align-items:center;gap:6px;font-size:13px"><input type="checkbox" id="lc-https" checked style="accent-color:var(--accent)"> Upgrade to HTTPS</label>
      </div>
      <div id="lc-out" hidden>
        <label class="lbl" for="lc-clean">Clean link</label>
        <textarea class="field mono" id="lc-clean" rows="2" readonly></textarea>
        <p class="muted" id="lc-info" style="margin:6px 0 8px;font-size:13px"></p>
        <button class="btn" type="button" id="lc-copy">Copy clean link</button>
      </div>
    </div>`,
    actions: `<button class="btn" type="button" data-close>Close</button>`,
  });
  const run = () => {
    const res = analyzeAndCleanUrl($("#lc-in", m.root).value, { autoHttps: $("#lc-https", m.root).checked });
    const out = $("#lc-out", m.root);
    if (!res.ok) { out.hidden = true; return toast(res.error); }
    out.hidden = false;
    $("#lc-clean", m.root).value = res.cleaned;
    const parts = [];
    if (res.removed.length) parts.push(`Removed ${res.removed.length} tracker${res.removed.length === 1 ? "" : "s"} (${res.removed.map((x) => x.split("=")[0]).join(", ")})`);
    if (res.upgradedHttps) parts.push("Upgraded http → https");
    $("#lc-info", m.root).textContent = parts.length ? parts.join(" · ") : "Already clean — no known tracking parameters found.";
  };
  $("#lc-go", m.root).onclick = run;
  $("#lc-paste", m.root).onclick = async () => {
    try { $("#lc-in", m.root).value = await navigator.clipboard.readText(); run(); }
    catch { toast("Paste directly into the box above."); }
  };
  $("#lc-copy", m.root).onclick = () => copyWithAutoClear($("#lc-clean", m.root).value, 0);
}

// ---------- AES-256-GCM Encrypted Private Vault ----------
const b64 = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf)));
const unb64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));

async function deriveVaultKey(passphrase, saltBytes, iterations = 120_000) {
  const mat = await crypto.subtle.importKey("raw", new TextEncoder().encode(passphrase), "PBKDF2", false, ["deriveKey"]);
  return crypto.subtle.deriveKey(
    { name: "PBKDF2", salt: saltBytes, iterations, hash: "SHA-256" },
    mat,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt", "decrypt"],
  );
}
export function hasEncryptedVault() {
  try { return !!JSON.parse(localStorage.getItem(VAULT_KEY) || "null")?.ct; } catch { return false; }
}
async function encryptVaultText(text, passphrase) {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const key = await deriveVaultKey(passphrase, salt);
  const ct = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, new TextEncoder().encode(text));
  const payload = { v: 1, alg: "AES-256-GCM", kdf: "PBKDF2-SHA256", iter: 120_000, salt: b64(salt), iv: b64(iv), ct: b64(ct), updatedAt: Date.now() };
  try { localStorage.setItem(VAULT_KEY, JSON.stringify(payload)); }
  catch { throw new Error("Couldn't save vault to browser storage (storage may be full or blocked)."); }
  return payload;
}
async function decryptVaultText(passphrase) {
  let raw = null;
  try { raw = JSON.parse(localStorage.getItem(VAULT_KEY) || "null"); } catch { throw new Error("Vault data is corrupted."); }
  if (!raw?.ct || !raw?.salt || !raw?.iv) throw new Error("No vault found.");
  const key = await deriveVaultKey(passphrase, unb64(raw.salt), raw.iter || 120_000);
  const pt = await crypto.subtle.decrypt({ name: "AES-GCM", iv: unb64(raw.iv) }, key, unb64(raw.ct));
  return new TextDecoder().decode(pt);
}

export function openVaultDialog(onChange) {
  const exists = hasEncryptedVault();
  if (!window.crypto?.subtle) return toast("Web Crypto isn't available in this context.");
  if (!exists) {
    const m = modal({
      title: "Create encrypted private vault",
      body: `<form class="form" id="pv-v-new">
        <p class="muted" style="margin:0">Notes in this vault are encrypted locally with <strong>AES-256-GCM</strong> (PBKDF2-SHA256, 120k iterations). Neither your passphrase nor plaintext is ever saved. If you forget the passphrase, the vault cannot be recovered.</p>
        <input class="field" id="pv-v-p1" type="password" autocomplete="new-password" placeholder="Vault passphrase (min 6 characters)" required>
        <input class="field" id="pv-v-p2" type="password" autocomplete="new-password" placeholder="Repeat passphrase" required>
        <label class="btn" style="position:relative;justify-self:start">Import encrypted backup…
          <input type="file" id="pv-v-import" accept=".json,application/json" style="position:absolute;inset:0;opacity:0;cursor:pointer">
        </label>
        <p class="status" id="pv-v-s"></p>
      </form>`,
      actions: `<button class="btn" type="button" data-close>Cancel</button><button class="btn btn-accent" form="pv-v-new">Create vault</button>`,
    });
    $("#pv-v-import", m.root).onchange = async (e) => {
      const f = e.target.files?.[0];
      if (!f) return;
      try {
        const parsed = JSON.parse(await f.text());
        if (!parsed?.ct || !parsed?.salt || !parsed?.iv) throw new Error("Invalid backup");
        localStorage.setItem(VAULT_KEY, JSON.stringify(parsed));
        m.close();
        toast("Encrypted vault backup imported. Enter its passphrase to unlock.");
        onChange?.();
        openVaultDialog(onChange);
      } catch {
        const s = $("#pv-v-s", m.root);
        s.className = "status err";
        s.textContent = "That file isn't a valid Kitsune encrypted vault backup.";
      }
    };
    $("#pv-v-new", m.root).onsubmit = async (e) => {
      e.preventDefault();
      const p1 = $("#pv-v-p1", m.root).value, p2 = $("#pv-v-p2", m.root).value, s = $("#pv-v-s", m.root);
      if (p1.length < 6) { s.className = "status err"; s.textContent = "Use at least 6 characters."; return; }
      if (p1 !== p2) { s.className = "status err"; s.textContent = "Passphrases don't match."; return; }
      await encryptVaultText("", p1);
      m.close();
      toast("Encrypted vault created.");
      onChange?.();
      openVaultEditor(p1, "", onChange);
    };
    return;
  }
  const m = modal({
    title: "Unlock encrypted vault",
    body: `<form class="form" id="pv-v-open">
      <p class="muted" style="margin:0">Enter your vault passphrase to decrypt your private notes locally.</p>
      <input class="field" id="pv-v-pass" type="password" autocomplete="current-password" placeholder="Vault passphrase" required>
      <p class="status" id="pv-v-s"></p>
    </form>`,
    actions: `<button class="btn" type="button" id="pv-v-del">Delete vault</button><button class="btn" type="button" data-close>Cancel</button><button class="btn btn-accent" form="pv-v-open">Unlock</button>`,
  });
  $("#pv-v-del", m.root).onclick = async () => {
    if (!await confirmBox("Delete encrypted vault?", "The encrypted vault data will be permanently erased from this browser. This cannot be undone.", "Delete vault")) return;
    localStorage.removeItem(VAULT_KEY);
    m.close();
    toast("Encrypted vault deleted.");
    onChange?.();
  };
  $("#pv-v-open", m.root).onsubmit = async (e) => {
    e.preventDefault();
    const pass = $("#pv-v-pass", m.root).value, s = $("#pv-v-s", m.root);
    try {
      const text = await decryptVaultText(pass);
      m.close();
      openVaultEditor(pass, text, onChange);
    } catch {
      s.className = "status err";
      s.textContent = "Wrong passphrase or corrupted vault data.";
    }
  };
}

function openVaultEditor(passphrase, initialText, onChange) {
  let currentPass = passphrase;
  let autoLockTimer = null;
  const m = modal({
    title: "Encrypted private vault (unlocked)",
    body: `<div class="form">
      <p class="muted" style="margin:0;font-size:13px">AES-256-GCM · Re-encrypted on save · Auto-locks after 5 min idle · Zero network traffic</p>
      <textarea class="field mono" id="pv-v-text" rows="10" placeholder="Store private notes, reading lists, or sensitive reminders here…">${esc(initialText)}</textarea>
      <div class="pv-actions">
        <button class="btn btn-accent" type="button" id="pv-v-save">Save &amp; encrypt</button>
        <button class="btn" type="button" id="pv-v-copy">Copy (auto-clears in 30s)</button>
        <button class="btn" type="button" id="pv-v-chpass">Change passphrase</button>
        <button class="btn" type="button" id="pv-v-export">Export encrypted</button>
        <button class="btn" type="button" id="pv-v-lock">Lock</button>
      </div>
      <p class="status" id="pv-v-msg"></p>
    </div>`,
    actions: `<button class="btn" type="button" data-close>Close &amp; lock</button>`,
  });
  const resetVaultTimer = () => {
    clearTimeout(autoLockTimer);
    if (!m.root.isConnected) return;
    autoLockTimer = setTimeout(() => {
      if (!m.root.isConnected) return;
      currentPass = "";
      m.close();
      toast("Vault auto-locked after 5 minutes of inactivity.");
    }, 5 * 60_000);
  };
  m.root.addEventListener("input", resetVaultTimer);
  m.root.addEventListener("pointerdown", resetVaultTimer);
  resetVaultTimer();
  $("#pv-v-save", m.root).onclick = async () => {
    await encryptVaultText($("#pv-v-text", m.root).value, currentPass);
    const msg = $("#pv-v-msg", m.root);
    msg.className = "status ok";
    msg.textContent = "Encrypted and saved locally.";
    onChange?.();
  };
  $("#pv-v-chpass", m.root).onclick = () => {
    const draft = $("#pv-v-text", m.root).value;
    const cm = modal({
      title: "Change vault passphrase",
      body: `<form class="form" id="pv-vp-form">
        <p class="muted" style="margin:0">Your vault will be re-encrypted immediately with a new salt and IV.</p>
        <input class="field" id="pv-vp-1" type="password" autocomplete="new-password" placeholder="New passphrase (min 6 characters)" required>
        <input class="field" id="pv-vp-2" type="password" autocomplete="new-password" placeholder="Repeat new passphrase" required>
        <p class="status" id="pv-vp-s"></p>
      </form>`,
      actions: `<button class="btn" type="button" data-close>Cancel</button><button class="btn btn-accent" form="pv-vp-form">Update passphrase</button>`,
    });
    $("#pv-vp-form", cm.root).onsubmit = async (e) => {
      e.preventDefault();
      const a = $("#pv-vp-1", cm.root).value, b = $("#pv-vp-2", cm.root).value, s = $("#pv-vp-s", cm.root);
      if (a.length < 6) { s.className = "status err"; s.textContent = "Use at least 6 characters."; return; }
      if (a !== b) { s.className = "status err"; s.textContent = "Passphrases don't match."; return; }
      await encryptVaultText(draft, a);
      currentPass = a;
      cm.close();
      toast("Vault passphrase updated and re-encrypted.");
      onChange?.();
    };
  };
  $("#pv-v-copy", m.root).onclick = () => copyWithAutoClear($("#pv-v-text", m.root).value, 30);
  $("#pv-v-export", m.root).onclick = () => {
    const raw = localStorage.getItem(VAULT_KEY);
    if (!raw) return toast("Nothing to export yet.");
    downloadBlob(raw, "kitsune-vault.encrypted.json", "application/json");
    toast("Downloaded encrypted vault backup.");
  };
  $("#pv-v-lock", m.root).onclick = () => {
    clearTimeout(autoLockTimer);
    currentPass = "";
    m.close();
    toast("Vault locked.");
  };
}

// ---------- Image Metadata / EXIF Stripper (100% local Canvas) ----------
function fmtBytes(n) {
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
  return `${(n / (1024 * 1024)).toFixed(2)} MB`;
}
function downloadBlob(content, filename, type) {
  const blob = content instanceof Blob ? content : new Blob([content], { type });
  const a = document.createElement("a");
  const u = URL.createObjectURL(blob);
  a.href = u;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(u), 2000);
}
export function openExifStripperDialog() {
  const m = modal({
    title: "Image metadata / EXIF stripper",
    body: `<div class="form">
      <p class="muted" style="margin:0">Drop or choose a photo to strip hidden EXIF metadata (GPS location, camera model, timestamps, software tags) by re-encoding locally on a canvas. Your image never leaves your device.</p>
      <div class="pv-dropzone" id="ex-drop">
        <span>Drop a JPEG, PNG, or WebP here, or click to pick</span>
        <input type="file" id="ex-file" accept="image/jpeg,image/png,image/webp">
      </div>
      <div id="ex-out" hidden>
        <p id="ex-info" class="muted" style="margin:0 0 8px;font-size:13px"></p>
        <img id="ex-prev" alt="Cleaned preview" style="max-width:100%;max-height:220px;border-radius:10px;border:1px solid var(--line,rgb(127 127 127/.25));display:block;margin-bottom:10px">
        <button class="btn btn-accent" type="button" id="ex-dl">Download clean image</button>
      </div>
    </div>`,
    actions: `<button class="btn" type="button" data-close>Close</button>`,
  });
  let cleanBlob = null, cleanName = "cleaned.png";
  const processImage = (f) => {
    if (!f) return;
    const url = URL.createObjectURL(f);
    const img = new Image();
    img.onload = () => {
      const c = document.createElement("canvas");
      c.width = img.naturalWidth;
      c.height = img.naturalHeight;
      c.getContext("2d").drawImage(img, 0, 0);
      const outType = f.type === "image/png" ? "image/png" : f.type === "image/webp" ? "image/webp" : "image/jpeg";
      const ext = outType === "image/png" ? "png" : outType === "image/webp" ? "webp" : "jpg";
      cleanName = f.name.replace(/\.[^.]+$/, "") + "-clean." + ext;
      c.toBlob((blob) => {
        URL.revokeObjectURL(url);
        if (!blob) return toast("Couldn't process that image.");
        cleanBlob = blob;
        $("#ex-out", m.root).hidden = false;
        $("#ex-prev", m.root).src = URL.createObjectURL(blob);
        const diff = f.size - blob.size;
        $("#ex-info", m.root).textContent = `${img.naturalWidth}×${img.naturalHeight} · ${fmtBytes(f.size)} → ${fmtBytes(blob.size)}${diff > 0 ? ` (removed ${fmtBytes(diff)} of metadata/overhead)` : ""} · EXIF/GPS stripped`;
      }, outType, 0.92);
    };
    img.onerror = () => { URL.revokeObjectURL(url); toast("Couldn't read that image file."); };
    img.src = url;
  };
  const drop = $("#ex-drop", m.root);
  drop.ondragover = (e) => { e.preventDefault(); drop.classList.add("over"); };
  drop.ondragleave = () => drop.classList.remove("over");
  drop.ondrop = (e) => { e.preventDefault(); drop.classList.remove("over"); processImage(e.dataTransfer?.files?.[0]); };
  $("#ex-file", m.root).onchange = (e) => processImage(e.target.files?.[0]);
  $("#ex-dl", m.root).onclick = () => {
    if (!cleanBlob) return;
    downloadBlob(cleanBlob, cleanName, cleanBlob.type);
    toast("Downloaded clean image.");
  };
}

// ---------- Panic / Boss Decoy Screen ----------
let panicSavedTitle = "";
export const isPanicActive = () => !!$("#pv-panic");
export function showPanicMode({ onExit } = {}) {
  if ($("#pv-panic")) return;
  try { speechSynthesis?.cancel?.(); } catch {}
  try { document.querySelectorAll("audio, video").forEach((el) => el.pause?.()); } catch {}
  panicSavedTitle = document.title;
  document.title = "Untitled Notes";
  document.documentElement.classList.add("pv-panic-on");
  const el = document.createElement("div");
  el.id = "pv-panic";
  el.className = "pv-panic";
  el.setAttribute("role", "dialog");
  el.setAttribute("aria-modal", "true");
  el.innerHTML = `<div class="pv-panic-bar">
      <strong>Notes — Scratchpad</strong>
      <span>Saved locally</span>
      <button type="button" class="pv-panic-exit" id="pv-panic-exit" title="Return (Alt+Shift+X)">×</button>
    </div>
    <textarea class="pv-panic-area" aria-label="Scratchpad notes">Meeting notes — Q4 review

- Confirm timeline for upcoming release
- Share draft outline before Friday
- Follow up on documentation updates
- Schedule brief sync next week</textarea>`;
  document.body.appendChild(el);
  const close = () => {
    if (!el.isConnected) return;
    el.remove();
    document.documentElement.classList.remove("pv-panic-on");
    if (panicSavedTitle) document.title = panicSavedTitle;
    onExit?.();
  };
  $("#pv-panic-exit", el).onclick = close;
  el.dataset.closeReady = "1";
}
export function hidePanicMode(onExit) {
  const el = $("#pv-panic");
  if (!el) return;
  el.remove();
  document.documentElement.classList.remove("pv-panic-on");
  if (panicSavedTitle) document.title = panicSavedTitle;
  onExit?.();
}
export function togglePanicMode(opts) {
  if (isPanicActive()) hidePanicMode(opts?.onExit);
  else showPanicMode(opts);
}

// ---------- Privacy Score & Checkup ----------
export function computePrivacyScore({ prefs, incognito, locked, hasDuress }) {
  const checks = [
    { id: "lock", label: "App lock PIN enabled", pts: 20, ok: !!locked, fix: "lock" },
    { id: "duress", label: "Duress / decoy PIN configured", pts: 10, ok: !!hasDuress, fix: "duress" },
    { id: "blur", label: "Blur screen when away", pts: 15, ok: !!prefs.blurOnHide, fix: "blurOnHide" },
    { id: "title", label: "Discreet tab title", pts: 10, ok: !!prefs.discreetTitle, fix: "discreetTitle" },
    { id: "referrer", label: "Strict no-referrer policy", pts: 10, ok: !!prefs.strictReferrer, fix: "strictReferrer" },
    { id: "copy", label: "Auto-strip trackers from copied URLs", pts: 10, ok: !!prefs.stripCopyLinks, fix: "stripCopyLinks" },
    { id: "retention", label: "Auto-purge old browsing history", pts: 10, ok: Number(prefs.historyRetention || 0) > 0, fix: "historyRetention" },
    { id: "print", label: "Hide content when printing", pts: 5, ok: !!prefs.blockPrint, fix: "blockPrint" },
    { id: "vault", label: "Encrypted private vault created", pts: 5, ok: hasEncryptedVault(), fix: "vault" },
    { id: "incog", label: "Incognito reading active", pts: 5, ok: !!incognito, fix: "incognito" },
  ];
  const score = checks.reduce((s, c) => s + (c.ok ? c.pts : 0), 0);
  const grade = score >= 85 ? "Strong" : score >= 55 ? "Good" : score >= 30 ? "Moderate" : "Basic";
  return { score, grade, checks };
}

export function openPrivacyCheckupDialog(ctx) {
  const { score, grade, checks } = computePrivacyScore(ctx);
  const m = modal({
    title: `Privacy checkup · ${score}% (${grade})`,
    body: `<div class="form">
      <div class="pv-score-bar"><div style="width:${score}%"></div></div>
      <div class="pv-check-list">${checks.map((c) => `
        <div class="pv-check-row ${c.ok ? "ok" : ""}">
          <span>${c.ok ? "✓" : "○"} ${esc(c.label)} <small class="muted">(+${c.pts})</small></span>
          ${c.ok ? `<span class="muted" style="font-size:12px">On</span>` : `<button type="button" class="btn" data-fix="${c.fix}">Enable</button>`}
        </div>`).join("")}</div>
    </div>`,
    actions: `<button class="btn" type="button" data-close>Done</button>`,
  });
  m.root.addEventListener("click", (e) => {
    const b = e.target.closest("[data-fix]");
    if (!b) return;
    m.close();
    ctx.onFix?.(b.dataset.fix);
  });
}

// ---------- Local Privacy Report Export ----------
export async function exportPrivacyReport({ prefs, incognito, locked, hasDuress, audit }) {
  let storage = null;
  try {
    const est = await navigator.storage?.estimate?.();
    if (est) storage = { usageBytes: est.usage || 0, quotaBytes: est.quota || 0 };
  } catch {}
  let aiKeyCount = 0;
  try {
    const raw = JSON.parse(localStorage.getItem("kitsune.ai.keys.v1") || "{}");
    aiKeyCount = Object.values(raw).filter((v) => String(v || "").trim()).length;
  } catch {}
  const { score, grade } = computePrivacyScore({ prefs, incognito, locked, hasDuress });
  const report = {
    generatedAt: new Date().toISOString(),
    app: "Kitsune",
    note: "Metadata-only local privacy report. No PINs, URLs, vault contents, or API key values are included.",
    privacyScore: { score, grade },
    protections: {
      incognito: !!incognito,
      appLockEnabled: !!locked,
      duressPinConfigured: !!hasDuress,
      encryptedVaultExists: hasEncryptedVault(),
      blurOnHide: !!prefs.blurOnHide,
      discreetTitle: !!prefs.discreetTitle,
      discreetFavicon: !!prefs.discreetFavicon,
      strictReferrer: !!prefs.strictReferrer,
      stripCopyLinks: !!prefs.stripCopyLinks,
      autoHttps: !!prefs.autoHttps,
      blockPrint: !!prefs.blockPrint,
      blurCovers: !!prefs.blurCovers,
      hideStats: !!prefs.hideStats,
      clearOnLock: !!prefs.clearOnLock,
      historyRetentionDays: Number(prefs.historyRetention || 0),
      idleLockMinutes: Number(prefs.idleLock || 0),
    },
    localTraces: audit,
    localApiKeysStored: aiKeyCount,
    storage,
  };
  downloadBlob(JSON.stringify(report, null, 2), `kitsune-privacy-report-${new Date().toISOString().slice(0, 10)}.json`, "application/json");
  toast("Privacy report downloaded.");
}

// ---------- helper: local API keys count & wipe ----------
export function countStoredApiKeys() {
  try {
    const raw = JSON.parse(localStorage.getItem("kitsune.ai.keys.v1") || "{}");
    const keys = Object.values(raw).filter((v) => String(v || "").trim()).length;
    const customUrl = String(localStorage.getItem("kitsune.ai.customUrl.v1") || "").trim() ? 1 : 0;
    return { keys, customUrl };
  } catch { return { keys: 0, customUrl: 0 }; }
}
export function clearStoredApiKeys() {
  try {
    localStorage.removeItem("kitsune.ai.keys.v1");
    localStorage.removeItem("kitsune.ai.customUrl.v1");
  } catch {}
}
export async function clearBrowserCaches() {
  let deleted = 0;
  try {
    const names = (await caches.keys()).filter((n) => n === "kitsune-api" || n === "kitsune-share");
    await Promise.all(names.map((n) => caches.delete(n).then((ok) => { if (ok) deleted++; })));
  } catch {}
  return deleted;
}
export async function getApiCacheCount() {
  try {
    if (!(await caches.has("kitsune-api"))) return 0;
    const c = await caches.open("kitsune-api");
    return (await c.keys()).length;
  } catch { return 0; }
}
export async function purgeOldHistory(days) {
  const d = Number(days || 0);
  if (!d) return 0;
  const cutoff = Date.now() - d * 86_400_000;
  let removed = 0;
  const { kvSet } = await import("./store.js");
  const webH = (await kvGet("webHistory", [])) || [];
  if (Array.isArray(webH)) {
    const keep = webH.filter((x) => !x?.t || x.t >= cutoff);
    if (keep.length !== webH.length) { removed += webH.length - keep.length; await kvSet("webHistory", keep); }
  }
  const wikiH = (await kvGet("wikiHistory", [])) || [];
  if (Array.isArray(wikiH)) {
    const keep = wikiH.filter((x) => !x?.at || x.at >= cutoff);
    if (keep.length !== wikiH.length) { removed += wikiH.length - keep.length; await kvSet("wikiHistory", keep); }
  }
  return removed;
}

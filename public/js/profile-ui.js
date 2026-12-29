// Shared UI for Kitsune's expanded profile system:
// - "Who's reading?" switcher modal
// - Rich tabbed profile editor with live preview & avatar upload
// - PIN lock prompt (enter & leave)
// - Shared profile card renderer & async stats hydration

import { $, $$, esc, icon, modal, toast, confirmBox } from "./util.js";
import {
  PROFILE_COLORS,
  PROFILE_BANNERS,
  PROFILE_AVATARS,
  PROFILE_MOODS,
  PROFILE_GENRES,
  PROFILE_RATINGS,
  bannerCss,
  bannerStyle,
  formatProfileAvatar,
  formatRelativeTime,
  moodLabel,
  getProfiles,
  currentId,
  currentProfile,
  createProfile,
  updateProfile,
  duplicateProfile,
  moveProfile,
  deleteProfile,
  switchProfile,
  verifyPin,
  getProfileStats,
  exportProfileCard,
  importProfileCard,
} from "./profiles.js";

function fmtHours(secs) {
  const s = Number(secs || 0);
  if (s < 60) return "0m";
  const m = Math.round(s / 60);
  if (m < 60) return `${m}m`;
  const h = (m / 60).toFixed(m >= 600 ? 0 : 1);
  return `${h}h`;
}

// Prompt for a profile's PIN before entering or leaving it.
export async function promptPin(profile, mode = "leave") {
  if (!profile?.pin) return true;
  const heading = mode === "enter" ? `Unlock ${profile.name}` : "Parent PIN";
  const desc = mode === "enter"
    ? `Enter the PIN to switch to ${profile.name}'s profile.`
    : `Enter the PIN to leave ${profile.name}'s profile.`;
  return new Promise((resolve) => {
    let done = false;
    const finish = (ok) => { if (!done) { done = true; resolve(ok); } };
    const m = modal({
      title: heading,
      body: `<form class="form" id="pf-pin-form">
        <div class="pf-pin-head">${formatProfileAvatar(profile, { size: 48 })}<div><strong>${esc(profile.name)}</strong><p class="muted" style="margin:2px 0 0;font-size:13px">${esc(desc)}</p></div></div>
        <input class="field pf-pin-input" id="pf-pin-val" type="password" inputmode="numeric" maxlength="8" autocomplete="off" autofocus placeholder="••••">
        <p class="status" id="pf-pin-status" role="status"></p>
      </form>`,
      actions: `<button class="btn" type="button" data-close>Cancel</button><button class="btn btn-accent" form="pf-pin-form">Continue</button>`,
      onClose: () => finish(false),
    });
    $("#pf-pin-form", m.root).onsubmit = (e) => {
      e.preventDefault();
      const val = $("#pf-pin-val", m.root).value;
      if (verifyPin(profile, val)) {
        finish(true);
        m.close();
      } else {
        const st = $("#pf-pin-status", m.root);
        st.className = "status err";
        st.textContent = "That PIN isn't right.";
        $("#pf-pin-val", m.root).select();
      }
    };
  });
}

// Safe switch that respects both kids leave PIN and lockOnEnter PIN.
export async function requestSwitchProfile(targetId) {
  const profiles = getProfiles();
  const cur = currentProfile();
  const target = profiles.find((p) => p.id === targetId);
  if (!target || target.id === cur?.id) return;
  if (cur?.kids && cur?.pin) {
    const ok = await promptPin(cur, "leave");
    if (!ok) return;
  }
  if (target.lockOnEnter && target.pin) {
    const ok = await promptPin(target, "enter");
    if (!ok) return;
  }
  switchProfile(targetId);
}

// Resize an uploaded image file to a compact square data URL for localStorage.
function resizeAvatarFile(file) {
  return new Promise((resolve, reject) => {
    if (!file || !/^image\//.test(file.type)) return reject(new Error("Choose an image file."));
    if (file.size > 12 * 1024 * 1024) return reject(new Error("Image is too large (max 12 MB)."));
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      try {
        const size = 192;
        const canvas = document.createElement("canvas");
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext("2d");
        const side = Math.min(img.width, img.height);
        const sx = (img.width - side) / 2;
        const sy = (img.height - side) / 2;
        ctx.drawImage(img, sx, sy, side, side, 0, 0, size, size);
        let dataUrl = canvas.toDataURL("image/webp", 0.86);
        if (!dataUrl.startsWith("data:image/webp")) dataUrl = canvas.toDataURL("image/jpeg", 0.84);
        if (dataUrl.length > 210000) dataUrl = canvas.toDataURL("image/jpeg", 0.65);
        resolve(dataUrl);
      } catch (err) {
        reject(err);
      } finally {
        URL.revokeObjectURL(url);
      }
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Could not read that image."));
    };
    img.src = url;
  });
}

// Resize an uploaded banner image to a compact wide data URL for localStorage.
function resizeBannerFile(file) {
  return new Promise((resolve, reject) => {
    if (!file || !/^image\//.test(file.type)) return reject(new Error("Choose an image file."));
    if (file.size > 15 * 1024 * 1024) return reject(new Error("Image is too large (max 15 MB)."));
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      try {
        const w = 640, h = 180;
        const canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext("2d");
        const targetRatio = w / h;
        const srcRatio = img.width / img.height;
        let sx = 0, sy = 0, sw = img.width, sh = img.height;
        if (srcRatio > targetRatio) {
          sw = img.height * targetRatio;
          sx = (img.width - sw) / 2;
        } else {
          sh = img.width / targetRatio;
          sy = (img.height - sh) / 2;
        }
        ctx.drawImage(img, sx, sy, sw, sh, 0, 0, w, h);
        let dataUrl = canvas.toDataURL("image/webp", 0.82);
        if (!dataUrl.startsWith("data:image/webp")) dataUrl = canvas.toDataURL("image/jpeg", 0.80);
        if (dataUrl.length > 265000) dataUrl = canvas.toDataURL("image/jpeg", 0.62);
        resolve(dataUrl);
      } catch (err) {
        reject(err);
      } finally {
        URL.revokeObjectURL(url);
      }
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Could not read that banner image."));
    };
    img.src = url;
  });
}

function loadImg(src) {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

// Render and download a crisp 900x460 PNG reader profile card.
export async function downloadProfileCardImage(profileOrId = currentId()) {
  const p = typeof profileOrId === "string" ? getProfiles().find((x) => x.id === profileOrId) : profileOrId;
  if (!p) return;
  const st = await getProfileStats(p.id);
  const W = 900, H = 460;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");

  // Card background
  ctx.fillStyle = "#12131b";
  ctx.fillRect(0, 0, W, H);

  // Banner area
  const bannerH = 154;
  if (p.bannerImage) {
    const bImg = await loadImg(p.bannerImage);
    if (bImg) ctx.drawImage(bImg, 0, 0, W, bannerH);
  } else {
    const colors = (bannerCss(p).match(/#[0-9a-fA-F]{6}/g) || [p.color || "#c9661a", "#3e55c2"]);
    const grad = ctx.createLinearGradient(0, 0, W, bannerH);
    grad.addColorStop(0, colors[0]);
    grad.addColorStop(1, colors[1] || "#1d1f2a");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, bannerH);
  }
  const shade = ctx.createLinearGradient(0, 0, 0, bannerH);
  shade.addColorStop(0, "rgba(0,0,0,0.08)");
  shade.addColorStop(1, "rgba(18,19,27,0.62)");
  ctx.fillStyle = shade;
  ctx.fillRect(0, 0, W, bannerH);

  // Avatar circle
  const avX = 88, avY = bannerH, avR = 54;
  ctx.save();
  ctx.beginPath();
  ctx.arc(avX, avY, avR + 5, 0, Math.PI * 2);
  ctx.fillStyle = "#12131b";
  ctx.fill();
  ctx.beginPath();
  ctx.arc(avX, avY, avR, 0, Math.PI * 2);
  ctx.fillStyle = p.color || "#c9661a";
  ctx.fill();
  ctx.clip();
  if (p.avatar && p.avatar.startsWith("data:image/")) {
    const aImg = await loadImg(p.avatar);
    if (aImg) ctx.drawImage(aImg, avX - avR, avY - avR, avR * 2, avR * 2);
  } else {
    ctx.fillStyle = "#ffffff";
    ctx.font = p.avatar ? "54px sans-serif" : "700 48px system-ui, -apple-system, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(p.avatar || ([...(p.name || "?")][0]?.toUpperCase() || "?"), avX, avY + 2);
  }
  ctx.restore();

  // Name, handle, pronouns
  ctx.fillStyle = "#f4f5f8";
  ctx.font = "700 34px system-ui, -apple-system, sans-serif";
  ctx.textAlign = "left";
  ctx.textBaseline = "top";
  ctx.fillText(p.name || "Reader", 162, bannerH + 12);

  const subParts = [];
  if (p.handle) subParts.push(`@${p.handle}`);
  if (p.pronouns) subParts.push(p.pronouns);
  const mood = moodLabel(p.mood);
  if (mood) subParts.push(mood);
  if (subParts.length) {
    ctx.fillStyle = "#a3a9bc";
    ctx.font = "500 17px system-ui, -apple-system, sans-serif";
    ctx.fillText(subParts.join("  ·  ").slice(0, 72), 162, bannerH + 54);
  }

  // Bio & quote
  let y = bannerH + 92;
  if (p.bio) {
    ctx.fillStyle = "#dde1ee";
    ctx.font = "400 19px system-ui, -apple-system, sans-serif";
    ctx.fillText(p.bio.slice(0, 82), 40, y);
    if (p.bio.length > 82) {
      ctx.fillText(p.bio.slice(82, 160), 40, y + 26);
      y += 26;
    }
    y += 34;
  }
  if (p.quickNote) {
    ctx.fillStyle = "#9aa2b8";
    ctx.font = "italic 16px Georgia, serif";
    ctx.fillText(`“${p.quickNote.slice(0, 78)}”`, 40, y);
    y += 30;
  }

  // Genre chips
  if (p.genres?.length) {
    let gx = 40;
    ctx.font = "600 14px system-ui, -apple-system, sans-serif";
    for (const g of p.genres.slice(0, 5)) {
      const tw = ctx.measureText(g).width + 22;
      if (gx + tw > W - 40) break;
      ctx.fillStyle = "rgba(255,255,255,0.09)";
      ctx.beginPath();
      ctx.roundRect(gx, y, tw, 28, 14);
      ctx.fill();
      ctx.fillStyle = "#d5dae8";
      ctx.fillText(g, gx + 11, y + 7);
      gx += tw + 8;
    }
  }

  // Stats footer bar
  const barY = H - 86;
  ctx.fillStyle = "rgba(255,255,255,0.04)";
  ctx.fillRect(0, barY, W, 86);
  ctx.strokeStyle = "rgba(255,255,255,0.1)";
  ctx.beginPath();
  ctx.moveTo(0, barY);
  ctx.lineTo(W, barY);
  ctx.stroke();

  const kpis = [
    ["TITLES", String(st.items)],
    ["FINISHED", String(st.finished)],
    ["STREAK", `${st.streak}d`],
    ["PAGES", st.pages.toLocaleString()],
  ];
  kpis.forEach(([lbl, val], i) => {
    const kx = 40 + i * 165;
    ctx.fillStyle = "#8d95ab";
    ctx.font = "600 12px ui-monospace, SFMono-Regular, monospace";
    ctx.fillText(lbl, kx, barY + 20);
    ctx.fillStyle = "#ffffff";
    ctx.font = "700 26px system-ui, -apple-system, sans-serif";
    ctx.fillText(val, kx, barY + 38);
  });

  ctx.textAlign = "right";
  ctx.fillStyle = p.color || "#c9661a";
  ctx.font = "700 20px system-ui, -apple-system, sans-serif";
  ctx.fillText("KITSUNE", W - 36, barY + 30);
  ctx.fillStyle = "#8d95ab";
  ctx.font = "400 12px system-ui, -apple-system, sans-serif";
  ctx.fillText("Reader Profile Card", W - 36, barY + 56);

  const slug = (p.name || "profile").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "profile";
  const a = document.createElement("a");
  a.href = canvas.toDataURL("image/png");
  a.download = `kitsune-card-${slug}.png`;
  a.click();
  try { localStorage.setItem("kitsune.profileCardShared.v1", "1"); } catch {}
  toast(`Saved ${p.name}'s profile card image!`);
}

export function downloadProfileCard(id = currentId()) {
  const card = exportProfileCard(id);
  if (!card) return;
  const slug = (card.profile.name || "profile").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "profile";
  const blob = new Blob([JSON.stringify(card, null, 2)], { type: "application/json" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = `kitsune-profile-${slug}.json`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1500);
  toast(`Exported ${card.profile.name}'s profile card.`);
}

export function pickAndImportProfileCard(onDone) {
  const input = document.createElement("input");
  input.type = "file";
  input.accept = ".json,application/json";
  input.onchange = async () => {
    const file = input.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const id = importProfileCard(text);
      const p = getProfiles().find((x) => x.id === id);
      toast(`Imported ${p?.name || "profile"}!`, { action: "Switch", onAction: () => requestSwitchProfile(id) });
      onDone?.(id);
    } catch (err) {
      toast(err?.message || "Couldn't import that profile card.");
    }
  };
  input.click();
}

export function renderProfileCardHtml(p, { isCurrent = false, index = 0, total = 1, showReorder = false, compact = false } = {}) {
  const mood = moodLabel(p.mood);
  const rel = formatRelativeTime(p.lastActiveAt);
  const locked = !!(p.pin && p.lockOnEnter);
  const ratingBadge = p.kids ? "Kids" : p.maxRating === "teen" ? "Teen" : p.hideMature ? "Safe" : "";
  return `<article class="pf-card${isCurrent ? " is-current" : ""}${compact ? " is-compact" : ""}" data-pid="${esc(p.id)}">
    <div class="pf-card-banner" style="${esc(bannerStyle(p))}">
      <div class="pf-card-badges">
        ${isCurrent ? `<span class="pf-badge pf-badge-cur">Active</span>` : ""}
        ${ratingBadge ? `<span class="pf-badge pf-badge-kids">${esc(ratingBadge)}</span>` : ""}
        ${p.pin ? `<span class="pf-badge pf-badge-lock" title="${locked ? "PIN required to switch in" : "PIN protected"}">${locked ? "🔒 Locked" : "🔑 PIN"}</span>` : ""}
      </div>
    </div>
    <div class="pf-card-body">
      <div class="pf-card-top">
        ${formatProfileAvatar(p, { size: compact ? 44 : 52, className: "pf-card-av" })}
        <div class="pf-card-meta">
          <div class="pf-card-title">
            <strong>${esc(p.name)}</strong>
            ${p.pronouns ? `<span class="pf-pronouns">${esc(p.pronouns)}</span>` : ""}
          </div>
          <div class="pf-card-sub">
            ${p.handle ? `<span class="pf-handle">@${esc(p.handle)}</span>` : ""}
            ${rel ? `<span class="pf-seen">${p.handle ? "· " : ""}${esc(isCurrent ? "Active now" : `Seen ${rel}`)}</span>` : (isCurrent ? `<span class="pf-seen">Active now</span>` : "")}
          </div>
        </div>
      </div>
      ${mood ? `<div class="pf-mood-pill">${esc(mood)}</div>` : ""}
      ${p.bio ? `<p class="pf-card-bio">${esc(p.bio)}</p>` : ""}
      ${p.quickNote && !compact ? `<p class="pf-card-quote">“${esc(p.quickNote)}”</p>` : ""}
      ${p.genres?.length ? `<div class="pf-genres">${p.genres.slice(0, compact ? 3 : 5).map((g) => `<span class="pf-genre-chip">${esc(g)}</span>`).join("")}</div>` : ""}
      <div class="pf-stats" data-pf-stats="${esc(p.id)}">
        <span><b>–</b> titles</span>
        <span><b>–</b> reading</span>
        <span><b>–</b> done</span>
        <span><b>–</b> streak</span>
      </div>
      ${(p.goalPages || p.yearGoal) && !compact ? `<div class="pf-goals">
        ${p.goalPages ? `<span>Daily goal: <b>${p.goalPages}p</b></span>` : ""}
        ${p.yearGoal ? `<span>Yearly goal: <b>${p.yearGoal}</b></span>` : ""}
      </div>` : ""}
      <div class="pf-card-actions">
        ${isCurrent ? "" : `<button class="btn btn-sm btn-accent" type="button" data-psw>Switch</button>`}
        <button class="btn btn-sm" type="button" data-pedit>Edit</button>
        <button class="btn btn-sm btn-ghost" type="button" data-pclone title="Duplicate appearance &amp; goals">Clone</button>
        <button class="btn btn-sm btn-ghost" type="button" data-ppng title="Download shareable PNG card">PNG</button>
        <button class="btn btn-sm btn-ghost" type="button" data-pexport title="Export profile card JSON">Export</button>
        ${showReorder && total > 1 ? `<span class="pf-order-btns">
          <button class="btn btn-sm btn-ghost" type="button" data-pmove="-1" ${index === 0 ? "disabled" : ""} aria-label="Move ${esc(p.name)} up">↑</button>
          <button class="btn btn-sm btn-ghost" type="button" data-pmove="1" ${index === total - 1 ? "disabled" : ""} aria-label="Move ${esc(p.name)} down">↓</button>
        </span>` : ""}
        ${p.id !== "main" ? `<button class="btn btn-sm btn-ghost pf-del-btn" type="button" data-pdel>Delete</button>` : ""}
      </div>
    </div>
  </article>`;
}

export async function hydrateProfileStats(container) {
  if (!container) return;
  const nodes = $$("[data-pf-stats]", container);
  await Promise.all(nodes.map(async (el) => {
    const id = el.dataset.pfStats;
    const st = await getProfileStats(id);
    if (!el.isConnected) return;
    el.innerHTML = [
      `<span><b>${st.items}</b> ${st.items === 1 ? "title" : "titles"}</span>`,
      `<span><b>${st.reading}</b> reading</span>`,
      `<span><b>${st.finished}</b> done</span>`,
      `<span><b>${st.streak}d</b> streak</span>`,
      st.pages > 0 ? `<span><b>${st.pages.toLocaleString()}</b> pages</span>` : "",
      st.totalSecs >= 300 ? `<span><b>${fmtHours(st.totalSecs)}</b> read</span>` : "",
    ].filter(Boolean).join("");
  }));
}

export function openProfileEditor(profile = null, { onSave, startTab = "identity" } = {}) {
  const profs = getProfiles();
  const isNew = !profile;
  const curId = currentId();
  const base = profile ? { ...profile, genres: [...(profile.genres || [])] } : {
    id: "",
    name: "",
    handle: "",
    bio: "",
    pronouns: "",
    color: PROFILE_COLORS[profs.length % PROFILE_COLORS.length],
    avatar: "",
    banner: PROFILE_BANNERS[profs.length % PROFILE_BANNERS.length].id,
    bannerImage: "",
    mood: "",
    genres: [],
    goalPages: 0,
    yearGoal: 0,
    quickNote: "",
    kids: false,
    hideMature: false,
    maxRating: "all",
    pin: "",
    lockOnEnter: false,
  };

  const validTabs = new Set(["identity", "look", "reading", "safety"]);
  let state = { ...base, genres: [...(base.genres || [])] };
  let activeTab = validTabs.has(startTab) ? startTab : "identity";

  const previewHtml = () => {
    const mood = moodLabel(state.mood);
    return `<div class="pf-preview">
      <div class="pf-preview-banner" style="${esc(bannerStyle(state))}"></div>
      <div class="pf-preview-body">
        ${formatProfileAvatar({ ...state, name: state.name || "Reader" }, { size: 54, className: "pf-preview-av" })}
        <div class="pf-preview-info">
          <div class="pf-preview-name"><strong>${esc(state.name || "Your name")}</strong>${state.pronouns ? ` <span class="pf-pronouns">${esc(state.pronouns)}</span>` : ""}</div>
          <div class="pf-card-sub">${state.handle ? `<span class="pf-handle">@${esc(state.handle)}</span>` : `<span class="muted">No handle yet</span>`}${mood ? ` · <span>${esc(mood)}</span>` : ""}</div>
          ${state.bio ? `<p class="pf-preview-bio">${esc(state.bio)}</p>` : ""}
        </div>
      </div>
    </div>`;
  };

  const m = modal({
    title: isNew ? "Create a profile" : `Edit ${profile.name}`,
    body: `<form class="form pf-editor" id="pf-edit-form">
      <div id="pf-preview-slot">${previewHtml()}</div>
      <div class="chips pf-edit-tabs" role="tablist" aria-label="Profile sections">
        <button class="chip" type="button" role="tab" data-ptab="identity" aria-selected="true">Identity</button>
        <button class="chip" type="button" role="tab" data-ptab="look" aria-selected="false">Look &amp; Avatar</button>
        <button class="chip" type="button" role="tab" data-ptab="reading" aria-selected="false">Reading</button>
        <button class="chip" type="button" role="tab" data-ptab="safety" aria-selected="false">Safety &amp; PIN</button>
      </div>

      <div class="pf-tab-panel" data-ppanel="identity">
        <div class="pf-grid-2">
          <div><label class="lbl" for="pf-name">Display name</label><input class="field" id="pf-name" value="${esc(state.name)}" maxlength="24" required autofocus placeholder="Sam"></div>
          <div><label class="lbl" for="pf-handle">Handle (optional)</label><input class="field" id="pf-handle" value="${esc(state.handle)}" maxlength="24" placeholder="kitsune_reader"></div>
        </div>
        <div class="pf-grid-2">
          <div><label class="lbl" for="pf-pronouns">Pronouns (optional)</label><input class="field" id="pf-pronouns" value="${esc(state.pronouns)}" maxlength="24" placeholder="they/them"></div>
          <div><label class="lbl" for="pf-mood-custom">Reading mood / status</label><input class="field" id="pf-mood-custom" value="${esc(PROFILE_MOODS.some((x) => x.id === state.mood) ? "" : state.mood)}" maxlength="40" placeholder="Custom status…"></div>
        </div>
        <div>
          <span class="lbl">Quick mood presets</span>
          <div class="chips" id="pf-mood-chips">
            <button class="chip" type="button" data-mood="" aria-pressed="${!state.mood}">None</button>
            ${PROFILE_MOODS.map((md) => `<button class="chip" type="button" data-mood="${md.id}" aria-pressed="${state.mood === md.id}">${md.emoji} ${esc(md.label)}</button>`).join("")}
          </div>
        </div>
        <div><label class="lbl" for="pf-bio">Bio (optional)</label><textarea class="field" id="pf-bio" rows="2" maxlength="160" placeholder="What do you love reading?">${esc(state.bio)}</textarea></div>
        <div><label class="lbl" for="pf-quote">Pinned shelf quote / motto (optional)</label><input class="field" id="pf-quote" value="${esc(state.quickNote)}" maxlength="120" placeholder="One more chapter before sleep…"></div>
      </div>

      <div class="pf-tab-panel" data-ppanel="look" hidden>
        <div>
          <span class="lbl">Accent color</span>
          <div class="swatches pf-swatches" id="pf-col">
            ${PROFILE_COLORS.map((c) => `<button class="swatch" type="button" data-c="${c}" aria-pressed="${c === state.color}" style="background:${c}" aria-label="Color ${c}"></button>`).join("")}
          </div>
        </div>
        <div>
          <div class="pf-av-head">
            <span class="lbl" style="margin:0">Profile banner</span>
            <div style="display:flex;gap:6px;flex-wrap:wrap">
              <label class="btn btn-sm" style="position:relative">${icon("upload")}Upload banner<input type="file" id="pf-bn-file" accept="image/*" style="position:absolute;inset:0;opacity:0;cursor:pointer"></label>
              <button class="btn btn-sm btn-ghost" type="button" id="pf-bn-clear">Use gradient</button>
            </div>
          </div>
          <div class="pf-banner-grid" id="pf-banners">
            ${PROFILE_BANNERS.map((b) => `<button class="pf-banner-opt" type="button" data-b="${b.id}" aria-pressed="${!state.bannerImage && b.id === state.banner}" style="background:${b.css}"><span>${esc(b.label)}</span></button>`).join("")}
          </div>
        </div>
        <div>
          <div class="pf-av-head">
            <span class="lbl" style="margin:0">Avatar</span>
            <div style="display:flex;gap:6px;flex-wrap:wrap">
              <label class="btn btn-sm" style="position:relative">${icon("upload")}Upload photo<input type="file" id="pf-av-file" accept="image/*" style="position:absolute;inset:0;opacity:0;cursor:pointer"></label>
              <button class="btn btn-sm btn-ghost" type="button" id="pf-av-clear">Use initial</button>
            </div>
          </div>
          <div class="pf-emoji-grid" id="pf-avatars">
            ${PROFILE_AVATARS.map((em) => `<button class="pf-emoji-opt" type="button" data-av="${esc(em)}" aria-pressed="${state.avatar === em}" aria-label="Avatar ${esc(em)}">${em}</button>`).join("")}
          </div>
        </div>
      </div>

      <div class="pf-tab-panel" data-ppanel="reading" hidden>
        <div>
          <span class="lbl">Favorite genres (pick up to 5)</span>
          <div class="chips" id="pf-genres">
            ${PROFILE_GENRES.map((g) => `<button class="chip" type="button" data-genre="${esc(g)}" aria-pressed="${state.genres.includes(g)}">${esc(g)}</button>`).join("")}
          </div>
        </div>
        <div class="pf-grid-2">
          <div><label class="lbl" for="pf-goal-pages">Daily page goal (optional)</label><input class="field" id="pf-goal-pages" type="number" min="0" max="300" step="5" value="${state.goalPages || ""}" placeholder="e.g. 30"></div>
          <div><label class="lbl" for="pf-goal-year">Yearly challenge goal (optional)</label><input class="field" id="pf-goal-year" type="number" min="0" max="500" step="1" value="${state.yearGoal || ""}" placeholder="e.g. 24"></div>
        </div>
        <p class="hint">These appear on your profile card and switcher so everyone sharing this device can track their own pace.</p>
      </div>

      <div class="pf-tab-panel" data-ppanel="safety" hidden>
        ${state.id === "main" ? `<p class="hint">The primary profile always keeps full library access, and can optionally use a PIN lock when switching into it.</p>` : `
          <label class="check"><input type="checkbox" id="pf-kids" ${state.kids ? "checked" : ""}> Kids profile: public-domain books and classic manga, own shelf, hides Discover / Trending Manga / AI / Feeds</label>
        `}
        <div>
          <label class="lbl" for="pf-rating">Content rating ceiling</label>
          <select class="field" id="pf-rating" ${state.kids ? "disabled" : ""}>
            ${PROFILE_RATINGS.map((r) => `<option value="${r.id}" ${state.maxRating === r.id ? "selected" : ""}>${esc(r.label)}</option>`).join("")}
          </select>
        </div>
        <label class="check"><input type="checkbox" id="pf-hide-mature" ${state.hideMature || state.kids ? "checked" : ""} ${state.kids ? "disabled" : ""}> Hide mature-tagged titles in this profile</label>
        <div class="pf-pin-box">
          <label class="lbl" for="pf-pin">Profile PIN (4–8 digits, optional)</label>
          <input class="field" id="pf-pin" type="password" inputmode="numeric" maxlength="8" value="${esc(state.pin || "")}" placeholder="Leave empty for no PIN" autocomplete="off" style="max-width:220px">
          <label class="check" style="margin-top:8px"><input type="checkbox" id="pf-lock-enter" ${state.lockOnEnter ? "checked" : ""}> Require PIN when switching into this profile</label>
          <p class="hint">For kids profiles with a PIN, switching away also asks for the PIN. Stored locally on this device (gentle lock, not cryptographic security).</p>
        </div>
      </div>
    </form>`,
    actions: `<button class="btn" type="button" data-close>Cancel</button><button class="btn btn-accent" form="pf-edit-form">${isNew ? "Create profile" : "Save changes"}</button>`,
  });

  const refreshPreview = () => {
    const slot = $("#pf-preview-slot", m.root);
    if (slot) slot.innerHTML = previewHtml();
  };

  // Tab switching
  const applyTab = (tab) => {
    activeTab = tab;
    $$("[data-ptab]", m.root).forEach((b) => b.setAttribute("aria-selected", String(b.dataset.ptab === activeTab)));
    $$("[data-ppanel]", m.root).forEach((p) => { p.hidden = p.dataset.ppanel !== activeTab; });
  };
  $$("[data-ptab]", m.root).forEach((btn) => {
    btn.onclick = () => applyTab(btn.dataset.ptab);
  });
  if (activeTab !== "identity") applyTab(activeTab);

  // Identity bindings
  $("#pf-name", m.root).oninput = (e) => { state.name = e.target.value; refreshPreview(); };
  $("#pf-handle", m.root).oninput = (e) => { state.handle = e.target.value.replace(/^@+/, "").replace(/[^a-zA-Z0-9._-]/g, ""); refreshPreview(); };
  $("#pf-pronouns", m.root).oninput = (e) => { state.pronouns = e.target.value; refreshPreview(); };
  $("#pf-bio", m.root).oninput = (e) => { state.bio = e.target.value; refreshPreview(); };
  $("#pf-quote", m.root).oninput = (e) => { state.quickNote = e.target.value; };
  $("#pf-mood-custom", m.root).oninput = (e) => {
    state.mood = e.target.value.trim();
    $$("#pf-mood-chips .chip", m.root).forEach((c) => c.setAttribute("aria-pressed", "false"));
    refreshPreview();
  };
  $("#pf-mood-chips", m.root).onclick = (e) => {
    const b = e.target.closest("[data-mood]");
    if (!b) return;
    state.mood = b.dataset.mood;
    $("#pf-mood-custom", m.root).value = "";
    $$("#pf-mood-chips .chip", m.root).forEach((c) => c.setAttribute("aria-pressed", String(c === b)));
    refreshPreview();
  };

  // Look bindings
  $("#pf-col", m.root).onclick = (e) => {
    const b = e.target.closest("[data-c]");
    if (!b) return;
    state.color = b.dataset.c;
    $$("#pf-col .swatch", m.root).forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    refreshPreview();
  };
  $("#pf-banners", m.root).onclick = (e) => {
    const b = e.target.closest("[data-b]");
    if (!b) return;
    state.banner = b.dataset.b;
    state.bannerImage = "";
    $$("#pf-banners .pf-banner-opt", m.root).forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    refreshPreview();
  };
  $("#pf-bn-clear", m.root).onclick = () => {
    state.bannerImage = "";
    $$("#pf-banners .pf-banner-opt", m.root).forEach((x) => x.setAttribute("aria-pressed", String(x.dataset.b === state.banner)));
    refreshPreview();
  };
  $("#pf-bn-file", m.root).onchange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      state.bannerImage = await resizeBannerFile(file);
      $$("#pf-banners .pf-banner-opt", m.root).forEach((x) => x.setAttribute("aria-pressed", "false"));
      refreshPreview();
      toast("Banner image updated.");
    } catch (err) {
      toast(err?.message || "Couldn't use that banner image.");
    } finally {
      e.target.value = "";
    }
  };
  $("#pf-avatars", m.root).onclick = (e) => {
    const b = e.target.closest("[data-av]");
    if (!b) return;
    state.avatar = b.dataset.av;
    $$("#pf-avatars .pf-emoji-opt", m.root).forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    refreshPreview();
  };
  $("#pf-av-clear", m.root).onclick = () => {
    state.avatar = "";
    $$("#pf-avatars .pf-emoji-opt", m.root).forEach((x) => x.setAttribute("aria-pressed", "false"));
    refreshPreview();
  };
  $("#pf-av-file", m.root).onchange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      state.avatar = await resizeAvatarFile(file);
      $$("#pf-avatars .pf-emoji-opt", m.root).forEach((x) => x.setAttribute("aria-pressed", "false"));
      refreshPreview();
      toast("Avatar updated.");
    } catch (err) {
      toast(err?.message || "Couldn't use that image.");
    } finally {
      e.target.value = "";
    }
  };

  // Reading bindings
  $("#pf-genres", m.root).onclick = (e) => {
    const b = e.target.closest("[data-genre]");
    if (!b) return;
    const g = b.dataset.genre;
    if (state.genres.includes(g)) {
      state.genres = state.genres.filter((x) => x !== g);
    } else if (state.genres.length < 5) {
      state.genres = [...state.genres, g];
    } else {
      toast("Pick up to 5 favorite genres.");
      return;
    }
    b.setAttribute("aria-pressed", String(state.genres.includes(g)));
  };

  // Safety bindings
  const kidsEl = $("#pf-kids", m.root);
  const ratingEl = $("#pf-rating", m.root);
  const matureEl = $("#pf-hide-mature", m.root);
  if (kidsEl) {
    kidsEl.onchange = () => {
      state.kids = kidsEl.checked;
      if (state.kids) {
        ratingEl.value = "kids";
        ratingEl.disabled = true;
        matureEl.checked = true;
        matureEl.disabled = true;
      } else {
        ratingEl.disabled = false;
        matureEl.disabled = false;
        if (ratingEl.value === "kids") ratingEl.value = "teen";
      }
    };
  }
  ratingEl.onchange = () => {
    state.maxRating = ratingEl.value;
    if (state.maxRating !== "all") matureEl.checked = true;
  };

  // Submit
  $("#pf-edit-form", m.root).onsubmit = (e) => {
    e.preventDefault();
    const name = $("#pf-name", m.root).value.trim();
    if (!name) { toast("Enter a display name."); return; }
    const pinRaw = ($("#pf-pin", m.root).value || "").replace(/\D/g, "").slice(0, 8);
    if (pinRaw && pinRaw.length < 4) {
      toast("Use 4–8 digits for the PIN, or leave it empty.");
      return;
    }
    const lockOnEnter = !!pinRaw && $("#pf-lock-enter", m.root).checked;
    const kids = state.id === "main" ? false : !!$("#pf-kids", m.root)?.checked;
    const maxRating = kids ? "kids" : ($("#pf-rating", m.root).value || "all");
    const hideMature = kids || maxRating !== "all" || !!$("#pf-hide-mature", m.root).checked;
    const payload = {
      name,
      handle: $("#pf-handle", m.root).value.trim(),
      pronouns: $("#pf-pronouns", m.root).value.trim(),
      bio: $("#pf-bio", m.root).value.trim(),
      quickNote: $("#pf-quote", m.root).value.trim(),
      mood: ($("#pf-mood-custom", m.root).value.trim() || state.mood || ""),
      color: state.color,
      banner: state.banner,
      bannerImage: state.bannerImage,
      avatar: state.avatar,
      genres: state.genres,
      goalPages: Number($("#pf-goal-pages", m.root).value) || 0,
      yearGoal: Number($("#pf-goal-year", m.root).value) || 0,
      kids,
      maxRating,
      hideMature,
      pin: pinRaw,
      lockOnEnter,
    };
    let savedId = state.id;
    if (isNew) {
      savedId = createProfile(payload);
      toast(`Created ${name}'s profile.`, { action: "Switch", onAction: () => requestSwitchProfile(savedId) });
    } else {
      updateProfile(state.id, payload);
      toast(`Saved ${name}'s profile.`);
    }
    m.close();
    onSave?.(savedId, isNew);
    if (!isNew && savedId === curId) {
      window.dispatchEvent(new CustomEvent("kitsune:profile-updated", { detail: { id: savedId } }));
    }
  };
  return m;
}

export function wireProfileActions(container, { onChange } = {}) {
  if (!container) return;
  container.addEventListener("click", async (e) => {
    const card = e.target.closest("[data-pid]");
    if (!card) return;
    const id = card.dataset.pid;
    const p = getProfiles().find((x) => x.id === id);
    if (!p) return;
    if (e.target.closest("[data-psw]")) {
      await requestSwitchProfile(p.id);
    } else if (e.target.closest("[data-pedit]")) {
      openProfileEditor(p, { onSave: () => onChange?.() });
    } else if (e.target.closest("[data-pclone]")) {
      const clonedId = duplicateProfile(p.id);
      if (clonedId) {
        toast(`Cloned ${p.name}'s profile settings.`, { action: "Switch", onAction: () => requestSwitchProfile(clonedId) });
        onChange?.();
      }
    } else if (e.target.closest("[data-ppng]")) {
      downloadProfileCardImage(p);
    } else if (e.target.closest("[data-pexport]")) {
      downloadProfileCard(p.id);
    } else if (e.target.closest("[data-pmove]")) {
      const delta = Number(e.target.closest("[data-pmove]").dataset.pmove) || 0;
      moveProfile(p.id, delta);
      onChange?.();
    } else if (e.target.closest("[data-pdel]")) {
      if (!await confirmBox(`Delete ${p.name}'s profile?`, "Their library, files, progress, notes and settings are removed from this device. This can't be undone.", "Delete profile")) return;
      try {
        await deleteProfile(p.id, () => toast("Close other Kitsune tabs using this profile to finish deleting it."));
        toast("Profile deleted.");
        onChange?.();
      } catch (err) {
        toast(err?.message || "Couldn't delete this profile.");
      }
    }
  });
}

// Rich Netflix/Steam-style "Who's reading?" modal switcher.
export function openProfileSwitcher({ onChange } = {}) {
  let query = "";
  const m = modal({
    title: "Who's reading?",
    body: `<div class="pf-hub">
      <div class="pf-hub-bar" id="pf-hub-bar">
        <input class="field" type="search" id="pf-hub-q" placeholder="Filter profiles…" aria-label="Filter profiles" style="flex:1 1 180px">
        <button class="btn btn-sm" type="button" id="pf-hub-import">${icon("download")}Import card</button>
        <button class="btn btn-sm btn-accent" type="button" id="pf-hub-add">${icon("plus")}Add profile</button>
      </div>
      <div class="pf-grid" id="pf-hub-grid"></div>
    </div>`,
    actions: `<button class="btn" type="button" data-close>Close</button>`,
  });

  const draw = () => {
    const profs = getProfiles();
    const curId = currentId();
    const q = query.trim().toLowerCase();
    const list = q
      ? profs.filter((p) => `${p.name} ${p.handle} ${p.bio} ${p.mood} ${(p.genres || []).join(" ")}`.toLowerCase().includes(q))
      : profs;
    const qInput = $("#pf-hub-q", m.root);
    if (qInput) qInput.hidden = profs.length < 4 && !query;
    const grid = $("#pf-hub-grid", m.root);
    grid.innerHTML = list.map((p, i) => renderProfileCardHtml(p, {
      isCurrent: p.id === curId,
      index: i,
      total: list.length,
      compact: true,
    })).join("") + `<button class="pf-add-card" type="button" id="pf-hub-add-card">
      <span class="pf-add-plus">+</span>
      <strong>Add profile</strong>
      <small>Fresh library &amp; settings</small>
    </button>`;
    $("#pf-hub-add-card", grid)?.addEventListener("click", () => {
      openProfileEditor(null, { onSave: () => { draw(); onChange?.(); } });
    });
    hydrateProfileStats(grid);
  };

  $("#pf-hub-q", m.root).oninput = (e) => { query = e.target.value; draw(); };
  $("#pf-hub-add", m.root).onclick = () => openProfileEditor(null, { onSave: () => { draw(); onChange?.(); } });
  $("#pf-hub-import", m.root).onclick = () => pickAndImportProfileCard(() => { draw(); onChange?.(); });
  wireProfileActions($("#pf-hub-grid", m.root), { onChange: () => { draw(); onChange?.(); } });
  draw();
  return m;
}

const ASK_LAUNCH_KEY = "kitsune.askProfileOnLaunch";
const ASK_LAUNCH_SESSION = "kitsune.profilePickedSession";

export function isAskOnLaunch() {
  try { return localStorage.getItem(ASK_LAUNCH_KEY) === "1"; } catch { return false; }
}

export function setAskOnLaunch(on) {
  try { localStorage.setItem(ASK_LAUNCH_KEY, on ? "1" : "0"); } catch {}
}

export function maybeAskProfileOnLaunch() {
  try {
    if (!isAskOnLaunch()) return false;
    if (getProfiles().length < 2) return false;
    if (sessionStorage.getItem(ASK_LAUNCH_SESSION) === "1") return false;
    sessionStorage.setItem(ASK_LAUNCH_SESSION, "1");
    openProfileSwitcher();
    return true;
  } catch {
    return false;
  }
}

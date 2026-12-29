// Visual novels: every Kitsune story, playable with scenes, character portraits, saves, a backlog,
// auto-play, skip, voice and chapter select. The script comes from vnparse.js and the art from vnart.js.
import { $, esc, icon, toast, modal, topModal } from "../util.js";
import { kvGet, kvSet, settings, saveSettings } from "../store.js";
import { setCrumbs } from "../main.js";
import { isKids } from "../profiles.js";
import { ORIGINALS, SERIES, itemOut } from "../originals.js";
import { parseStory, parseComic } from "../vn-engine.js";
import { buildChoices, allEndings, endingFor } from "../vn-engine.js";
import { applyBranches, flagsOf, availableOptions, rememberChoice, mergeChoiceJournals } from "../vn-engine.js";

let specs = null;
const branchSpecs = async () => { if (!specs) { try { const r = await fetch("/originals/vn-branches.json?v=6"); specs = r.ok ? await r.json() : {}; } catch { return {}; } } return specs; };
import { sceneBackdrop, portraitSvg as basicPortrait, nameColor } from "../vn-engine.js";
import { characterSvg, outfitFor, poseFor, OUTFITS, MOODS } from "../vn-engine.js";

let castDB = null;
export const loadCast = async () => { if (!castDB) { try { const r = await fetch("/originals/vn-cast.json?v=11"); castDB = r.ok ? await r.json() : {}; } catch { return {}; } } return castDB; };
export const castKey = (n) => String(n).replace(/^(?:Mrs?\.|Ms\.|Dr\.|Professor|Master|Captain|Old|Lady|Lord|Queen|King|Princess|Prince)\s/, "").trim();
const brandSlug = (id, label) => ({ "the-rain-appeal": "rain-appeal", "the-vow-auditor": "vow-auditor", "the-night-bridge": "night-bridge", blackwood: "blackwood-university" }[id] || String(label || id || "").normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[’']/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""));
const brandUrl = (id, label) => `/originals/series-logos/${brandSlug(id, label)}.png`;
const brandFallbackCache = new Map();
const brandFallback = (label) => {
  const key = String(label || "Kitsune Originals").trim().slice(0, 54);
  if (brandFallbackCache.has(key)) return brandFallbackCache.get(key);
  const title = key;
  const xml = title.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;" }[c]));
  const hue = [...title].reduce((n, c) => (n * 31 + c.charCodeAt(0)) >>> 0, 7) % 360;
  const initials = title.split(/\s+/).filter((word) => !/^(the|a|an)$/i.test(word)).slice(0, 2).map((word) => word[0]).join("").toUpperCase() || "K";
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><defs><linearGradient id="g" x2="1" y2="1"><stop stop-color="hsl(${hue} 52% 28%)"/><stop offset="1" stop-color="hsl(${(hue + 48) % 360} 62% 12%)"/></linearGradient></defs><rect width="512" height="512" rx="42" fill="url(#g)"/><circle cx="256" cy="184" r="126" fill="none" stroke="#f3d79a" stroke-opacity=".78" stroke-width="3"/><path d="M256 70 280 160 370 184 280 208 256 298 232 208 142 184 232 160Z" fill="#f3d79a" fill-opacity=".2" stroke="#f3d79a" stroke-width="3"/><text x="256" y="212" text-anchor="middle" fill="#fff7e8" font-family="Georgia,serif" font-size="86">${initials}</text><path d="M52 330h408" stroke="#f3d79a" stroke-opacity=".7"/><text x="256" y="374" text-anchor="middle" fill="#fff7e8" font-family="Georgia,serif" font-size="23" letter-spacing="1">${xml}</text><text x="256" y="420" text-anchor="middle" fill="#f3d79a" font-family="sans-serif" font-size="13" letter-spacing="5">KITSUNE ORIGINALS</text></svg>`;
  const url = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  brandFallbackCache.set(key, url);
  return url;
};
const brandFallbackHandler = (label) => `this.onerror=null;this.src='${esc(brandFallback(label))}'`;

export function vnCatalog() {
  const kids = isKids();
  return [
    ...ORIGINALS.filter((o) => o.type === "manga" && itemOut(o) && (!o.mature || !kids)).map((o) => ({ id: o.id, title: o.title, urls: o.urls, cover: o.cover, blurb: o.blurb, group: o.series || "Kitsune Originals", seriesName: o.series, seriesLogo: o.series ? brandUrl(null, o.series) : "", kind: "comic", label: o.series ? `Comic · ${o.series}` : "Comic", mature: false })),
    ...ORIGINALS.filter((o) => o.type === "book").map((o) => ({ id: o.id, title: o.title, file: o.file, cover: o.cover, blurb: o.blurb, group: "Kitsune Originals", kind: "text", mature: false })),
    ...SERIES.filter((s) => !(kids && s.mature)).flatMap((s) => (s.items || []).filter((e) => e.file).map((e) => ({ id: e.id, title: e.title, label: e.label, file: e.file, cover: e.cover, blurb: e.blurb, group: s.title, sid: s.id, seriesName: s.title, seriesLogo: brandUrl(s.id, s.title), kind: e.kind, mature: !!s.mature }))),
  ];
}
// Crowds, machines and things that talk get a name on the text box but no face.
const OFFSTAGE = /^(?:Ensemble|Chorus|Crowd|Students|Everyone|All|Group|Narrator|Announcer|Intercom|Pa|P\.A\.|Radio|Tv|Television|Phone|Computer|Machine|System|Speaker|Speakers|Voice|Voices|Plant|Typewriter|Printer|Sign|Door|Elevator|Alarm|Song|Choir|Audience|Band)\b|\b(?:Voice|Voices|Crowd|Chorus|Intercom|Radio|Speaker|Tv|Announcement|Machine|Phone)$/;
const saves = async () => (await kvGet("vnSaves", {})) || {};
let saveQueue = Promise.resolve();
function writeSave(id, patch) {
  if (settings.incognito) return Promise.resolve();
  const update = saveQueue.then(async () => {
    const all = await saves(), current = all[id] || {};
    const journal = mergeChoiceJournals(current.journal, patch.journal);
    const endings = { ...current.endings, ...patch.endings };
    const max = Math.max(current.max || 0, patch.max || 0);
    const done = !!(current.done || patch.done);
    kvSet("vnSaves", { ...all, [id]: { slots: [], ...current, ...patch, journal, endings, max, done, at: Date.now() } });
  });
  saveQueue = update.catch(console.error);
  return update;
}
const prefs = () => { const p = (settings.vn ||= { speed: 45, size: 20, box: 82, auto: 50, voice: false }); if (p.choices === undefined) p.choices = true; return p; };
const motionOff = () => document.documentElement.dataset.motion === "reduce" || matchMedia("(prefers-reduced-motion: reduce)").matches;

const CSS = `<style id="vn-css">
.vnl { --vn-serif: Georgia, "Times New Roman", serif; }
.vnl-hero { position:relative; isolation:isolate; overflow:hidden; min-height:clamp(220px,34vw,360px);
  display:flex; align-items:end; padding:clamp(24px,5vw,64px); border-radius:22px; color:#fff6e7; background:#151727; }
.vnl-hero-art, .vnl-hero-art svg, .vnl-hero::after { position:absolute; inset:0; width:100%; height:100%; }
.vnl-hero-art { z-index:-2; }
.vn-painting { position:absolute; inset:0; background-position:center; background-size:cover; pointer-events:none; }
.vnl-hero::after { content:""; z-index:-1; background:linear-gradient(90deg,#111221f5,#111221a8 42%,transparent),linear-gradient(0deg,#111221bd,transparent 70%); }
.vnl-hero h1 { margin:7px 0 10px; font:400 clamp(42px,7vw,90px)/.96 var(--vn-serif); letter-spacing:-.055em; }
.vnl-hero p { margin:0; color:#f2dabc; }
.vnl-section { margin-top:clamp(22px,4vw,40px); }
.vnl-section h2 { margin:0 0 12px; font:400 clamp(24px,3vw,36px)/1.12 var(--vn-serif); }
.vnl-stats { display:flex; flex-wrap:wrap; gap:8px; margin-top:14px; }
.vnl-goal { display:flex; align-items:center; flex-wrap:wrap; gap:10px; margin-top:10px; padding:10px 12px; border:1px solid var(--line); border-radius:11px; background:var(--surface); color:var(--muted); font-size:12px; }
.vnl-goal label { display:flex; align-items:center; gap:7px; color:var(--ink); }
.vnl-goal .field { width:auto; min-height:34px; padding:4px 8px; }
.vnl-goal progress { flex:1 1 120px; height:8px; accent-color:var(--accent); }
.vnl-stat { display:grid; gap:2px; min-width:112px; padding:9px 12px; border:1px solid var(--line); border-radius:11px; background:var(--surface); }
.vnl-stat strong { font:600 19px/1.1 var(--vn-serif); }
.vnl-stat span { color:var(--muted); font-size:11px; }
.vnl-grid { display:grid; grid-template-columns:repeat(auto-fill,minmax(min(145px,100%),1fr)); gap:clamp(10px,2vw,20px); margin-top:14px; }
.vnl-card-wrap { position:relative; min-width:0; }
.vnl-fav { position:absolute; z-index:2; top:8px; left:8px; display:grid; place-items:center; width:36px; height:36px; padding:0; border:1px solid #ffffffb8; border-radius:50%; color:#fff; background:#171725d9; font-size:21px; cursor:pointer; }
.vnl-fav[aria-pressed="true"] { color:#ff789a; }
.vnl-c { display:flex; flex-direction:column; min-width:0; overflow:hidden; color:var(--ink); text-decoration:none;
  background:var(--surface); border:1px solid var(--line); border-radius:13px; transition:border-color .18s,box-shadow .18s; }
.vnl-c:hover, .vnl-c:focus-visible { color:var(--ink); text-decoration:none; border-color:var(--accent); box-shadow:0 5px 16px #08081d22; }
.vnl-cover { position:relative; aspect-ratio:2/3; background:var(--surface-2); }
.vnl-cover img { display:block; width:100%; height:100%; object-fit:cover; }
.vnl-cover .vnl-cover-brand { position:absolute; inset:8px 8px auto auto; width:40px; height:40px; border:1px solid #ffffffb8; border-radius:10px; object-fit:cover; background:#171725d9; box-shadow:0 3px 12px #0008; }
.vnl-branch { position:absolute; bottom:8px; left:8px; padding:3px 7px; border-radius:5px; color:#ffdb9b; background:#171725; font:600 11px/1.3 system-ui; }
.vnl-info { flex:1; display:grid; align-content:start; gap:5px; padding:10px 11px; font-size:13px; line-height:1.3; }
.vnl-series-mark { display:block; width:min(100%,190px); height:42px; object-fit:contain; object-position:left center; margin:2px 0; }
.vnl-b { display:block; height:4px; background:var(--line); overflow:hidden; }
.vnl-b i { display:block; height:100%; background:var(--accent); }
.vnl-resume { display:grid; grid-template-columns:repeat(auto-fit,minmax(min(230px,100%),1fr)); gap:10px; }
.vnl-resume .vnl-c { display:grid; grid-template-columns:58px minmax(0,1fr); }
.vnl-resume .vnl-cover { aspect-ratio:auto; }
.vnl-resume .vnl-cover img { position:absolute; }
.vnl-resume .vnl-b { grid-column:1/-1; }
.vnl-filters { display:grid; grid-template-columns:repeat(auto-fit,minmax(min(280px,100%),1fr)); align-items:end; gap:12px; }
.vnl-filter-field { display:grid; gap:5px; color:var(--muted); font:600 12px/1.35 system-ui; }
.vnl-filter-field .field { width:100%; }
.vnl-results { margin:12px 0 0; color:var(--muted); font-size:12px; }
.vnl-series-panel { display:grid; grid-template-columns:minmax(120px,190px) minmax(0,1fr); align-items:center; gap:clamp(14px,3vw,28px); margin-top:16px; padding:clamp(14px,3vw,24px); border:1px solid var(--line); border-radius:16px; background:linear-gradient(125deg,var(--surface-2),var(--surface)); }
.vnl-series-panel[hidden] { display:none; }
.vnl-series-panel img { display:block; width:100%; max-height:150px; object-fit:contain; border-radius:10px; }
.vnl-series-panel h3 { margin:0 0 6px; font:400 clamp(22px,3vw,34px)/1.12 var(--vn-serif); }
.vnl-series-panel p { margin:0; max-width:68ch; color:var(--muted); line-height:1.55; }
.vnl-series-count { margin-top:8px !important; font-size:12px; }
.vnl-empty { grid-column:1/-1; padding:20px; border:1px dashed var(--line); border-radius:12px; }
#vn { --vn-gold:#ffd48d; --vn-serif:Georgia, "Times New Roman", serif; --vn-inset:clamp(12px,3vw,32px);
  position:fixed; inset:0; z-index:65; background:#101220; color:#fff5e9; overflow:hidden; user-select:none;
  -webkit-user-select:none; font-family:var(--f-body); touch-action:manipulation; }
#vn[data-vn-theme="paper"] { --vn-gold:#8d442b; }
#vn[data-vn-theme="paper"] .vn-box { color:#2a211d; background:linear-gradient(145deg,rgba(249,239,218,var(--vnbox,.96)),rgba(232,215,185,var(--vnbox,.96))); border-color:#79543b99; box-shadow:0 14px 48px #0006; }
#vn[data-vn-theme="paper"] .vn-name { color:#2a211d; background:#f1e2c6; border-color:#79543b99; }
#vn[data-vn-theme="paper"] .vn-note, #vn[data-vn-theme="paper"] .vn-pg, #vn[data-vn-theme="paper"] .vn-cap { color:#68412e; }
#vn[data-vn-theme="paper"] .vn-foot { border-color:#79543b55; }
#vn[data-vn-theme="high-contrast"] { --vn-gold:#ffff00; color:#fff; }
#vn[data-vn-theme="high-contrast"] .vn-box { color:#fff; background:rgba(0,0,0,.98); border:2px solid #fff; text-shadow:none; }
#vn[data-vn-theme="high-contrast"] .vn-name { color:#fff; background:#000; border:2px solid #fff; }
#vn[data-vn-theme="high-contrast"] .vn-note, #vn[data-vn-theme="high-contrast"] .vn-pg, #vn[data-vn-theme="high-contrast"] .vn-cap { color:#fff; }
#vn[data-vn-theme="high-contrast"] .vn-foot { border-color:#fff; }
#vn .bg, .vn-vignette { position:absolute; inset:0; }
#vn .bg { transition:opacity .7s; filter:brightness(var(--vnscene,1)); }
#vn .bg svg { display:block; width:100%; height:100%; }
.vn-vignette { pointer-events:none; background:linear-gradient(180deg,#0a0b1bd4,transparent 22%,transparent 55%,#0a0b1bcc),radial-gradient(ellipse at 50% 40%,transparent 38%,#0a0b1b66); }
.vn-fx { position:absolute; inset:-10% 0 0; pointer-events:none; }
.vn-fx.rain { background-image:repeating-linear-gradient(100deg,transparent 0 22px,rgba(210,230,255,.26) 22px 23px,transparent 23px 61px); background-size:120px 220px; animation:vnr .42s linear infinite; }
.vn-fx.snow { background-image:radial-gradient(circle,#fff 0 2px,transparent 3px),radial-gradient(circle,#fffb 0 1.4px,transparent 2.4px); background-size:130px 130px,83px 83px; animation:vns 7s linear infinite; }
.vn-fx.embers { background-image:radial-gradient(circle,#ffb35c 0 2px,transparent 3px),radial-gradient(circle,#ff6a3c 0 1.4px,transparent 2.4px); background-size:170px 170px,97px 97px; animation:vne 5s linear infinite; }
@keyframes vnr { to { background-position:-40px 220px; } }
@keyframes vns { to { background-position:40px 130px,-30px 166px; } }
@keyframes vne { to { background-position:30px -170px,-20px -194px; } }
.vn-cast { position:absolute; inset:auto 0 68px; height:min(79%,730px); pointer-events:none; }
.vn-ch { position:absolute; bottom:0; height:100%; aspect-ratio:300/420; max-width:58vw; transform:translateX(-50%);
  transition:left .35s,filter .25s,opacity .3s; filter:drop-shadow(0 10px 22px #0008); }
.vn-ch.dim { filter:brightness(.62) saturate(.8); }
.vn-ch.in { animation:vnin .28s ease-out; }
@keyframes vnin { from { opacity:0; transform:translateX(-50%) translateY(14px); } }
.vn-hud { position:absolute; top:calc(10px + env(safe-area-inset-top,0px)); left:var(--vn-inset); right:var(--vn-inset); z-index:4;
  display:flex; align-items:start; justify-content:space-between; gap:10px; pointer-events:none; }
.vn-heading { min-width:0; text-shadow:0 2px 6px #000; }
.vn-series-wordmark { display:block; width:min(76px,18vw); height:27px; margin-bottom:3px; object-fit:contain; object-position:left center; filter:drop-shadow(0 1px 3px #0009); }
.vn-title { overflow:hidden; text-overflow:ellipsis; white-space:nowrap; font:600 clamp(16px,2.6vw,23px)/1.18 var(--vn-serif); }
.vn-cap { margin-top:3px; color:#f6d9ae; font:500 11px/1.35 system-ui; }
.vn-top, .vn-ctl { display:flex; gap:4px; }
.vn-top { flex-shrink:0; pointer-events:auto; }
.vn-b { appearance:none; cursor:pointer; min-width:34px; min-height:34px; padding:4px 10px; border-radius:7px;
  background:#15172be6; border:1px solid #ffe4b13b; font:600 12px/1.2 system-ui; color:#fff5e9; }
.vn-b:hover { background:#34314d; }
.vn-b:focus-visible, .vn-choice-option:focus-visible { outline:2px solid var(--vn-gold); outline-offset:2px; }
.vn-b[aria-pressed=true], .vn-b.vn-primary { background:var(--vn-gold); border-color:var(--vn-gold); color:#231b22; }
.vn-b.vn-primary:hover { background:#ffe3b4; }
.vn-box { position:absolute; left:50%; transform:translateX(-50%); bottom:calc(12px + env(safe-area-inset-bottom,0px));
  width:min(900px,calc(100% - var(--vn-inset) * 2)); padding:25px clamp(14px,3vw,30px) 10px; border-radius:16px;
  background:linear-gradient(145deg,rgba(36,33,51,var(--vnbox,.82)),rgba(14,16,30,var(--vnbox,.82)));
  border:1px solid #ffe2b34d; box-shadow:0 14px 48px #0008; }
.vn-name { position:absolute; top:-15px; left:clamp(14px,3vw,30px); max-width:85%; overflow:hidden; text-overflow:ellipsis;
  white-space:nowrap; padding:4px 14px; border-radius:6px; border:1px solid #ffe2b34d; background:#211f33; font:700 15px/1.3 var(--vn-serif); }
.vn-note { color:#e2ccba; font:italic 13px/1.4 var(--vn-serif); margin-bottom:4px; }
.vn-text { min-height:2.65em; max-height:36dvh; overflow:auto; font:var(--vnsize,20px)/1.48 var(--vn-serif); white-space:pre-wrap; overflow-wrap:anywhere; }
.vn-text.nar { font-style:italic; color:#eee1d6; }
.vn-foot { display:flex; justify-content:space-between; align-items:center; gap:6px 12px; margin-top:10px; padding-top:8px; border-top:1px solid #ffe2b333; }
.vn-pg { color:#e2ccba; white-space:nowrap; font:500 11px/1.2 system-ui; }
.vn-ctl { justify-content:end; flex-wrap:wrap; }
.vn-ctl .vn-b { min-height:30px; }
.vn-ctl .vn-b:not(.vn-primary):not([aria-pressed=true]) { background:#14162475; }
.vn-ctl .vn-b:hover:not(.vn-primary):not([aria-pressed=true]) { background:#34314d; }
.vn-more { display:inline-block; margin-left:6px; color:var(--vn-gold); }
#vn .vn-restore { position:absolute; bottom:16px; right:16px; z-index:10; }
#vn.hideui .vn-box, #vn.hideui .vn-hud { visibility:hidden; }
.vn-card { position:absolute; inset:0; display:flex; flex-direction:column; align-items:center; text-align:center;
  overflow:auto; padding:clamp(45px,10vh,100px) 20px 24px; background:radial-gradient(ellipse at 50% 34%,#30283ee8,#0b0c1af5); }
.vn-card > :first-child { margin-top:auto; }
.vn-card > :last-child { margin-bottom:auto; }
.vn-card h2 { font:400 clamp(32px,6vw,68px)/1.04 var(--vn-serif); max-width:18ch; margin:0; text-wrap:balance; }
.vn-card p { color:#f0ddce; max-width:34rem; margin:10px 0 16px; }
.vn-card h2 + .vn-primary { margin-top:18px; }
.vn-card small { color:var(--vn-gold); margin-bottom:8px; }
.vn-fade { position:absolute; inset:0; pointer-events:none; opacity:0; transition:opacity .35s; }
#vn-choice { position:absolute; z-index:3; inset:0; display:flex; flex-direction:column; align-items:center; justify-content:safe center; overscroll-behavior:contain;
  gap:8px; overflow:auto; padding:calc(65px + env(safe-area-inset-top,0px)) var(--vn-inset) calc(24px + env(safe-area-inset-bottom,0px)); background:#0a0b1cc9; }
.vn-choice-prompt { flex-shrink:0; width:min(100%,560px); text-align:center; margin:0 0 8px; text-wrap:balance; color:#fff0dd;
  font:400 clamp(22px,4vw,34px)/1.15 var(--vn-serif); }
.vn-choice-option { flex-shrink:0; cursor:pointer; display:flex; align-items:center; gap:10px; width:min(100%,560px); padding:10px 14px;
  text-align:left; border:1px solid #ffe2b34d; border-radius:9px; color:#fff5e9; background:#262339; font:500 15px/1.35 system-ui; }
.vn-choice-option:hover, .vn-choice-option:focus-visible { background:#3b3047; }
.vn-choice-option kbd { display:grid; place-items:center; flex:0 0 24px; height:24px; border-radius:5px; background:#151525; color:var(--vn-gold); font:600 12px/1 monospace; }

.vn-dialog .modal-card { border-radius:16px; border:1px solid var(--line-2); box-shadow:0 16px 70px #090a2159; }
.vn-dialog .modal-head h2 { font:400 clamp(22px,4vw,30px)/1.15 Georgia,serif; }
.vn-dialog .modal-scrim { background:#0b0d20b8; }
.vn-history { display:grid; gap:8px; }
.vn-history .field { width:100%; }
.vn-history-count { margin:0; color:var(--muted); font-size:12px; }
.vn-history-lines { max-height:52dvh; overflow:auto; overscroll-behavior:contain; display:grid; gap:6px; padding:3px; }
.vn-history-chapter { border-bottom:1px solid var(--line); margin:8px 0 0; padding:6px 0; font:400 20px/1.25 Georgia,serif; }
.vn-history-line { cursor:pointer; display:grid; gap:2px; width:100%; border:1px solid var(--line);
  border-radius:8px; background:var(--surface-2); color:var(--ink); padding:8px 12px; text-align:start; font:16px/1.4 Georgia,serif; }
.vn-history-line:hover, .vn-history-line:focus-visible { border-color:var(--accent); }
.vn-history-speaker { color:var(--muted); font:700 11px/1.4 system-ui; }
.vn-history-line[aria-current=true] { border-inline-start:3px solid var(--accent); }
.vn-history-narration { font-style:italic; }
.vn-menu-body { margin-top:12px; max-height:54dvh; overflow:auto; padding:3px; }
.vn-menu-slot { display:flex; align-items:center; gap:6px; margin-bottom:7px; padding:8px 10px;
  border:1px solid var(--line); border-radius:9px; background:var(--surface-2); }
.vn-menu-slot-info { flex:1; min-width:0; }
.vn-menu-slot-info small { display:block; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
.vn-journal { display:grid; gap:16px; }
.vn-journal h3 { font:400 24px/1.15 Georgia,serif; margin:0 0 8px; }
.vn-journal-list { display:grid; gap:8px; list-style:none; padding:0; margin:0; }
.vn-journal-list > li { padding:10px 12px; border:1px solid var(--line); border-radius:9px; background:var(--surface-2); }
.vn-journal-options { padding-inline-start:18px; margin:5px 0 9px; }
.vn-journal-played { font-size:11px; color:var(--muted); padding-inline-start:6px; white-space:nowrap; }
#vn.still *, #vn.still .bg { animation:none; transition:none; }
@media (prefers-reduced-motion:reduce) { .vnl-c { transition:none; } }
@media (max-width:640px) {
  .vnl-grid { grid-template-columns:repeat(auto-fill,minmax(min(124px,100%),1fr)); }
  .vnl-series-panel { grid-template-columns:88px minmax(0,1fr); }
  .vnl-series-panel img { max-height:96px; }
  .vn-cast { height:62%; bottom:105px; }
  .vn-ch { max-width:64vw; }
  .vn-foot { flex-wrap:wrap; }
  .vn-ctl { margin-inline-start:auto; }
  .vn-ctl .vn-b { padding-inline:6px; }
}
@media (max-height:500px) {
  .vn-box { padding-top:16px; }
  .vn-text { min-height:0; max-height:28dvh; }
  .vn-cast { bottom:35px; }
}
</style>`;

export async function render(view, _n, params = []) {
  setCrumbs([["Visual novels", "vn"]]);
  const id = params[0], item = id && vnCatalog().find((x) => x.id === id);
  if (id && item) return play(view, item);
  const branched = await branchSpecs(), all = await saves(), cat = vnCatalog(), groups = [...new Set(cat.map((x) => x.group))]; let group = "All", progressFilter = "all", sortMode = "curated", shelf = "all", branchOnly = false;
  const favorites = settings.incognito ? new Set() : new Set((await kvGet("vnFavorites", [])) || []);
  const today = new Date().toLocaleDateString("en-CA");
  const dailyGoal = Math.max(1, Math.min(20, Number(settings.vn?.dailyGoal) || 3));
  const openedToday = settings.incognito ? 0 : ((await kvGet("vnDaily", {})) || {})[today] || 0;
  const groupMarks = new Map();
  for (const item of cat) if (item.seriesLogo && !groupMarks.has(item.group)) groupMarks.set(item.group, item.seriesLogo);
  view.innerHTML = `${CSS}<div class="vnl">
    <header class="vnl-hero">
      <div class="vnl-hero-art" aria-hidden="true">${sceneBackdrop("forest:night")}</div>
      <div><h1 class="feature-logo-heading"><img class="feature-logo" width="512" height="198" src="/originals/series-logos/vn-library-brand.png" alt="Visual novels"></h1><p>${cat.length} playable stories</p></div>
    </header>
    <div class="vnl-stats" id="vnl-stats" aria-label="Your reading progress"></div>
    <div class="vnl-goal" id="vnl-goal"></div>
    <div id="vnl-cont"></div>
    <section class="vnl-section" aria-labelledby="vnl-all">
      <h2 id="vnl-all">All stories</h2>
      <div class="vnl-filters">
        <label class="vnl-filter-field">Search stories<input class="field" type="search" id="vnl-q" placeholder="Title, series, or story detail"></label>
        <label class="vnl-filter-field">Browse a series<select class="field" id="vnl-g"><option value="All">All series</option>${groups.map((g) => `<option value="${esc(g)}">${esc(g)}</option>`).join("")}</select></label>
        <label class="vnl-filter-field">Reading status<select class="field" id="vnl-progress"><option value="all">All stories</option><option value="unread">Not started</option><option value="progress">In progress</option><option value="complete">Completed</option></select></label>
        <label class="vnl-filter-field">Sort results<select class="field" id="vnl-sort"><option value="curated">Curated order</option><option value="title">Title A to Z</option><option value="recent">Recently read</option><option value="progress">Most explored</option><option value="endings">Most endings found</option></select></label>
        <label class="vnl-filter-field">Collection<select class="field" id="vnl-shelf"><option value="all">All stories</option><option value="favorites">Favorites</option><option value="unfinished">Unfinished</option><option value="finished">Completed</option></select></label>
      </div>
      <div class="toolbar" style="margin-top:10px"><label class="check"><input type="checkbox" id="vnl-branching"> Branching stories only</label><span class="spacer"></span><button class="btn btn-accent" type="button" id="vnl-random">${icon("star")}Surprise me from these results</button></div>
      <div class="vnl-series-panel" id="vnl-series-panel" hidden aria-live="polite"></div>
      <p class="vnl-results" id="vnl-results" aria-live="polite"></p>
      <div class="vnl-grid" id="vnl-l"></div>
    </section>
  </div>`;
  const progressOf = (entry) => { const save = all[entry.id]; return save?.done ? 100 : save?.total ? Math.max(0, Math.min(100, Math.round(((save.max ?? save.pos ?? 0) / save.total) * 100))) : 0; };
  const completedCount = cat.filter((entry) => all[entry.id]?.done).length;
  const activeCount = cat.filter((entry) => all[entry.id] && !all[entry.id].done && (all[entry.id].max > 0 || all[entry.id].pos > 0)).length;
  $("#vnl-stats", view).innerHTML = [
    [activeCount, "In progress"],
    [completedCount, "Completed"],
    [Math.max(0, cat.length - activeCount - completedCount), "Not started"],
  ].map(([count, label]) => `<div class="vnl-stat"><strong>${count}</strong><span>${label}</span></div>`).join("");
  const goalControl = () => { const goal = Math.max(1, Math.min(20, Number(settings.vn?.dailyGoal) || 3)); $("#vnl-goal", view).innerHTML = `<label>Daily story goal <select class="field" id="vnl-daily-goal" aria-label="Daily story goal">${[1,2,3,5,8,10,15,20].map((n) => `<option value="${n}" ${goal === n ? "selected" : ""}>${n} stories per day</option>`).join("")}</select></label><span><b>${Math.min(openedToday, goal)}</b> of ${goal} today</span><progress max="${goal}" value="${Math.min(openedToday, goal)}" aria-label="${Math.min(openedToday, goal)} of ${goal} stories toward today's goal"></progress>`; $("#vnl-daily-goal", view).onchange = (event) => { settings.vn ||= {}; settings.vn.dailyGoal = Number(event.target.value); saveSettings(); goalControl(); }; };
  goalControl();
  const card = (item, resume = false) => {
    const save = all[item.id];
    const progress = progressOf(item);
    const endings = Object.keys(save?.endings || {}).length;
    const details = [item.label || item.group, item.mature && "Mature",
      endings > 0 && `${endings} ending${endings === 1 ? "" : "s"} found`].filter(Boolean);
    return `<article class="vnl-card-wrap"><a class="vnl-c" href="#vn/${encodeURIComponent(item.id)}">
      <div class="vnl-cover">
        ${item.cover ? `<img src="${esc(item.cover)}" alt="" loading="lazy" decoding="async">` : ""}
        ${item.seriesLogo && !resume ? `<img class="vnl-cover-brand" src="${esc(item.seriesLogo)}" alt="" aria-hidden="true" loading="lazy" data-brand-fallback="${esc(item.seriesName || item.group)}">` : ""}
        ${branched[item.id] && !resume ? '<span class="vnl-branch">Branching plot</span>' : ""}
      </div>
      <div class="vnl-info"><b>${esc(item.title)}</b>${item.seriesLogo ? `<img class="vnl-series-mark" src="${esc(item.seriesLogo)}" alt="${esc(item.seriesName || item.group)} logo" loading="lazy" data-brand-fallback="${esc(item.seriesName || item.group)}">` : ""}<small class="muted">${esc(details.join(" · "))}</small></div>
      ${save ? `<span class="vnl-b" role="img" aria-label="${progress}% explored"><i style="width:${progress}%"></i></span>` : ""}
    </a><button class="vnl-fav" type="button" data-favorite="${esc(item.id)}" aria-pressed="${favorites.has(item.id)}" aria-label="${favorites.has(item.id) ? "Remove from" : "Add to"} favorites: ${esc(item.title)}">${favorites.has(item.id) ? "♥" : "♡"}</button></article>`;
  };
  const recent = cat.filter((item) => all[item.id] && !all[item.id].done)
    .sort((a, b) => all[b.id].at - all[a.id].at).slice(0, 3);
  if (recent.length) $("#vnl-cont", view).innerHTML = `<section class="vnl-section" aria-labelledby="vnl-continue">
    <h2 id="vnl-continue">Continue reading</h2><div class="vnl-resume">${recent.map((item) => card(item, true)).join("")}</div>
  </section>`;
  const search = $("#vnl-q", view);
  const list = $("#vnl-l", view);
  const seriesPanel = $("#vnl-series-panel", view);
  const resultCount = $("#vnl-results", view);
  const VN_PAGE = 60;
  let shown = VN_PAGE;
  let matchesNow = [];
  const draw = (resetPage = true) => {
    if (resetPage !== false) shown = VN_PAGE;
    const query = search.value.toLowerCase().trim();
    const matches = cat.filter((item) => (group === "All" || item.group === group) &&
      (!branchOnly || !!branched[item.id]) &&
      (shelf === "all" || (shelf === "favorites" ? favorites.has(item.id) : shelf === "finished" ? !!all[item.id]?.done : !!all[item.id] && !all[item.id].done && (all[item.id].max > 0 || all[item.id].pos > 0))) &&
      (progressFilter === "all" || (progressFilter === "complete" ? !!all[item.id]?.done : progressFilter === "progress" ? !!all[item.id] && !all[item.id].done && (all[item.id].max > 0 || all[item.id].pos > 0) : !all[item.id] || (!all[item.id].done && !(all[item.id].max > 0 || all[item.id].pos > 0)))) &&
      (!query || `${item.title} ${item.group} ${item.blurb || ""}`.toLowerCase().includes(query)));
    if (sortMode !== "curated") matches.sort((a, b) => {
      if (sortMode === "title") return a.title.localeCompare(b.title);
      if (sortMode === "recent") return (all[b.id]?.at || 0) - (all[a.id]?.at || 0);
      if (sortMode === "progress") return progressOf(b) - progressOf(a) || (all[b.id]?.at || 0) - (all[a.id]?.at || 0);
      if (sortMode === "endings") return Object.keys(all[b.id]?.endings || {}).length - Object.keys(all[a.id]?.endings || {}).length || a.title.localeCompare(b.title);
      return 0;
    });
    matchesNow = matches;
    const filtered = !!query || group !== "All" || progressFilter !== "all" || shelf !== "all" || branchOnly;
    resultCount.textContent = filtered ? `${matches.length} ${matches.length === 1 ? "story" : "stories"} found` : `${matches.length} playable stories`;
    if (group === "All") seriesPanel.hidden = true;
    else {
      const logo = groupMarks.get(group);
      const series = SERIES.find((entry) => entry.title === group);
      const description = series?.blurb || matches.find((entry) => entry.blurb)?.blurb || `Explore stories from ${group}.`;
      seriesPanel.innerHTML = `${logo ? `<img src="${esc(logo)}" alt="${esc(group)} logo" loading="lazy" onerror="${brandFallbackHandler(group)}">` : ""}<div><h3>${esc(group)}</h3><p>${esc(description)}</p><p class="vnl-series-count">${matches.length} ${matches.length === 1 ? "story" : "stories"}${filtered ? " matching your filters" : " in this series"}</p></div>`;
      seriesPanel.hidden = false;
    }
    const visible = matches.slice(0, shown);
    const rem = matches.length - visible.length;
    list.innerHTML = visible.map((item) => card(item)).join("") || '<p class="muted vnl-empty">No matching stories.</p>';
    let moreBtn = $("#vnl-more", view);
    if (rem > 0) {
      if (!moreBtn) {
        moreBtn = document.createElement("button");
        moreBtn.id = "vnl-more";
        moreBtn.type = "button";
        moreBtn.className = "btn";
        moreBtn.style.cssText = "display:block;margin:18px auto 0";
        list.after(moreBtn);
      }
      moreBtn.textContent = `Show ${Math.min(rem, VN_PAGE)} more (${rem} remaining)`;
      moreBtn.hidden = false;
      moreBtn.onclick = () => { shown += VN_PAGE; draw(false); };
    } else if (moreBtn) {
      moreBtn.hidden = true;
    }
  };
  list.addEventListener("error", (event) => {
    const img = event.target;
    if (!(img instanceof HTMLImageElement) || !img.dataset.brandFallback || img.dataset.fallbackApplied) return;
    img.dataset.fallbackApplied = "1";
    img.src = brandFallback(img.dataset.brandFallback);
  }, true);
  search.oninput = draw;
  $("#vnl-g", view).onchange = (event) => { group = event.target.value; draw(); };
  $("#vnl-progress", view).onchange = (event) => { progressFilter = event.target.value; draw(); };
  $("#vnl-sort", view).onchange = (event) => { sortMode = event.target.value; draw(); };
  $("#vnl-shelf", view).onchange = (event) => { shelf = event.target.value; draw(); };
  $("#vnl-branching", view).onchange = (event) => { branchOnly = event.target.checked; draw(); };
  $("#vnl-random", view).onclick = () => { if (!matchesNow.length) return toast("No stories match these filters."); const pick = matchesNow[Math.floor(Math.random() * matchesNow.length)]; location.hash = "vn/" + encodeURIComponent(pick.id); };
  list.addEventListener("click", (event) => { const button = event.target.closest("[data-favorite]"); if (!button) return; event.preventDefault(); event.stopPropagation(); const key = button.dataset.favorite; favorites.has(key) ? favorites.delete(key) : favorites.add(key); if (!settings.incognito) kvSet("vnFavorites", [...favorites]); draw(); });
  draw();
}

async function play(view, item) {
  setCrumbs([["Visual novels", "vn"], [item.title, "vn/" + item.id]]);
  view.innerHTML = `${CSS}<p class="muted">Opening ${esc(item.title)}…</p>`;
  let story; try { if (item.kind === "comic") { const pages = await Promise.all(item.urls.map(async (url) => { const r = await fetch(url); if (!r.ok) throw 0; return { url, svg: await r.text() }; })); story = parseComic(pages); } else { const r = await fetch(item.file); if (!r.ok) throw 0; story = parseStory(await r.text(), item.kind); } } catch { view.innerHTML = `${CSS}<p class="muted">That story didn't load. Check your connection and try again.</p><p><a class="btn" href="#vn">All visual novels</a></p>`; return; }
  const here = () => { try { return decodeURIComponent(location.hash.slice(1)) === `vn/${item.id}`; } catch { return false; } }; if (!here()) return;
  const DB = await loadCast(), sid = item.sid || "kitsune", designOf = (n) => DB[`${sid}:${castKey(story.cast[n]?.key || n)}`];
  const portraitSvg = (n, info, m, opt = {}) => { const d = designOf(n); return d ? characterSvg(n, d, m, opt) : basicPortrait(n, info, m); };
  const P = prefs(), B = story.beats, stops = []; let bg = "room:day:", cap = "", fade = "", stage = [];
  let tcap = ""; B.forEach((b, i) => { if (b.k === "b") { if (b.b !== bg) stage = []; bg = b.b; if (b.cap) cap = b.cap; return; } if (b.k === "f") { fade = b.x; stage = []; tcap = b.t || ""; return; } if (b.k === "c") stage = []; if (b.k === "s" && b.w) { const who = b.w.split(/ And /).slice(0, 3), group = OFFSTAGE.test(b.w); if (!group) stage = who.length > 1 ? who : [b.w, ...stage.filter((n) => n !== b.w)].slice(0, 2); } stops.push({ i, bg, cap: tcap ? `${tcap}${cap ? " · " + cap : ""}` : cap, fade, on: story.comic ? [] : [...stage], who: b.k === "s" ? b.w : "", page: b.page || "" }); fade = ""; tcap = ""; });
  let G = null; if (!story.comic) { const spec = (await branchSpecs())[item.id]; if (spec) { try { G = applyBranches(story, spec, stops); } catch (e) { console.warn("Branches skipped:", e.message); stops.length = G?.canon ?? stops.length; } } }
  const canon = G ? G.canon : stops.length;
  const total = stops.length; const beatStop = new Map(stops.map((s, k) => [s.i, k])); const stopOf = (pos) => { if (beatStop.has(pos)) return beatStop.get(pos); const k = stops.findIndex((s) => s.i >= pos); return k < 0 ? total - 1 : k; };
  const CH = story.comic ? [] : G ? G.choices : buildChoices(story, item.id, (n) => OFFSTAGE.test(n)), chBy = new Map(CH.map((c) => [stopOf(c.at), c])), ENDS = G ? G.ends : allEndings(story, CH);
  const saved = (await saves())[item.id] || {}; if (!here()) return; let journal = settings.incognito ? {} : (saved.journal || {}), activeDialog;
  let picks = { ...(saved.picks || {}) }, trail = G ? [...(saved.trail || [])] : [], aside = false; let at = Math.min(total - 1, saved.pos ? stopOf(saved.pos) : 0), maxSeen = saved.max || 0, typing = 0, full = "", auto = 0, autoOn = false, skip = 0, voice = !!P.voice, ended = false, closed = false, curBg = "", saveT = 0, lastWheel = 0, shownCap = "";
  document.getElementById("vn")?.remove();
  const root = document.createElement("div"); root.id = "vn"; root.setAttribute("role", "dialog"); root.setAttribute("aria-modal", "true"); root.setAttribute("aria-labelledby", "vn-title"); root.tabIndex = -1; if (motionOff()) root.classList.add("still");
  root.innerHTML = `<div class="bg" id="vb1" aria-hidden="true"></div><div class="bg" id="vb2" aria-hidden="true" style="opacity:0"></div><div class="vn-fx" id="vfx" aria-hidden="true"></div><div class="vn-cast" id="vcast" aria-hidden="true"></div><img id="vpage" alt="" hidden style="position:absolute;left:50%;top:8px;transform:translateX(-50%);height:calc(100% - 196px);max-width:calc(100% - 16px);object-fit:contain;border-radius:6px;box-shadow:0 8px 28px rgba(0,0,0,.6);background:#fff"><div class="vn-vignette" aria-hidden="true"></div><div class="vn-fade" id="vfade" aria-hidden="true"></div>
    <div class="vn-hud"><div class="vn-heading">${item.seriesLogo ? `<img class="vn-series-wordmark" src="${esc(item.seriesLogo)}" alt="" aria-hidden="true" onerror="${brandFallbackHandler(item.seriesName || item.group)}">` : ""}<div class="vn-title" role="heading" aria-level="1" id="vn-title">${esc(item.title)}</div><div class="vn-cap" id="vcap" hidden></div></div><div class="vn-top">${CH.length ? '<button class="vn-b" data-a="journal"><img class="vn-icon" width="128" height="128" src="/originals/feature-icons/astrolabe.png" alt="">Journal</button>' : ""}<button class="vn-b" data-a="menu" aria-label="Menu (M)">Menu</button><button class="vn-b" data-a="exit" aria-label="Exit to the story list">Exit</button></div></div>
    <div class="vn-box" id="vbox"><div class="vn-name" id="vname" hidden></div><div class="vn-note" id="vnote" hidden></div><div class="vn-text" id="vtext" tabindex="0" role="region" aria-label="Current dialogue"></div><div class="vn-foot"><div class="vn-pg" id="vpg"></div><div class="vn-ctl"><button class="vn-b" data-a="back" aria-label="Back (left arrow)"><img class="vn-icon" width="128" height="128" src="/originals/feature-icons/moon.png" alt=""></button><button class="vn-b" data-a="log" aria-label="Backlog (L)"><img class="vn-icon" width="128" height="128" src="/originals/feature-icons/journal.png" alt="">Log</button><button class="vn-b" data-a="auto" aria-label="Auto-play (A)" aria-pressed="false">Auto</button><button class="vn-b" data-a="skip" aria-label="Skip to the next chapter (S)" aria-pressed="false">Skip</button><button class="vn-b" data-a="voice" aria-label="Read aloud (V)" aria-pressed="${voice}">Voice</button><button class="vn-b" data-a="save" aria-label="Quick save (Q)"><img class="vn-icon" width="128" height="128" src="/originals/feature-icons/quill.png" alt="">Save</button><button class="vn-b" data-a="hide" aria-label="Hide the text box (H)">Hide</button><button class="vn-b vn-primary" data-a="next">Continue</button></div></div></div><button class="vn-b vn-restore" data-a="hide" hidden>Show dialogue</button><div id="vlive" style="position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)" role="status" aria-atomic="true"></div>`;
  document.body.append(root); document.body.style.overflow = "hidden";
  const q = (s) => root.querySelector(s);
  let gate = item.mature;
  const applyPrefs = () => { root.style.setProperty("--vnsize", P.size + "px"); root.style.setProperty("--vnbox", P.box / 100); root.style.setProperty("--vnscene", (P.scene ?? 100) / 100); root.dataset.vnTheme = P.theme || "classic"; }; applyPrefs();
  const stopVoice = () => { try { speechSynthesis.cancel(); } catch {} };
  const speak = (text, who, done) => { try { stopVoice(); const u = new SpeechSynthesisUtterance(text.replace(/[“”]/g, "")); if (who) { let n = 0; for (const c of who) n += c.charCodeAt(0); u.pitch = .75 + (n % 7) * .1; u.rate = 1.02; } u.onend = () => done?.(); speechSynthesis.speak(u); return true; } catch { return false; } };
  const clearAuto = () => { clearTimeout(auto); auto = 0; };
  const persist = () => { clearTimeout(saveT); saveT = setTimeout(() => writeSave(item.id, { pos: stops[at].i, total: canon, picks: { ...picks }, trail: [...trail], max: Math.min(canon - 1, Math.max(maxSeen, at)), title: item.title, done: ended || saved.done || false }), 350); };
  const setBg = (key) => {
    const [place, time, weather] = key.split(":");
    q("#vfx").className = "vn-fx " + (P.weather === false ? "" : weather || "");
    const backdrop = sceneBackdrop(`${place}:${time}`, weather);
    if (backdrop === curBg) return;
    curBg = backdrop;
    const a = q("#vb1"), b = q("#vb2");
    const front = a.style.opacity === "0" ? b : a;
    const back = front === a ? b : a;
    back.innerHTML = backdrop;
    back.style.opacity = "1";
    front.style.opacity = "0";
  };
  const drawCast = (s, mood) => { const box = q("#vcast"), on = P.cast === false ? [] : s.on.slice(0, 3), place = on.length === 1 ? [50] : on.length === 2 ? [28, 72] : [18, 50, 82], speakers = s.who ? s.who.split(/ And /) : []; const keep = new Map([...box.children].map((c) => [c.dataset.n, c])); for (const [n, c] of keep) if (!on.includes(n)) c.remove(); on.forEach((n, k) => { let c = keep.get(n); if (!c) { c = document.createElement("div"); c.className = "vn-ch in"; c.dataset.n = n; box.append(c); } const m = speakers.includes(n) ? mood : (c.dataset.m || "calm"), d = designOf(n), fit = d ? outfitFor(d, s.bg, P.outfits !== false) : "", pose = speakers.includes(n) && P.poses !== false ? poseFor(m, at) : (c.dataset.p || "front"), sig = `${m}|${fit}|${pose}`; if (c.dataset.sig !== sig || !c.innerHTML) { c.dataset.m = m; c.dataset.p = pose; c.dataset.sig = sig; c.innerHTML = portraitSvg(n, story.cast[n] || {}, m, { outfit: fit, pose }); } c.style.left = place[k] + "%"; c.classList.toggle("dim", !!speakers.length && !speakers.includes(n) || (!speakers.length && s.who !== undefined && false)); }); };
  const finishType = () => { if (typing) { clearInterval(typing); typing = 0; q("#vtext").textContent = full; q("#vtext").insertAdjacentHTML("beforeend", `<span class="vn-more" aria-hidden="true">▾</span>`); afterText(); } };
  const afterText = () => { if (!autoOn || skip) return; clearAuto(); if (voice) return; auto = setTimeout(() => next(), 900 + full.length * (110 - P.auto) * .75); };
  const show = (k, { instant = false } = {}) => {
    const hadCardFocus = document.activeElement?.closest("#vn-chapcard, #vn-endcard, #vn-choice");
    at = Math.max(0, Math.min(total - 1, k)); if (at < canon) maxSeen = Math.max(maxSeen, at); const s = stops[at], b = B[s.i]; ended = false; aside = false; q("#vn-endcard")?.remove(); q("#vn-chapcard")?.remove(); q("#vn-choice")?.remove(); if (!G) for (const [sk, c] of chBy) if (sk >= at) delete picks[c.at]; { const pg = q("#vpage"); pg.hidden = !s.page; if (s.page && pg.getAttribute("src") !== s.page) pg.src = s.page; } clearAuto(); clearInterval(typing); typing = 0; stopVoice();
    setBg(s.bg); if (s.fade && !motionOff()) { const f = q("#vfade"); f.style.background = s.fade === "white" ? "#fff" : "#000"; f.style.transition = "none"; f.style.opacity = "1"; requestAnimationFrame(() => requestAnimationFrame(() => { f.style.transition = "opacity .45s"; f.style.opacity = "0"; })); }
    if (s.cap !== shownCap || (s.cap && at === 0)) { shownCap = s.cap; const c = q("#vcap"); c.hidden = !s.cap; c.textContent = s.cap; } q("#vpg").textContent = at < canon ? `${at + 1} / ${canon}` : "Your path"; persist();
    if (b.k === "c") { const hadContinueFocus = document.activeElement === q('#vbox [data-a="next"]'); drawCast({ ...s, on: [] }, "calm"); q("#vbox").style.visibility = "hidden"; const card = document.createElement("div"); card.className = "vn-card"; card.id = "vn-chapcard"; card.innerHTML = `<h2>${esc(b.x)}</h2><button class="vn-b vn-primary" data-a="next">Continue</button>`; root.insertBefore(card, q(".vn-hud")); if (hadCardFocus || hadContinueFocus) card.querySelector("button").focus({ preventScroll: true }); document.dispatchEvent(new Event("kitsune:turn")); q("#vlive").textContent = b.x; if (autoOn || skip) { auto = setTimeout(() => next(), skip ? 60 : 1500); } return; }
    q("#vbox").style.visibility = ""; if (hadCardFocus) q('#vbox [data-a="next"]').focus({ preventScroll: true }); const nm = q("#vname"), nt = q("#vnote"), tx = q("#vtext"); nm.hidden = !b.w; if (b.w) { nm.textContent = b.t ? `${b.w} · ${b.t}` : b.w; nm.style.color = nameColor(b.w); } nt.hidden = !b.n; nt.textContent = b.n ? `(${b.n})` : ""; tx.scrollTop = 0; tx.className = "vn-text" + (b.k === "n" ? " nar" : ""); full = b.x; drawCast(s, b.m || "calm"); q("#vlive").textContent = (b.w ? b.w + ": " : "") + b.x;
    if (voice && !skip) speak(b.x, b.w, () => { if (autoOn && !closed) auto = setTimeout(() => next(), 350); });
    if (instant || skip || P.speed >= 100 || motionOff() || settings.a11y.instantDialogue) { tx.textContent = full; tx.insertAdjacentHTML("beforeend", `<span class="vn-more" aria-hidden="true">▾</span>`); afterText(); return; }
    let n = 0; const cps = 8 + P.speed * 1.1; tx.textContent = ""; typing = setInterval(() => { n = Math.min(full.length, n + Math.max(1, Math.round(cps / 40))); tx.textContent = full.slice(0, n); document.dispatchEvent(new Event("kitsune:blip")); if (n >= full.length) finishType(); }, 25);
  };
  const endScreen = async (authored) => { ended = true; clearAuto(); setAuto(false); setSkip(false); stopVoice(); const prior = { ...(await saves())[item.id]?.endings, ...sessionEndings }; if (!ended || closed) return; const E = G ? (authored ? { ...authored, intro: authored.kind, quote: (authored.line || "").replace(/^“|”$/g, "") } : { id: "canon", title: ENDS.find((x) => x.id === "canon").title, intro: "The story as it was written.", quote: "" }) : P.choices !== false ? endingFor(story, CH, picks) : null, got = E ? { ...prior, [E.id]: Date.now() } : prior, fresh = E && !prior[E.id]; sessionEndings = got; writeSave(item.id, { pos: stops[at].i, total: canon, picks: { ...picks }, trail: [...trail], endings: got, max: canon - 1, done: true, title: item.title }); if (!ended) return; document.dispatchEvent(new Event("kitsune:done")); const cat = vnCatalog(), idx = cat.findIndex((x) => x.id === item.id), nx = cat[idx + 1]?.group === item.group ? cat[idx + 1] : null, c = document.createElement("div"); c.className = "vn-card"; c.id = "vn-endcard"; c.style.overflow = "auto"; c.innerHTML = `${E ? `<small style="opacity:.75">${fresh ? "New ending" : "Ending"} · ${Object.keys(got).filter((k) => ENDS.some((e) => e.id === k)).length} of ${ENDS.length} found</small><h2>${esc(E.title)}</h2>${E.who ? `<div style="height:150px;width:108px;margin:8px auto 0">${portraitSvg(E.who, story.cast[E.who] || {}, "happy")}</div>` : ""}<p style="margin-bottom:4px">${esc(E.intro)}</p>${E.quote ? `<blockquote style="font:italic 18px/1.45 Georgia,serif;max-width:34rem;margin:4px auto 12px">“${esc(E.quote)}”</blockquote>` : ""}<div style="display:flex;gap:4px;flex-wrap:wrap;justify-content:center;max-width:36rem;margin:0 auto 12px">${ENDS.map((x) => `<span style="font:600 11px system-ui;padding:3px 8px;border-radius:99px;border:1px solid rgba(255,255,255,.3);${got[x.id] ? "background:#e3b04b;color:#1b1d33" : "opacity:.55"}">${got[x.id] ? esc(x.title) : "???"}</span>`).join("")}</div>` : "<h2>The End</h2>"}<p>${esc(item.title)}</p><div style="display:flex;gap:6px;flex-wrap:wrap;justify-content:center">${nx ? `<button class="vn-b" data-a="nextvn">Next: ${esc(nx.title.slice(0, 40))}</button>` : ""}${CH.length ? '<button class="vn-b" data-a="journal">Route journal</button>' : ""}<button class="vn-b" data-a="restart">Play again</button><button class="vn-b" data-a="exit">All stories</button><button class="vn-b" data-a="back">Back one line</button></div>`; root.append(c); c.dataset.next = nx?.id || ""; c.querySelector("button")?.focus({ preventScroll: true }); };
  let sessionEndings = {};
  const recordChoice = (c, index) => {
    const snapshot = slotOf();
    delete snapshot.picks[c.at];
    journal = rememberChoice(journal, c.at, snapshot, index);
    writeSave(item.id, { journal: { [c.at]: journal[c.at] } });
  };
  const askChoice = (c) => {
    const options = availableOptions(G, picks, c);
    if (!options.length) return false;
    recordChoice(c);

    clearAuto(); setSkip(false); stopVoice(); const o = document.createElement("div"); o.id = "vn-choice"; o.setAttribute("role", "group"); o.setAttribute("aria-label", c.prompt); document.dispatchEvent(new Event("kitsune:choice"));
    o.innerHTML = `<h2 class="vn-choice-prompt">${esc(c.prompt)}</h2>${options.map(({ option, index }, shown) =>
      `<button class="vn-choice-option" type="button" data-cp="${index}" data-key="${shown + 1}">
        <kbd aria-hidden="true">${shown + 1}</kbd><span>${esc(option.t)}</span>
      </button>`).join("")}`;
    root.append(o); o.querySelector("button").focus({ preventScroll: true }); q("#vlive").textContent = c.prompt + " " + options.map(({ option }) => option.t).join(". ");
    return true;
  };
  const goTo = (k) => { trail.push(at); show(k); };
  const advance = () => { const s = stops[at]; if (s.end) return endScreen(s.end); if (s.jump != null) return goTo(s.jump); const fl = flagsOf(G, picks), e = G.echoes.get(at)?.find((x) => fl.has(x.need)); if (e) return goTo(e.start); if (at === canon - 1) return endScreen(null); goTo(at + 1); };
  const jumpTo = (k) => { if (G) { for (const [sk, c] of chBy) if (sk >= k) delete picks[c.at]; trail = trail.filter((t) => t < k && t < canon); } show(k, { instant: true }); };
  const choose = (k) => { const c = chBy.get(at), x = c?.opts[k]; if (!x || !q("#vn-choice") || !availableOptions(G, picks, c).some(({ index }) => index === k)) return; recordChoice(c, k); picks[c.at] = k; q("#vn-choice")?.remove(); persist(); if (G) { document.dispatchEvent(new Event("kitsune:turn")); if (x.start != null) goTo(x.start); else if (x.toStop != null) goTo(x.toStop); else advance(); return; } aside = true; document.dispatchEvent(new Event("kitsune:turn")); const nm = q("#vname"), tx = q("#vtext"); nm.hidden = true; q("#vnote").hidden = true; tx.className = "vn-text nar"; full = x.aside; tx.textContent = full; tx.insertAdjacentHTML("beforeend", `<span class="vn-more" aria-hidden="true">▾</span>`); q("#vlive").textContent = full; if (voice) speak(full, "", () => { if (autoOn && !closed) auto = setTimeout(next, 350); }); else afterText(); };
  function next() { clearAuto(); if (ended || q("#vn-choice")) return; if (typing) return finishType(); if (aside) aside = false; else if (P.choices !== false && chBy.has(at) && !(chBy.get(at).at in picks) && askChoice(chBy.get(at))) return; if (G) advance(); else { if (at >= total - 1) return endScreen(); show(at + 1); } if (ended) return; if (skip) { const b = B[stops[at].i]; if (b.k === "c" && at !== skip - 1) { setSkip(false); return; } clearTimeout(auto); auto = setTimeout(next, 28); } }
  const back = () => { setAuto(false); setSkip(false); if (q("#vn-choice") || aside) { q("#vn-choice")?.remove(); return show(at, { instant: true }); } if (G) { if (ended) { q("#vn-endcard")?.remove(); ended = false; return show(at, { instant: true }); } const prev = trail.pop(); if (prev == null) { if (at > 0 && at < canon) { const c = chBy.get(at - 1); if (c) delete picks[c.at]; show(at - 1, { instant: true }); } return; } const c = chBy.get(prev); if (c) delete picks[c.at]; return show(prev, { instant: true }); } if (ended) { q("#vn-endcard")?.remove(); ended = false; return show(at, { instant: true }); } if (at > 0) show(at - 1, { instant: true }); };
  const setAuto = (v) => { autoOn = v; q('[data-a="auto"]').setAttribute("aria-pressed", String(v)); if (v) { setSkip(false); if (!typing && !voice) afterText(); else if (!typing && voice) { speak(full, B[stops[at].i].w, () => { if (autoOn) auto = setTimeout(next, 350); }); } } else clearAuto(); };
  const setSkip = (v) => { const was = !!skip; skip = v ? at + 1 : 0; q('[data-a="skip"]').setAttribute("aria-pressed", String(!!v)); if (v) { autoOn = false; q('[data-a="auto"]').setAttribute("aria-pressed", "false"); stopVoice(); clearAuto(); if (typing) finishType(); auto = setTimeout(next, 28); } else if (was) clearAuto(); };
  const quickSave = async () => { const all = await saves(), slots = [...(all[item.id]?.slots || [])]; slots[0] = slotOf(); await writeSave(item.id, { slots, pos: stops[at].i, total: canon, picks: { ...picks }, trail: [...trail], max: Math.min(canon - 1, Math.max(maxSeen, at)) }); toast("Saved to the quick slot."); };
  const slotOf = () => ({ picks: { ...picks }, trail: [...trail], pos: stops[at].i, at: Date.now(), line: (B[stops[at].i].x || "").slice(0, 60), who: B[stops[at].i].w || "" });
  const restore = (snapshot) => {
    picks = { ...snapshot.picks };
    trail = G ? [...(snapshot.trail || [])] : [];
    show(stopOf(snapshot.pos), { instant: true });
  };
  const playerDialog = (options) => {
    const dialog = modal({ ...options, wide: true, onClose: () => { activeDialog = null; } });
    activeDialog = dialog;
    dialog.root.classList.add("vn-dialog");
    dialog.root.addEventListener("click", (event) => event.stopPropagation());
    if (document.fullscreenElement === root) root.append(dialog.root);
    return dialog;
  };
  const openJournal = async () => {
    setAuto(false);
    setSkip(false);
    const discovered = { ...(await saves())[item.id]?.endings, ...sessionEndings };
    if (closed || activeDialog || topModal()) return;
    const choices = CH.filter((choice) => journal[choice.at]);
    const choiceRows = choices.map((choice) => {
      const entry = journal[choice.at];
      const options = availableOptions(G, entry.snapshot.picks, choice);
      return `<li><b>${esc(choice.prompt)}</b><ul class="vn-journal-options">${options.map(({ option, index }) =>
        `<li>${esc(option.t)}${entry.explored.includes(index) ? '<span class="vn-journal-played">Played</span>' : ""}</li>`).join("")}</ul>
        <button class="btn btn-sm" type="button" data-revisit="${choice.at}">Revisit choice</button></li>`;
    }).join("");
    const endingRows = ENDS.map((ending) => discovered[ending.id]
      ? `<li><b>${esc(ending.title)}</b>${ending.kind ? `<div class="muted">${esc(ending.kind)}</div>` : ""}</li>`
      : '<li class="muted">Undiscovered ending</li>').join("");
    const dialog = playerDialog({
      title: "Route journal",
      body: `<div class="vn-journal"><section><h3>Choices</h3>
        ${choiceRows ? `<p class="muted">Revisiting restores your route at that choice.</p><ol class="vn-journal-list">${choiceRows}</ol>`
          : '<p class="muted">Choices appear here as you encounter them.</p>'}
        </section><section><h3>Endings (${ENDS.filter(({ id }) => discovered[id]).length}/${ENDS.length})</h3>
        <ul class="vn-journal-list">${endingRows}</ul></section></div>`,
    });
    dialog.root.addEventListener("click", (event) => {
      const button = event.target.closest("[data-revisit]");
      if (!button) return;
      const entry = journal[button.dataset.revisit];
      const choice = chBy.get(stopOf(entry.snapshot.pos));
      dialog.close();
      restore(entry.snapshot);
      if (choice) askChoice(choice);
    });
  };
  const log = () => {
    setAuto(false);
    setSkip(false);
    const first = Math.max(0, (G ? trail.length : at) - 250);
    const history = G ? [...trail.slice(first), at]
      : Array.from({ length: at - first + 1 }, (_, index) => first + index);
    const entries = history.map((stop, index) => ({
      stop, pathIndex: first + index, beat: B[stops[stop].i], current: index === history.length - 1,
    }));
    const dialog = playerDialog({ title: "Backlog", body: `<div class="vn-history">
      <input class="field" type="search" placeholder="Search recent dialogue" aria-label="Search recent dialogue">
      <p class="vn-history-count" aria-live="polite"></p>
      <div class="vn-history-lines"></div>
    </div>` });
    const input = $("input", dialog.root);
    const count = $(".vn-history-count", dialog.root);
    const lines = $(".vn-history-lines", dialog.root);
    const draw = () => {
      const query = input.value.trim().toLocaleLowerCase();
      const matches = entries.filter(({ beat }) => `${beat.w || ""} ${beat.x}`.toLocaleLowerCase().includes(query));
      count.textContent = query ? `${matches.length} of ${entries.length} entries` : "Recent dialogue. Select a line to return to it.";
      lines.innerHTML = matches.map(({ beat, pathIndex, current }) => {
        if (beat.k === "c") return `<h3 class="vn-history-chapter">${esc(beat.x)}</h3>`;
        return `<button class="vn-history-line" type="button" data-path-index="${pathIndex}" aria-current="${current}">
          ${beat.w ? `<span class="vn-history-speaker">${esc(beat.w)}</span>` : ""}
          <span${beat.k === "n" ? ' class="vn-history-narration"' : ""}>${esc(beat.x)}</span>
        </button>`;
      }).join("") || '<p class="muted">No matching dialogue.</p>';
      lines.scrollTop = query ? 0 : lines.scrollHeight;
    };
    input.addEventListener("input", draw);
    lines.addEventListener("click", (event) => {
      const button = event.target.closest("[data-path-index]");
      if (!button) return;
      const index = Number(button.dataset.pathIndex);
      const entry = entries[index - first];
      if (G) {
        for (const stop of trail.slice(index)) {
          const choice = chBy.get(stop);
          if (choice) delete picks[choice.at];
        }
        trail.length = index;
      }
      dialog.close();
      show(entry.stop, { instant: true });
    });
    draw();
  };
  const menu = async () => {
    setAuto(false); setSkip(false); const data = (await saves())[item.id] || {};
    if (closed || activeDialog || topModal()) return;
    const slots = [...(data.slots || [])]; while (slots.length < 4) slots.push(null);
    const slotRow = (x, k) => `<div class="vn-menu-slot"><div class="vn-menu-slot-info"><b>${k ? `Slot ${k}` : "Quick slot"}</b><br><small class="muted">${x ? `${esc(new Date(x.at).toLocaleString([], { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }))} · ${esc(x.who ? x.who + ": " : "")}${esc(x.line)}` : "Empty"}</small></div><button class="btn btn-sm" type="button" data-sv="${k}">Save</button><button class="btn btn-sm" type="button" data-ld="${k}" ${x ? "" : "disabled"}>Load</button></div>`;
    const m = playerDialog({ title: item.title, body: `<div class="chips" id="vm-tabs">${[["ch", "Chapters"], ["sv", "Save and load"], ["st", "Settings"], ["cs", "Characters"], ...(CH.length ? [["rt", "Your route"]] : []), ["kb", "Keys"]].map(([k, l], i) => `<button class="chip" type="button" data-t="${k}" aria-pressed="${!i}">${l}</button>`).join("")}</div><div id="vm-b" class="vn-menu-body"></div>` }), body = $("#vm-b", m.root);
    const tabs = { ch: () => { body.innerHTML = story.chapters.map((c) => { const k = stopOf(c.i), cur = at >= k && at < (stopOf(story.chapters[story.chapters.indexOf(c) + 1]?.i ?? Infinity) || total); return `<button class="btn" type="button" data-c="${k}" style="display:flex;width:100%;justify-content:space-between;margin-bottom:4px;${cur ? "border-color:var(--accent)" : ""}"><span>${esc(c.t)}</span><small class="muted">${Math.round((k / Math.max(1, total)) * 100)}%</small></button>`; }).join(""); }, sv: () => { body.innerHTML = slots.map(slotRow).join(""); }, st: () => { body.innerHTML = `<label style="display:grid;gap:5px;margin-bottom:12px;font-size:13px;font-weight:600">Reading appearance<select class="field" id="vm-theme"><option value="classic" ${!P.theme || P.theme === "classic" ? "selected" : ""}>Classic</option><option value="paper" ${P.theme === "paper" ? "selected" : ""}>Warm paper</option><option value="high-contrast" ${P.theme === "high-contrast" ? "selected" : ""}>High contrast</option></select></label>` + [["speed", "Text speed", 5, 100], ["auto", "Auto-play speed", 5, 100], ["size", "Text size", 14, 34], ["box", "Text box opacity", 20, 100], ["scene", "Scene brightness", 35, 100]].map(([k, l, a, z]) => `<label style="display:grid;gap:3px;margin-bottom:10px;font-size:13px;font-weight:600">${l}<input type="range" data-p="${k}" min="${a}" max="${z}" value="${P[k]}"></label>`).join("") + `<label class="check" style="margin-bottom:8px"><input type="checkbox" id="vm-choices" ${P.choices !== false ? "checked" : ""}> Show choices</label><small class="muted" style="display:block">Text speed at maximum shows each line instantly. Turn choices off to read straight through.</small>`; const cb = $("#vm-choices", body), theme = $("#vm-theme", body); if (cb) cb.onchange = () => { P.choices = cb.checked; saveSettings(); }; if (theme) theme.onchange = () => { P.theme = theme.value; applyPrefs(); saveSettings(); }; }, cs: () => { const names = Object.keys(story.cast).filter((n) => !/ And /.test(n) && !OFFSTAGE.test(n)); const n = {}; for (const b of B) if (b.w) n[b.w] = (n[b.w] || 0) + 1; body.innerHTML = names.length ? `<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(96px,1fr));gap:8px">${names.sort((x, y) => (n[y] || 0) - (n[x] || 0)).slice(0, 48).map((x) => `<div style="text-align:center;font-size:12px"><div style="height:112px;overflow:hidden;border-radius:8px;background:rgba(127,127,160,.15)">${portraitSvg(x, story.cast[x] || {}, "calm")}</div><b>${esc(x)}</b><br><small class="muted">${n[x] || 0} lines</small></div>`).join("")}</div>` : `<p class="muted">This story is told by its narrator.</p>`; }, rt: () => { const T = {}; for (const c of CH) { const o = c.opts[picks[c.at]]; if (o) { const l = o.who || ({ hope: "Hopeful", wary: "Wary", curious: "Curious", watch: "Watching" })[o.st] || o.t; T[l] = (T[l] || 0) + 1; } } const made = Object.values(T).reduce((a, x) => a + x, 0), mx = Math.max(1, ...Object.values(T)); body.innerHTML = `<p style="margin-top:0"><b>${made}</b> of ${CH.length} choices made in this playthrough · <b>${Object.keys(data.endings || {}).length}</b> of ${ENDS.length} endings found</p>` + (Object.entries(T).sort((a, b) => b[1] - a[1]).map(([k, v]) => `<div style="display:grid;grid-template-columns:minmax(80px,150px) 1fr 24px;gap:8px;align-items:center;font-size:13px;margin-bottom:5px"><span>${esc(k)}</span><span style="height:8px;border-radius:9px;background:var(--accent);width:${(v / mx) * 100}%"></span><span>${v}</span></div>`).join("") || `<p class="muted">Make a choice and it shows up here.</p>`); }, kb: () => { body.innerHTML = `<table style="font-size:14px">${[["Space, Enter, →, click", "Next line"], ["←, wheel up", "Back"], ["A", "Auto-play"], ["S", "Skip to next chapter"], ["V", "Read aloud"], ["L", "Backlog"], ["Q", "Quick save"], ["1–9", "Pick a choice"], ["H", "Hide the text box"], ["F", "Full screen"], ["M or Esc", "Menu"]].map(([a, b]) => `<tr><td style="padding:3px 14px 3px 0"><b>${a}</b></td><td>${b}</td></tr>`).join("")}</table>`; } };
    tabs.ch(); $("#vm-tabs", m.root).onclick = (e) => { const b = e.target.closest("[data-t]"); if (!b) return; m.root.querySelectorAll("[data-t]").forEach((x) => x.setAttribute("aria-pressed", String(x === b))); tabs[b.dataset.t](); };
    body.addEventListener("click", async (e) => { const c = e.target.closest("[data-c]"), sv = e.target.closest("[data-sv]"), ld = e.target.closest("[data-ld]"); if (c) { m.close(); jumpTo(+c.dataset.c); } else if (sv) { slots[+sv.dataset.sv] = slotOf(); await writeSave(item.id, { slots, pos: stops[at].i, total: canon, picks: { ...picks }, trail: [...trail], max: Math.min(canon - 1, Math.max(maxSeen, at)) }); tabs.sv(); toast("Saved."); } else if (ld) { const x = slots[+ld.dataset.ld]; if (x) { m.close(); restore(x); toast("Loaded."); } } });
    body.addEventListener("input", (e) => { const k = e.target.dataset.p; if (k) { P[k] = +e.target.value; applyPrefs(); saveSettings(); } });
  };
  const onHash = () => { if (!here()) close(); };
  const close = () => { if (closed) return; closed = true; activeDialog?.close(); removeEventListener("hashchange", onHash); clearAuto(); clearInterval(typing); stopVoice(); clearTimeout(saveT); if (!gate && !settings.incognito) writeSave(item.id, { pos: stops[at].i, total: canon, picks: { ...picks }, trail: [...trail], max: Math.min(canon - 1, Math.max(maxSeen, at)), title: item.title, done: ended || saved.done || false }); document.removeEventListener("keydown", keys, true); root.remove(); document.body.style.overflow = ""; if (document.fullscreenElement === root) document.exitFullscreen?.().catch(() => {}); };
  const toggleDialogue = () => {
    const hidden = root.classList.toggle("hideui");
    const restore = q(".vn-restore");
    restore.hidden = !hidden;
    (hidden ? restore : q('[data-a="hide"]')).focus({ preventScroll: true });
  };
  const act = { next: () => skip ? setSkip(false) : next(), menu, journal: openJournal, exit: () => { location.hash = "vn"; }, back, log, auto: () => setAuto(!autoOn), skip: () => setSkip(!skip), voice: () => { voice = !voice; P.voice = voice; saveSettings(); q('[data-a="voice"]').setAttribute("aria-pressed", String(voice)); if (voice) speak(full, B[stops[at].i].w, () => { if (autoOn) auto = setTimeout(next, 350); }); else stopVoice(); }, save: quickSave, hide: toggleDialogue, restart: () => { ended = false; picks = {}; trail = []; show(0); }, nextvn: () => { location.hash = "vn/" + encodeURIComponent(q("#vn-endcard").dataset.next); } };
  root.addEventListener("click", (e) => { if (gate || topModal()) return; const cp = e.target.closest("[data-cp]"); if (cp) { e.stopPropagation(); return choose(+cp.dataset.cp); } const b = e.target.closest("[data-a]"); if (b) { e.stopPropagation(); return act[b.dataset.a]?.(); } if (q("#vn-choice")) return; if (settings.a11y.explicitDialogueControls || (e.target.closest("#vtext") && getSelection()?.toString())) return; if (root.classList.contains("hideui")) return toggleDialogue(); if (e.target.closest("#vn-endcard")) return; if (skip) return setSkip(false); next(); });
  root.addEventListener("wheel", (e) => { if (settings.a11y.explicitDialogueControls || gate || topModal() || ended || q("#vn-choice")) return; const text = q("#vtext"); if (text.contains(e.target) && text.scrollHeight > text.clientHeight) return; const n = Date.now(); if (n - lastWheel < 180) return; lastWheel = n; if (e.deltaY < 0) back(); else next(); }, { passive: true });
  const keys = (e) => {
    if (topModal() || !root.contains(e.target) || e.isComposing || e.metaKey || e.ctrlKey || e.altKey || gate) return; const k = e.key; const stop = () => { e.preventDefault(); e.stopPropagation(); };
    if (k === "Tab") return;
    if (root.classList.contains("hideui") && k !== "Escape") return;
    if (k !== " " && k.length === 1 && settings.a11y.shortcuts === false) return;
    if ((k === "PageDown" || k === "PageUp" || k === " ") && e.target === q("#vtext") && e.target.scrollHeight > e.target.clientHeight) return;
    if (k === " " || k === "Enter" || k === "ArrowRight" || k === "PageDown") { if ((k === " " || k === "Enter") && e.target.closest?.("button, a[href], summary")) return; stop(); if (skip) return setSkip(false); next(); }
    else if (k === "ArrowLeft" || k === "PageUp") { stop(); back(); } else if (k === "Escape" || k === "m" || k === "M") { stop(); menu(); }
    else if (/^[aslvqhfAS LVQHF]$/.test(k) && k !== " ") { stop(); const c = k.toLowerCase(); if (c === "a") act.auto(); if (c === "s") act.skip(); if (c === "l") log(); if (c === "v") act.voice(); if (c === "q") quickSave(); if (c === "h") act.hide(); if (c === "f") { if (document.fullscreenElement) document.exitFullscreen?.(); else root.requestFullscreen?.().catch(() => {}); } }
    else if (/^[1-9]$/.test(k) && q("#vn-choice")) { stop(); q(`[data-key="${k}"]`)?.click(); }
    else if (/^[0-9/?]$/.test(k)) stop();
  };
  document.addEventListener("keydown", keys, true); addEventListener("hashchange", onHash);
  view.innerHTML = CSS;
  const ok = (await kvGet("vnMatureOk", {})) || {};
  const start = () => { gate = false; q("#vn-gate")?.remove(); root.focus({ preventScroll: true }); show(at, { instant: at > 0 }); };
  if (closed || !here()) return close();
  if (item.mature && !ok[item.sid]) { gate = true; setBg(stops[0].bg); q("#vbox").style.visibility = "hidden"; const c = document.createElement("div"); c.className = "vn-card"; c.id = "vn-gate"; c.innerHTML = `<h2 style="font-size:clamp(26px,5vw,44px)">${esc(item.group)}</h2><p>This series is for adults. It includes strong language, violence and adult themes.</p><div style="display:flex;gap:6px;justify-content:center"><button class="vn-b" id="vn-gok" style="background:#e3b04b;color:#1b1d33">Continue</button><button class="vn-b" id="vn-gno">Go back</button></div>`; root.append(c); q("#vn-gok").onclick = (e) => { e.stopPropagation(); ok[item.sid] = true; kvSet("vnMatureOk", ok); q("#vbox").style.visibility = ""; start(); }; q("#vn-gno").onclick = (e) => { e.stopPropagation(); location.hash = "vn"; }; q("#vn-gok").focus(); }
  else start();
  return close;
}

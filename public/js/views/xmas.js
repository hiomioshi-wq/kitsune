// The Winterfest page: daily gift, advent, quests, pets, the Wishing Well, the shop, your tree and Snow Catch.
import { $, $$, esc, toast, today } from "../util.js";
import { settings } from "../store.js";
import { setCrumbs } from "../main.js";
import * as X from "../xmas/core.js";
import { SPECIES, species, RARITY, TREATS, CATALOG, ORNAMENTS, ADVENT, WISH_COST, PITY, ODDS, TREE_SLOTS, forecast } from "../xmas/data.js";
import { SIGNATURE_BEHAVIOURS as REPTILE_BEHAVIOURS } from "../xmas/reptiledata.js";
import { BIRD_BEHAVIOURS, BIRD_IDS } from "../xmas/birddata.js";
import { HOUSES, HOUSE_BY_SLUG, HOUSE_BEHAVIOURS } from "../xmas/houses/index.js";
import { petSvg, eggSvg, treeSvg, ornSwatch, bellIcon, giftSvg, petUrl } from "../xmas/art.js";
import { PET_TRAITS, petVariantName, petVariantOdds } from "../xmas/variants.js";
import { applyXmas } from "../xmas/fx.js";

const SIGNATURE_BEHAVIOURS = { ...REPTILE_BEHAVIOURS, ...BIRD_BEHAVIOURS, ...HOUSE_BEHAVIOURS };
const TABS = [["hub", "Winterfest"], ["advent", "Advent"], ["newyear", "Twelfth Night"], ["quests", "Quests"], ["pets", "Pets"], ["monitors", "Reptile House"], ["birds", "Bird House"], ["houses", "Pet Row"], ["well", "Wishing Well"], ["shop", "Shop"], ["tree", "Tree"], ["snowman", "Snowman"], ["post", "Post Office"], ["carols", "Carol Jukebox"], ["globes", "Snowglobes"], ["bakery", "Cookie Kitchen"], ["rink", "Ice Rink"], ["aurora", "Observatory"], ["exchange", "Gift Exchange"], ["parade", "Pet Parade"], ["bingo", "Bingo"], ["chronicle", "Chronicle"], ["almanac", "Almanac"], ["snowflakes", "Snowflakes"], ["sleighs", "Sleigh Hangar"], ["lanterns", "Lantern Garden"], ["bells", "Bell Choir"], ["wreaths", "Wreath Workshop"], ["sculptures", "Ice Sculptures"], ["tasting", "Cocoa Tasting"], ["gingerbread", "Gingerbread"], ["wheel", "Solstice Wheel"], ["catch", "Snow Catch"], ["frostbound", "Frostbound"], ["arcade", "Arcade"], ["workshop", "Workshop"], ["pass", "Winter Pass"]];
const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const bells = (n) => `<span class="xm-b">${bellIcon(15)}${Number(n).toLocaleString()}</span>`;
const ping = (n) => document.dispatchEvent(new Event("kitsune:" + n));
const bar = (a, b, c = "") => `<span class="xm-bar ${c}"><i style="width:${Math.min(100, (a / b) * 100)}%"></i></span>`;

export async function render(view, _n, params = [], opts = {}) {
  const s = await X.loadXmas();
  if (params[0] === "game" && !opts.embed) { const M = await import("../xmas/games.js"); return M.renderGamePage(view, params[1], X, setCrumbs); }
  const tab = TABS.some(([k]) => k === params[0]) ? params[0] : "hub";
  if (!opts.embed) setCrumbs([["Winterfest", "xmas"], ...(tab === "hub" ? [] : [[TABS.find(([k]) => k === tab)[1], "xmas/" + tab]])]);
  if (!s.starter) { s.starter = true; X.addEgg("c"); if (X.isSeason()) X.grant(40); X.save(); }
  const days = X.daysToXmas();
  view.innerHTML = `<div class="xm${opts.embed ? " xm-embed" : ""}"><header class="xm-hero"><div class="xm-sky" aria-hidden="true">${Array.from({ length: 34 }, (_, i) => `<i style="left:${(i * 37) % 100}%;top:${(i * 53) % 100}%;--d:${(i % 7) * .5}s"></i>`).join("")}</div><div><p class="eyebrow">${X.isSeason() ? "The event runs until January 6" : "Winterfest returns November 15"}</p><h1 class="feature-logo-heading"><img class="feature-logo" width="512" height="222" src="/originals/feature-logos/winterfest.png" alt="Winterfest"></h1><p>${X.isSeason() ? (days > 0 ? `${days} ${days === 1 ? "day" : "days"} until Christmas` : days === 0 ? "Merry Christmas!" : new Date().getMonth() === 0 ? "Happy New Year!" : "Merry Christmas & Happy Holidays!") : "Your pets and prizes are safe until then."}</p></div><div class="xm-wallet"><small>Snowbells</small><strong id="xm-w">${bells(s.bells)}</strong></div></header>
    <nav class="chips xm-tabs" aria-label="Winterfest sections">${TABS.map(([k, l]) => `<a class="chip${k === tab ? " on" : ""}" ${k === tab ? 'aria-current="page"' : ""} href="#xmas${k === "hub" ? "" : "/" + k}">${l}</a>`).join("")}${X.isSeason() && s.opts.on ? `<a class="chip" href="#world/village">Walk the village</a>` : ""}</nav><section id="xm-b"></section><div class="xm-burst" id="xm-burst" aria-hidden="true"></div></div>`;
  const b = $("#xm-b", view), off = [], wallet = () => { $("#xm-w", view).innerHTML = bells(s.bells); };
  off.push(X.onXmas(wallet));
  if (opts.embed) { const nav = (e) => { const a = e.target.closest?.('a[href^="#xmas"]'); if (!a) return; e.preventDefault(); const [, section, sub] = a.getAttribute("href").split("/"); opts.go(section || "hub", sub); }; view.addEventListener("click", nav); off.push(() => view.removeEventListener("click", nav)); }
  const confetti = () => { if (calm()) return; const box = $("#xm-burst", view); if (!box) return; box.innerHTML = Array.from({ length: 34 }, (_, i) => `<i style="left:${50 + (Math.random() - .5) * 60}%;--x:${(Math.random() - .5) * 340}px;--y:${-120 - Math.random() * 240}px;background:${["#e0343e", "#ffd27a", "#3fae6a", "#fff", "#6cc8ff"][i % 5]}"></i>`).join(""); setTimeout(() => { if (box.isConnected) box.innerHTML = ""; }, 1300); };

  function hub() {
    const q = X.todaysQuests(), done = q.filter((x) => x.claimed).length, p = X.activePet(), tiles = [["advent", "Advent calendar", `Door ${Math.min(25, s.advent + (X.adventReady() ? 1 : 0))} of 25${X.adventReady() ? " is ready" : ""}`], ["newyear", "Twelfth Night", `Door ${Math.min(12, (s.nyDoors || 0) + (X.nyReady() ? 1 : 0))} of 12${X.nyReady() ? " is ready" : ""}`], ["quests", "Quests", `${done} of ${q.length} done today`], ["pets", "Pets", `${Object.keys(s.pets).length} of ${SPECIES.length} found${s.eggs.length ? `, ${s.eggs.length} in the nest` : ""}`], ["monitors", "Sunscale Reptile House", "63 reptiles, exact odds & walkable conservatory"], ["birds", "Dawn Aviary Bird House", `${BIRD_IDS.filter((id) => s.pets[id]).length} of ${BIRD_IDS.length} birds, Nest Pods & Dawn Chorus`], ["houses", "Pet Row", `${HOUSES.length} more pet shops: ${HOUSES.reduce((n, h) => n + h.ids.filter((id) => s.pets[id]).length, 0)} of ${HOUSES.reduce((n, h) => n + h.ids.length, 0)} friends found`], ["well", "Wishing Well", `${s.wishes} wishes made`], ["shop", "Shop", "Themes, cursors, eggs, treats"], ["tree", "Your tree", `${Object.keys(s.tree).length} of ${TREE_SLOTS.length} ornaments`], ["snowman", "Snowman Studio", s.snowmanCfg?.name ? `Named ${s.snowmanCfg.name}` : "Build your snowman"], ["post", "Post Office", X.postReady() ? "Ready to send a postcard" : `${(s.postcards || []).length} sent`], ["carols", "Carol Jukebox", X.carolReady() ? "Daily carol reward ready" : "4 carols & bell choir"], ["globes", "Snowglobes", `${(s.globes || ["hollowpine"]).length} of 10 collected`], ["bakery", "Cookie Kitchen", X.bakeReady() ? "Oven is warm today" : `${s.baked || 0} batches baked`], ["rink", "Ice Rink", X.rinkReady() ? "Fresh ice ready" : `${s.skates || 0} routines skated`], ["aurora", "Observatory", `${(s.stars || []).length} of 8 constellations`], ["exchange", "Gift Exchange", X.exchangeReady() ? "Mystery swap ready" : `${s.exchanges || 0} gifts traded`], ["parade", "Pet Parade", X.paradeReady() ? "Parade ready today" : `${s.parades || 0} parades marched`], ["bingo", "Winterfest Bingo", "4×4 card with Snowbell lines"], ["chronicle", "Winterfest Chronicle", `${Object.keys(s.chClaimed || {}).length} of 10 chapters read`], ["almanac", "Winterfest Almanac", "Your season progress & records"], ["snowflakes", "Snowflake Lab", `${(s.flakes || []).length} crystals saved`], ["sleighs", "Sleigh Hangar", s.sleighCfg?.name ? `${s.sleighCfg.name}` : "Tune your winter sleigh"], ["lanterns", "Lantern Garden", `${(s.lanterns || []).length} wishes released`], ["bells", "Bell Choir Studio", `${(s.bellChoirs || []).length} chimes saved`], ["wreaths", "Wreath Workshop", `${(s.wreaths || []).length} wreaths crafted`], ["sculptures", "Ice Sculpture Park", `${(s.sculpts || []).length} sculptures carved`], ["tasting", "Cocoa Tasting Room", `${(s.tastings || []).length} flights logged`], ["gingerbread", "Gingerbread Village", `${(s.gingerbreads || []).length} cottages built`], ["wheel", "Solstice Wheel", X.wheelReady() ? "Daily spin ready" : `${s.wheelSpins || 0} spins`], ["catch", "Snow Catch", `${Math.max(0, 5 - s.plays)} rewarded plays left`], ["frostbound", "Frostbound", "16-act roguelike campaign"], ["arcade", "Arcade", "68 minigames"], ["workshop", "Santa's Workshop", "Build toys, fill orders"], ["pass", "Winter Pass", "600 free tiers"]];
    const yest = new Date(); yest.setDate(yest.getDate() - 1);
    const nextDay = s.lastGift === today(yest) ? s.streak + 1 : 1;
    b.innerHTML = `${X.isSeason() && s.opts.on ? `<article class="xm-card xm-villagecard"><div><h2>Winterfest Village</h2><p class="muted">The arcade, workshop, well, shop, advent house and pet lodge are real places on the east side of Hollow Pine. Bracken the reindeer is waiting there too.</p><a class="btn btn-accent" href="#world/village">Walk to the village</a></div></article>` : ""}<div class="xm-hubtop"><article class="xm-card xm-gift"><div class="xm-giftart">${giftSvg()}</div><div><h2>Daily gift</h2><p class="muted">${X.giftReady() ? `Day ${nextDay}. Come back every day and it grows.` : `Collected. Your streak is ${s.streak} ${s.streak === 1 ? "day" : "days"}.`}</p><button class="btn btn-accent" type="button" id="xm-gift" ${X.giftReady() && X.isSeason() ? "" : "disabled"}>${X.giftReady() ? "Open today's gift" : "Back tomorrow"}</button></div></article>
      <article class="xm-card xm-mate">${p ? `<div class="xm-mini">${petSvg(p.sp, X.petStage(X.petLevel(p).level), "happy", { variant: p.variant })}</div><div><h2>${esc(p.name)}</h2><p class="muted">Level ${X.petLevel(p).level}. Earning you +${X.petBonus()}% Snowbells.</p><a class="btn" href="#xmas/pets">Visit</a></div>` : `<div class="xm-mini">${eggSvg("c", s.eggs[0] ? s.eggs[0].have / s.eggs[0].need : 0)}</div><div><h2>Your first egg</h2><p class="muted">Reading keeps eggs warm until they hatch.</p><a class="btn" href="#xmas/pets">Go to the nest</a></div>`}</article>
      <article class="xm-card"><div><h2>Festival Cocoa & Forecast</h2><p class="muted">${esc(forecast())}</p><button class="btn btn-accent" type="button" id="xm-cocoa" ${X.cocoaReady() ? "" : "disabled"}>${X.cocoaReady() ? "Brew daily drink (+5 egg warmth)" : "Brewed today"}</button></div></article></div>
      <div class="xm-tiles">${tiles.map(([k, t, d]) => `<a class="xm-tile" href="#xmas/${k}"><strong>${t}</strong><span>${d}</span></a>`).join("")}</div>
      <h2 class="h3" style="margin-top:20px">How to earn Snowbells</h2><ul class="xm-how"><li><b>Read.</b> Pages and minutes pay out, up to 300 a day.</li><li><b>Quests, doors and goals.</b> New quests every day.</li><li><b>Kitsune World.</b> Find 25 hidden presents and catch fish.</li><li><b>Arcade and Workshop.</b> Play games, build toys and fill the elves' orders.</li><li><b>Presents</b> sometimes appear while you browse the app.</li></ul><p class="hint">Snowbells are only for fun. They can't be bought and there's nothing to pay for.</p>`;
    const wk = $("#xm-walk", b); if (wk) wk.onclick = () => opts.travel();
    const g = $("#xm-gift", b); if (g) g.onclick = () => { const n = X.dailyGift(); if (n) { toast(`+${n} Snowbells and a cookie`); ping("done"); confetti(); hub(); } };
    const cc = $("#xm-cocoa", b); if (cc) cc.onclick = () => { const d = X.dailyCocoa(); if (d) { toast(`Brewed ${d}! Your eggs are warmer.`); ping("done"); confetti(); hub(); } };
  }
  function advent() {
    b.innerHTML = `<p class="muted">One door a day, in your own time. Miss a day and the next door simply waits for you.</p><div class="xm-advent">${ADVENT.map((r, i) => { const open = i < s.advent, next = i === s.advent && X.adventReady(); return `<button type="button" class="${open ? "open" : next ? "next" : ""}" ${next ? `id="xm-door"` : "disabled"} aria-label="Door ${i + 1}${open ? ", opened" : next ? ", ready to open" : ", locked"}"><b>${i + 1}</b>${open ? `<small>${r.egg ? "Egg" : r.item ? "Prize" : "Gift"}</small>` : ""}</button>`; }).join("")}</div><p id="xm-doorres" class="xm-res" aria-live="polite"></p>`;
    const d = $("#xm-door", b); if (d) d.onclick = () => { const t = X.openDoor(); if (!t) return; ping("done"); confetti(); advent(); $("#xm-doorres", b).textContent = `Inside: ${t}`; };
  }
  function quests() {
    const row = (q, kind) => `<li class="${q.claimed ? "done" : ""}"><div><strong>${esc(q.label)}</strong>${bar(q.have, q.need)}<small>${q.have.toLocaleString()} / ${q.need.toLocaleString()}</small></div><button class="btn btn-sm ${!q.claimed && q.have >= q.need ? "btn-accent" : ""}" type="button" data-${kind}="${q.k}" ${q.claimed || q.have < q.need ? "disabled" : ""}>${q.claimed ? "Claimed" : `Claim ${q.reward}`}</button></li>`;
    b.innerHTML = `<h2 class="h3">Today's quests</h2><ul class="xm-q">${X.todaysQuests().map((q) => row(q, "q")).join("")}</ul><h2 class="h3" style="margin-top:20px">Season goals</h2><ul class="xm-q">${X.goalList().map((q) => row(q, "g")).join("")}</ul>`;
    $$("[data-q]", b).forEach((x) => (x.onclick = () => { if (X.claimQuest(x.dataset.q)) { confetti(); quests(); } }));
    $$("[data-g]", b).forEach((x) => (x.onclick = () => { if (X.claimGoal(x.dataset.g)) { confetti(); quests(); } }));
  }
  function pets(sel, preview = {}) {
    const mine = Object.values(s.pets); sel = sel && s.pets[sel] ? sel : s.active || mine[0]?.sp || Object.keys(s.pets)[0]; const p = sel ? s.pets[sel] : null, L = p ? X.petLevel(p) : null, sp = p ? species(p.sp || sel) : null;
    const baseMood = p ? (p.hunger < 28 ? "sad" : p.joy > 88 ? "love" : "happy") : "happy";
    let curMood = preview.mood || baseMood, curAct = preview.act || "";
    const coats = p ? Object.keys(p.variants || {}).map(Number).sort((a, b) => a - b) : [];
    const odds = p ? petVariantOdds(p.sp) : [];
    const coatPicker = p ? `<details ${coats.length ? "open" : ""}><summary>Variant coats · ${coats.length}/15</summary>
      <p class="hint">Wild catch odds for this species. Each trait rolls independently.</p>
      <div class="chips">${PET_TRAITS.map(({ name, color }, i) => `<span class="pill" style="color:${color}">${name} ${(odds[i] * 100).toFixed(2)}%</span>`).join("")}</div>
      ${coats.length ? `<label>Appearance <select class="field" data-variant>
        <option value="0">Standard</option>${coats.map((mask) => `<option value="${mask}" ${p.variant === mask ? "selected" : ""}>${petVariantName(mask)} (×${p.variants[mask]})</option>`).join("")}
      </select></label>` : ""}</details>` : "";
    const sig = p ? SIGNATURE_BEHAVIOURS[p.sp] : null, isCham = p && (p.sp === "pantherchameleon" || p.sp === "veiledchameleon");
    const sigBtnLabel = !sig ? "" : p.sp === "leaftailgecko" ? (curAct === "camo" ? "🍂 Reveal Gecko" : curAct === "signature" ? "Calm" : sig.btn) : curAct === "signature" ? "Reset Pose" : sig.btn;
    b.innerHTML = `${s.eggs.length ? `<h2 class="h3">The nest</h2><div class="xm-eggs">${s.eggs.map((e) => { const r = (e.have || 0) / (e.need || 35), er = RARITY[e.rar] || RARITY.r; return `<article><div class="xm-egg ${r >= 1 ? "wob" : ""}">${eggSvg(e.rar || "r", r)}</div><small style="color:${er[1]}">${er[0]}</small>${bar(e.have || 0, e.need || 35)}${r >= 1 ? `<button class="btn btn-accent btn-sm" type="button" data-h="${e.id}">Hatch!</button>` : `<button class="btn btn-sm" type="button" data-w="${e.id}" ${s.treats.cocoa ? "" : "disabled"} title="Uses a hot cocoa">Warm with cocoa</button>`}</article>`; }).join("")}</div><p class="hint">Every page or minute you read warms all your eggs. Each egg has an independent 1 in ${X.EGG_ULTRA_CHASE_ODDS.toLocaleString()} chance to hatch the Wishstar Kitsune, regardless of shell tier.</p>` : ""}
      ${p && sp ? `<article class="xm-card xm-petcard"><button class="xm-big" type="button" id="xm-pat" aria-label="Pet ${esc(p.name)}">${petSvg(p.sp || sel, X.petStage(L.level), curMood, { act: curAct, variant: p.variant })}<span id="xm-heart"></span></button><div class="xm-pinfo"><input class="field" id="xm-name" value="${esc(p.name || sp[1])}" maxlength="18" aria-label="Pet name"><p><span class="pill" style="color:${RARITY[sp[2]][1]}">${RARITY[sp[2]][0]}</span> ${esc(sp[1])} · Level ${L.level}${L.level >= 20 ? " (max)" : ""}</p><p class="muted">${esc(sp[8])}</p>${coatPicker}${sig ? `<p class="muted" style="font-size:12px">🎭 <strong>${esc(sig.tag)}:</strong> ${esc(sig.desc)}</p>` : ""}<label>Full ${bar(p.hunger, 100, "h")}</label><label>Happy ${bar(p.joy, 100, "j")}</label><label>Growth ${bar(L.into, L.need)}</label><div class="xm-treats">${Object.entries(TREATS).map(([k, t]) => `<button class="btn btn-sm" type="button" data-f="${k}" ${s.treats[k] ? "" : "disabled"}>${t[0]} × ${s.treats[k] || 0}</button>`).join("")}</div><div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:8px">${s.active === (p.sp || sel) ? `<span class="pill">Your companion</span>` : `<button class="btn btn-accent btn-sm" type="button" id="xm-act">Make companion</button>`}${sig ? `<button class="btn btn-accent btn-sm" type="button" id="xm-sig">🎭 ${esc(sigBtnLabel)}</button>` : ""}<a class="btn btn-sm" href="#xmas/catch">Play Snow Catch</a></div>${isCham ? `<div class="chips" style="margin-top:8px">${[["happy", "Calm"], ["love", "Fired-Up ♥"], ["sleepy", "Sleepy"], ["sad", "Stressed"], ["shift", "Live Shift"]].map(([mk, ml]) => `<button type="button" class="chip${(mk === "shift" ? curAct === "signature" : !curAct && curMood === mk) ? " on" : ""}" data-chmood="${mk}">${ml}</button>`).join("")}</div>` : ""}<p class="hint">Grows at level 5 and level 12. A happy, fed pet earns its full Snowbell bonus. Pets never get ill or run away.</p></div></article>` : ""}
      <h2 class="h3" style="margin-top:18px">Collection ${mine.length}/${SPECIES.length}</h2><div class="xm-dex">${SPECIES.map((x) => { const o = s.pets[x[0]]; return o ? `<button type="button" data-p="${x[0]}" class="${x[0] === sel ? "on" : ""}">${petSvg(x[0], X.petStage(X.petLevel(o).level), "happy", { variant: o.variant })}<small>${esc(o.name)}</small></button>` : `<div class="unk" title="${RARITY[x[2]][0]}"><span style="border-color:${RARITY[x[2]][1]}">?</span><small>${RARITY[x[2]][0]}</small></div>`; }).join("")}</div>`;
    $$("[data-h]", b).forEach((x) => (x.onclick = () => { const r = X.hatch(x.dataset.h); if (!r) return; ping("done"); confetti(); toast(r.dupe ? `Another ${species(r.sp)[1]}! It left you ${r.refund} Snowbells.` : `${species(r.sp)[1]} hatched!`); applyXmas(); pets(r.sp); }));
    $$("[data-w]", b).forEach((x) => (x.onclick = () => { if (!s.treats.cocoa) return; s.treats.cocoa--; const e = s.eggs.find((q) => q.id === x.dataset.w); e.have = Math.min(e.need, e.have + 10); X.save(); pets(sel); }));
    $$("[data-p]", b).forEach((x) => (x.onclick = () => pets(x.dataset.p)));
    if (!s.eggs.length) {
      const hint = document.createElement("p");
      hint.className = "hint";
      hint.textContent = `Any egg has an independent 1 in ${X.EGG_ULTRA_CHASE_ODDS.toLocaleString()} chance to hatch the Wishstar Kitsune.`;
      b.prepend(hint);
    }
    if (!p) return;
    const coatSelect = $("[data-variant]", b);
    if (coatSelect) coatSelect.onchange = () => {
      p.variant = Number(coatSelect.value);
      X.save();
      pets(sel, { mood: curMood, act: curAct });
      $("[data-variant]", b)?.focus();
    };
    $("#xm-pat", b).onclick = () => { if (X.pat(p.sp)) { const h = $("#xm-heart", b); h.textContent = "♥"; h.className = ""; void h.offsetWidth; h.className = "pop"; ping("blip"); } };
    const sigBtn = $("#xm-sig", b);
    if (sigBtn) {
      sigBtn.onclick = () => {
        const nextAct = p.sp === "leaftailgecko" ? (curAct === "" ? "camo" : curAct === "camo" ? "signature" : "") : (curAct === "signature" ? "" : "signature");
        ping("choice");
        pets(sel, { mood: curMood, act: nextAct });
      };
    }
    $$("[data-chmood]", b).forEach((btn) => {
      btn.onclick = () => {
        const mk = btn.dataset.chmood;
        ping("blip");
        pets(sel, mk === "shift" ? { mood: baseMood, act: "signature" } : { mood: mk, act: "" });
      };
    });
    $("#xm-name", b).onchange = (e) => { p.name = e.target.value.trim().slice(0, 18) || sp[1]; X.save(); pets(sel); };
    $$("[data-f]", b).forEach((x) => (x.onclick = () => { if (X.feed(p.sp, x.dataset.f)) { ping("choice"); pets(sel); } }));
    const act = $("#xm-act", b); if (act) act.onclick = () => { s.active = p.sp; X.save(); applyXmas(); pets(sel); };
  }
  function well(results) {
    const can1 = s.bells >= WISH_COST && X.isSeason(), can10 = s.bells >= WISH_COST * 9 && X.isSeason();
    b.innerHTML = `<div class="xm-wellgrid"><div class="xm-well" id="xm-well"><svg viewBox="0 0 320 320" aria-hidden="true"><path d="M60 118L160 34L260 118Z" fill="#7a3f2c" stroke="#3e2118" stroke-width="5"/><path d="M60 118L160 34L260 118" fill="none" stroke="#fff" stroke-width="7" stroke-dasharray="1 10" stroke-linecap="round"/><rect x="82" y="118" width="11" height="102" fill="#6a4528"/><rect x="227" y="118" width="11" height="102" fill="#6a4528"/><rect x="88" y="134" width="144" height="9" fill="#8a6038"/><path d="M160 143v48" stroke="#c9b58a" stroke-width="3"/><path d="M149 191h22l-3 20h-16Z" fill="#8a6038"/><ellipse cx="160" cy="228" rx="104" ry="30" fill="#14315a"/><ellipse class="xm-rip" cx="160" cy="228" rx="30" ry="9" fill="none" stroke="#9fdcff" stroke-width="3"/><ellipse class="xm-rip r2" cx="160" cy="228" rx="30" ry="9" fill="none" stroke="#9fdcff" stroke-width="2"/><path d="M56 228V272C56 296 264 296 264 272V228C264 262 56 262 56 228Z" fill="#8f94a8" stroke="#4c5066" stroke-width="4"/><path d="M76 252v24M110 262v26M150 266v28M190 265v28M228 258v26M58 262q50 20 100 22t104 -22" stroke="#5e6278" stroke-width="3" fill="none"/><ellipse cx="160" cy="226" rx="106" ry="32" fill="none" stroke="#eef2fa" stroke-width="7"/></svg><i class="xm-coin"></i></div>
      <div><h2 class="h3" style="margin-top:0">Make a wish</h2><input class="field" id="xm-wt" maxlength="120" placeholder="What do you wish for? (optional, stays on this device)" aria-label="Your wish"><div class="xm-wbtns"><button class="btn btn-accent" type="button" id="xm-w1" ${can1 ? "" : "disabled"}>1 wish · ${WISH_COST}</button><button class="btn btn-accent" type="button" id="xm-w10" ${can10 ? "" : "disabled"}>10 wishes · ${WISH_COST * 9}</button></div><p class="hint">Guaranteed Legendary within ${PITY - s.pity} ${PITY - s.pity === 1 ? "wish" : "wishes"}. Wishes only ever use Snowbells.</p><div id="xm-wres" aria-live="polite">${(results || []).map((r) => `<div class="xm-wr t-${r.tier.toLowerCase()}"><b>${r.tier}</b><span>${esc(r.text)}</span></div>`).join("")}</div><details><summary>The odds</summary><table class="xm-odds">${ODDS.map(([t, o, d]) => `<tr><th>${t}</th><td>${o}%</td><td>${d}</td></tr>`).join("")}</table></details>${s.jar.length ? `<details><summary>Your wish jar (${s.jar.length})</summary><ul class="xm-jar">${s.jar.map((j) => `<li>${esc(j.t)} <small class="muted">${esc(j.at)}</small></li>`).join("")}</ul></details>` : ""}</div></div>`;
    const go = (n) => { const box = $("#xm-well", b), text = $("#xm-wt", b).value; box.classList.remove("toss"); void box.offsetWidth; box.classList.add("toss"); $$(".xm-wbtns button", b).forEach((x) => (x.disabled = true)); setTimeout(() => { if (!b.isConnected) return; const r = X.wish(n, text); if (!r) return well(); ping("done"); if (r.some((x) => /Epic|Legendary/.test(x.tier))) confetti(); well(r); }, calm() ? 0 : 720); };
    $("#xm-w1", b).onclick = () => go(1); $("#xm-w10", b).onclick = () => go(10);
  }
  function shop(sec = "treats") {
    const secs = [["treats", "Treats"], ["egg", "Eggs"], ["ornaments", "Ornaments"], ["theme", "Themes"], ["cursor", "Cursors"], ["wallpaper", "Wallpapers"], ["sound", "Sounds"], ["world", "For World"]];
    const card = (art, name, buy) => `<article>${art}<strong>${esc(name)}</strong>${buy}</article>`, list = CATALOG.filter((x) => (sec === "world" ? x[1].startsWith("world") : x[1] === sec) && (x[5] !== "well" || s.owned.includes(x[0])));
    const swatch = (x) => x[1] === "egg" ? `<div class="xm-art">${eggSvg(x[4])}</div>` : x[1] === "theme" ? `<div class="xm-art xm-th" style="background:${x[4].bg};color:${x[4].ink}"><i style="background:${x[4].surface}"></i><b style="background:${x[4].accent}"></b></div>` : `<div class="xm-art xm-ico">${giftSvg(["#e0343e", "#3fae6a", "#3f8fe0", "#9a5be0"][x[0].length % 4])}</div>`;
    const buyBtn = (x) => { const own = s.owned.includes(x[0]), stack = x[1] === "egg" || x[1] === "worldfurn"; if (own && !stack) return ["theme", "cursor", "wallpaper", "sound"].includes(x[1]) ? (X.equipped(x[0]) ? `<span class="pill">In use</span>` : `<button class="btn btn-sm" type="button" data-e="${x[0]}">Use</button>`) : `<span class="pill">Owned</span>`; return `<button class="btn btn-sm btn-accent" type="button" data-b="${x[0]}" ${s.bells < x[3] || !X.isSeason() ? "disabled" : ""}>${bellIcon(13)} ${x[3]}</button>`; };
    const body = sec === "treats" ? Object.entries(TREATS).map(([k, t]) => card(`<div class="xm-art xm-treat" style="background:${t[4]}"></div>`, `${t[0]} (have ${s.treats[k] || 0})`, `<button class="btn btn-sm btn-accent" type="button" data-t="${k}" ${s.bells < t[1] ? "disabled" : ""}>${bellIcon(13)} ${t[1]}</button>`)).join("") : sec === "ornaments" ? ORNAMENTS.map((o) => card(`<div class="xm-art">${ornSwatch(o)}</div>`, `${o[1]} (have ${s.orn[o[0]] || 0})`, `<button class="btn btn-sm btn-accent" type="button" data-o="${o[0]}" ${s.bells < o[3] ? "disabled" : ""}>${bellIcon(13)} ${o[3]}</button>`)).join("") : list.map((x) => card(swatch(x), x[2], buyBtn(x))).join("");
    b.innerHTML = `<div class="chips">${secs.map(([k, l]) => `<button class="chip${k === sec ? " on" : ""}" type="button" data-s="${k}">${l}</button>`).join("")}</div><div class="xm-goods">${body}</div>${sec === "world" ? `<p class="hint">World hats and furniture land in Foxfire Goods and your house in Kitsune World.</p>` : ""}${!X.isSeason() ? `<p class="hint">The shop opens again on November 15.</p>` : ""}`;
    $$("[data-s]", b).forEach((x) => (x.onclick = () => shop(x.dataset.s)));
    $$("[data-t]", b).forEach((x) => (x.onclick = () => { if (X.buyTreat(x.dataset.t)) { ping("choice"); shop(sec); } }));
    $$("[data-o]", b).forEach((x) => (x.onclick = () => { if (X.buyOrn(x.dataset.o)) { ping("choice"); shop(sec); } }));
    $$("[data-b]", b).forEach((x) => (x.onclick = () => { const it = CATALOG.find((c) => c[0] === x.dataset.b); if (X.buy(x.dataset.b)) { toast(it[1] === "egg" ? "It's in your nest." : `${it[2]} is yours.`); shop(sec); } }));
    $$("[data-e]", b).forEach((x) => (x.onclick = () => { X.equip(x.dataset.e); setTimeout(() => shop(sec), 120); }));
  }
  function tree(pick) {
    const have = ORNAMENTS.filter((o) => s.orn[o[0]]), used = (id) => Object.values(s.tree).filter((v) => v === id).length; pick = pick || have.find((o) => used(o[0]) < s.orn[o[0]])?.[0] || have[0]?.[0];
    b.innerHTML = `<div class="xm-treegrid"><div class="xm-tree" id="xm-tree">${treeSvg(s.tree)}</div><div><h2 class="h3" style="margin-top:0">Decorate your tree</h2><p class="muted">Pick an ornament, then click a spot. Click one on the tree to take it down. Fill all ${TREE_SLOTS.length} and the star lights up.</p><div class="xm-orns">${have.map((o) => `<button type="button" class="${o[0] === pick ? "on" : ""}" data-pick="${o[0]}" title="${esc(o[1])}">${ornSwatch(o)}<small>${s.orn[o[0]] - used(o[0])}</small></button>`).join("")}</div><a class="btn" href="#xmas/shop">Get more</a></div></div>`;
    $$("[data-pick]", b).forEach((x) => (x.onclick = () => tree(x.dataset.pick)));
    const hit = (g) => { const i = g.dataset.slot; if (s.tree[i]) X.hangOrn(i, null); else if (!pick || !X.hangOrn(i, pick)) return toast("You've hung all of those."); ping("choice"); tree(pick); };
    $$("[data-slot]", b).forEach((g) => { g.addEventListener("click", () => hit(g)); g.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); hit(g); } }); });
  }
  function snowman() {
    s.snowmanCfg ||= { name: "Frosty", hat: "top", scarf: "#e0343e", nose: "carrot", bg: "#16264a" };
    const cfg = s.snowmanCfg;
    const hats = { top: `<rect x="108" y="42" width="44" height="30" rx="3" fill="#23233a"/><rect x="96" y="68" width="68" height="7" rx="3" fill="#23233a"/><rect x="108" y="61" width="44" height="6" fill="${cfg.scarf}"/>`, santa: `<path d="M104 72Q120 34 156 46Q162 56 154 72Z" fill="#d3312f"/><rect x="98" y="68" width="62" height="10" rx="5" fill="#fff"/><circle cx="158" cy="48" r="7" fill="#fff"/>`, crown: `<path d="M106 72L102 46L118 58L130 42L142 58L158 46L154 72Z" fill="#ffd84d" stroke="#a8761a" stroke-width="2"/>`, beanie: `<path d="M102 72C102 46 158 46 158 72Z" fill="#3f8fe0"/><rect x="98" y="66" width="64" height="10" rx="4" fill="#fff"/><circle cx="130" cy="46" r="7" fill="#fff"/>`, none: "" };
    const noses = { carrot: `<path d="M130 96l24 5-24 5Z" fill="#f2892e"/>`, icicle: `<path d="M130 96l22 4-22 4Z" fill="#9fe8ff"/>`, button: `<circle cx="130" cy="100" r="5" fill="#e0343e"/>` };
    const svg = `<svg viewBox="0 0 260 280" role="img" aria-label="${esc(cfg.name)} the snowman" style="width:100%;max-width:280px;border-radius:14px;background:${cfg.bg}"><circle cx="40" cy="36" r="2" fill="#fff"/><circle cx="210" cy="44" r="2.5" fill="#fff"/><circle cx="80" cy="70" r="1.5" fill="#fff"/><circle cx="220" cy="110" r="2" fill="#fff"/><ellipse cx="130" cy="262" rx="110" ry="16" fill="#eef4fa"/><circle cx="130" cy="208" r="52" fill="#fff" stroke="#cfe0ec" stroke-width="3"/><circle cx="130" cy="144" r="38" fill="#fff" stroke="#cfe0ec" stroke-width="3"/><circle cx="130" cy="96" r="28" fill="#fff" stroke="#cfe0ec" stroke-width="3"/><circle cx="120" cy="90" r="3.5" fill="#1b1d33"/><circle cx="140" cy="90" r="3.5" fill="#1b1d33"/><circle cx="130" cy="140" r="4" fill="#1b1d33"/><circle cx="130" cy="158" r="4" fill="#1b1d33"/><path d="M102 116Q130 130 158 116L160 126Q130 140 100 126Z" fill="${cfg.scarf}"/><path d="M142 124l12 34-12-3-6-22Z" fill="${cfg.scarf}"/><path d="M94 146L60 124M166 146L200 124" stroke="#6a4528" stroke-width="5" stroke-linecap="round"/>${noses[cfg.nose] || noses.carrot}${hats[cfg.hat] || ""}</svg>`;
    b.innerHTML = `<div class="xm-treegrid"><div style="justify-self:center">${svg}</div><div><h2 class="h3" style="margin-top:0">Snowman Studio</h2><p class="muted">Build your own Winterfest snowman. Admire it once a day for Snowbells and Frost shards.</p><label style="display:block;margin-bottom:8px">Name <input class="field" id="sm-name" maxlength="20" value="${esc(cfg.name)}"></label><p class="hint" style="margin:6px 0 4px">Hat</p><div class="chips">${[["top", "Top hat"], ["santa", "Santa"], ["crown", "Crown"], ["beanie", "Beanie"], ["none", "None"]].map(([k, l]) => `<button type="button" class="chip${cfg.hat === k ? " on" : ""}" data-smh="${k}">${l}</button>`).join("")}</div><p class="hint" style="margin:8px 0 4px">Scarf</p><div class="chips">${[["#e0343e", "Crimson"], ["#3fae6a", "Evergreen"], ["#ffd84d", "Gold"], ["#5cf0c0", "Aurora"], ["#9a5be0", "Plum"]].map(([k, l]) => `<button type="button" class="chip${cfg.scarf === k ? " on" : ""}" data-sms="${k}">${l}</button>`).join("")}</div><p class="hint" style="margin:8px 0 4px">Nose & Sky</p><div class="chips">${[["carrot", "Carrot"], ["icicle", "Icicle"], ["button", "Button"]].map(([k, l]) => `<button type="button" class="chip${cfg.nose === k ? " on" : ""}" data-smn="${k}">${l}</button>`).join("")}${[["#16264a", "Night"], ["#0c2838", "Glacier"], ["#2a183b", "Twilight"], ["#341818", "Hearth"]].map(([k, l]) => `<button type="button" class="chip${cfg.bg === k ? " on" : ""}" data-smb="${k}">${l}</button>`).join("")}</div><div style="margin-top:12px"><button class="btn btn-accent" type="button" id="sm-cheer" ${X.snowmanReady() ? "" : "disabled"}>${X.snowmanReady() ? "Admire & Cheer (+15 Snowbells, +2 Frost)" : "Cheered today"}</button></div></div></div>`;
    $("#sm-name", b).onchange = (e) => { cfg.name = e.target.value.trim().slice(0, 20) || "Frosty"; X.save(); snowman(); };
    $$("[data-smh]", b).forEach((x) => (x.onclick = () => { cfg.hat = x.dataset.smh; X.save(); ping("choice"); snowman(); }));
    $$("[data-sms]", b).forEach((x) => (x.onclick = () => { cfg.scarf = x.dataset.sms; X.save(); ping("choice"); snowman(); }));
    $$("[data-smn]", b).forEach((x) => (x.onclick = () => { cfg.nose = x.dataset.smn; X.save(); ping("choice"); snowman(); }));
    $$("[data-smb]", b).forEach((x) => (x.onclick = () => { cfg.bg = x.dataset.smb; X.save(); ping("choice"); snowman(); }));
    $("#sm-cheer", b).onclick = async () => { if (X.admireSnowman()) { const M = await import("../xmas/more.js"); M.addMats("frost", 2); toast(`${cfg.name} cheered! +15 Snowbells & +2 Frost shards`); ping("done"); confetti(); snowman(); } };
  }
  function post() {
    const PALS = [["Bracken", "Thank you for the warm note! The sleigh bells sound extra bright tonight."], ["Juniper the elf", "Got your postcard at the workshop! Sending back a handful of pine shavings and stardust."], ["Pip", "I pinned your card right above the cocoa kettle. Stay cozy!"], ["Tansy", "What a lovely Winterfest letter! Here's a little something for your craft bench."], ["Nutmeg", "The snowdrifts are deep, but your postcard arrived right on time!"]];
    const log = s.postcards || [];
    b.innerHTML = `<div class="xm-card" style="display:grid;gap:10px"><div><h2 style="margin-top:0">Winterfest Post Office</h2><p class="muted">Send one Winterfest postcard a day to a Hollow Pine friend for <b>+15 Snowbells</b> and <b>+2 Workshop materials</b>.</p></div><form id="xp-form" style="display:grid;gap:8px;max-width:460px"><label>To <select class="field" id="xp-to">${PALS.map(([n]) => `<option value="${esc(n)}">${esc(n)}</option>`).join("")}</select></label><label>Message <input class="field" id="xp-msg" maxlength="140" placeholder="Happy Winterfest from Hollow Pine!"></label><div><button class="btn btn-accent" type="submit" ${X.postReady() ? "" : "disabled"}>${X.postReady() ? "Send postcard (+15 Snowbells, +2 mats)" : "Sent today — back tomorrow"}</button></div></form><p id="xp-res" class="xm-res" aria-live="polite"></p></div>${log.length ? `<h3 class="h3" style="margin-top:16px">Sent postcards (${log.length})</h3><ul class="xm-jar">${log.map((c) => `<li><strong>To ${esc(c.to)}:</strong> ${esc(c.msg)} <small class="muted">${esc(c.at)}</small></li>`).join("")}</ul>` : ""}`;
    $("#xp-form", b).onsubmit = async (e) => {
      e.preventDefault();
      const to = $("#xp-to", b).value, msg = $("#xp-msg", b).value;
      if (!X.sendPostcard(to, msg)) return;
      const M = await import("../xmas/more.js");
      const mats = Object.keys(M.MATS), mk = mats[Math.floor(Math.random() * mats.length)];
      M.addMats(mk, 2);
      const reply = PALS.find(([n]) => n === to)?.[1] || "Happy Winterfest!";
      ping("done"); confetti(); post();
      const res = $("#xp-res", b); if (res) res.textContent = `${to} replied: "${reply}" (+15 Snowbells, +2 ${M.MATS[mk][0]})`;
    };
  }
  function carols() {
    const SONGS = [
      ["jingle", "Jingle Bells", [[659, .2], [659, .2], [659, .4], [659, .2], [659, .2], [659, .4], [659, .2], [784, .2], [523, .2], [587, .2], [659, .6]]],
      ["deck", "Deck the Halls", [[784, .3], [698, .15], [659, .25], [587, .25], [523, .25], [587, .25], [659, .25], [523, .25], [587, .15], [659, .15], [698, .15], [587, .15], [659, .3], [587, .15], [523, .3]]],
      ["silent", "Silent Night", [[392, .4], [440, .2], [392, .3], [330, .6], [392, .4], [440, .2], [392, .3], [330, .6]]],
      ["wish", "We Wish You a Merry Christmas", [[392, .25], [523, .25], [523, .15], [587, .15], [523, .15], [494, .15], [440, .25], [440, .25], [440, .25], [587, .25], [587, .15], [659, .15], [587, .15], [523, .15], [494, .25], [392, .25]]],
    ];
    const BELLS = [["C5", 523], ["D5", 587], ["E5", 659], ["G5", 784], ["A5", 880]];
    let timers = [], ctx = null;
    const stopAll = () => { timers.forEach(clearTimeout); timers = []; };
    off.push(stopAll);
    const note = (f, d = .25) => { try { ctx ||= new (window.AudioContext || window.webkitAudioContext)(); const o = ctx.createOscillator(), g = ctx.createGain(); o.type = "triangle"; o.frequency.value = f; g.gain.setValueAtTime(.07, ctx.currentTime); g.gain.exponentialRampToValueAtTime(.001, ctx.currentTime + d + .08); o.connect(g).connect(ctx.destination); o.start(); o.stop(ctx.currentTime + d + .1); } catch {} };
    b.innerHTML = `<div class="xm-card" style="display:grid;gap:12px"><div><h2 style="margin-top:0">Carol Jukebox &amp; Bell Choir</h2><p class="muted">Play a festive tune or ring the sleigh bells yourself. Playing a carol once a day grants <b>+15 Snowbells</b> and <b>+10 pet joy</b>.</p></div><div class="chips">${SONGS.map(([id, name]) => `<button type="button" class="btn btn-sm btn-accent" data-song="${id}">♪ ${esc(name)}</button>`).join("")}<button type="button" class="btn btn-sm" id="xc-stop">Stop</button></div><div><p class="hint" style="margin:0 0 6px">Bell Choir</p><div class="chips">${BELLS.map(([lbl, f]) => `<button type="button" class="chip" data-bell="${f}">🔔 ${lbl}</button>`).join("")}</div></div><p id="xc-res" class="xm-res" aria-live="polite">${X.carolReady() ? "Daily carol reward is ready!" : "Played today's carol — ring freely for fun."}</p></div>`;
    $$("[data-song]", b).forEach((btn) => (btn.onclick = () => {
      stopAll();
      const sng = SONGS.find(([id]) => id === btn.dataset.song);
      if (!sng) return;
      let t = 0;
      for (const [f, d] of sng[2]) { timers.push(setTimeout(() => note(f, d), t * 1000)); t += d + .05; }
      const got = X.playCarolReward();
      const res = $("#xc-res", b);
      if (got) { ping("done"); confetti(); if (res) res.textContent = `Playing ${sng[1]}! +15 Snowbells & +10 pet joy.`; }
      else if (res) res.textContent = `Playing ${sng[1]}…`;
    }));
    $("#xc-stop", b).onclick = () => { stopAll(); const res = $("#xc-res", b); if (res) res.textContent = "Stopped."; };
    $$("[data-bell]", b).forEach((btn) => (btn.onclick = () => note(+btn.dataset.bell, .35)));
  }
  function globes() {
    const LIST = [
      ["hollowpine", "Hollow Pine", "#162b54", "#3fae6a", "Cozy pine village under quiet snow."],
      ["aurora", "Northern Lights", "#0a1632", "#5cf0c0", "Emerald and violet ribbons above the ridge."],
      ["workshop", "Santa's Workshop", "#3a1a24", "#ffd84d", "Warm lantern light and clockwork toys."],
      ["spire", "Frostbound Spire", "#10122c", "#9fe8ff", "Crystal tower at the edge of winter."],
      ["kitsune", "Midwinter Fox", "#201438", "#ff9a3a", "Nine tails curled around a golden star."],
      ["express", "Starlight Express", "#0e2240", "#e0343e", "A scarlet train crossing a snowy bridge."],
      ["twelvebell", "Twelve-Bell Harbor", "#08121f", "#ffb54a", "Twelve bronze bells chiming above lanternboats."],
      ["sugarplumcar", "Sugarplum Express", "#1b0b1c", "#ff7eb6", "Plush velvet dining car climbing through frosted pines."],
      ["polararchive", "Polar Archive", "#0a101d", "#b58cff", "Wax-sealed ledgers stacked beside blue glaciers."],
      ["solsticehall", "Solstice Crown Hall", "#140e06", "#ffd84d", "The ninth-star crown floating beneath the northern lights."],
    ];
    const owned = (s.globes ||= ["hollowpine"]), curId = owned.includes(s.activeGlobe) ? s.activeGlobe : owned[0];
    const g = LIST.find((x) => x[0] === curId) || LIST[0];
    const svg = `<svg viewBox="0 0 220 240" role="img" aria-label="${esc(g[1])} snowglobe" style="width:100%;max-width:240px"><circle cx="110" cy="100" r="88" fill="${g[2]}" stroke="#9fe8ff" stroke-width="5"/><path d="M54 150Q110 132 166 150A88 88 0 0 1 54 150Z" fill="#eef4fa"/><polygon points="110,48 144,126 76,126" fill="${g[3]}"/><circle cx="80" cy="64" r="3" fill="#fff"/><circle cx="138" cy="54" r="2.5" fill="#fff"/><circle cx="64" cy="100" r="2" fill="#fff"/><circle cx="152" cy="94" r="3" fill="#fff"/><circle cx="110" cy="38" r="4" fill="#ffd84d"/><rect x="56" y="182" width="108" height="32" rx="8" fill="#6a4528" stroke="#3a2415" stroke-width="3"/><text x="110" y="203" text-anchor="middle" fill="#ffe9b0" font-size="12" font-weight="800" font-family="system-ui">${esc(g[1])}</text></svg>`;
    b.innerHTML = `<div class="xm-treegrid"><div style="justify-self:center">${svg}</div><div><h2 class="h3" style="margin-top:0">Snowglobe Archive</h2><p class="muted">${esc(g[4])} Shake your active snowglobe once a day for <b>+15 Snowbells</b> and <b>+1 Stardust</b>.</p><div style="margin-bottom:14px"><button class="btn btn-accent" type="button" id="xg-shake" ${X.globeReady() ? "" : "disabled"}>${X.globeReady() ? "Shake Snowglobe (+15 Snowbells, +1 Stardust)" : "Shaken today — back tomorrow"}</button></div><div class="xm-goods">${LIST.map(([id, name, bg, acc]) => { const has = owned.includes(id), on = id === curId; return `<article><div class="xm-art" style="border-radius:50%;background:${bg};border:3px solid ${acc}"></div><strong>${esc(name)}</strong>${has ? (on ? `<span class="pill">Displayed</span>` : `<button class="btn btn-sm" type="button" data-guse="${id}">Display</button>`) : `<button class="btn btn-sm btn-accent" type="button" data-gbuy="${id}" ${s.bells < 80 || !X.isSeason() ? "disabled" : ""}>${bellIcon(13)} 80</button>`}</article>`; }).join("")}</div></div></div>`;
    $("#xg-shake", b).onclick = async () => { if (X.shakeGlobe()) { const M = await import("../xmas/more.js"); M.addMats("star", 1); toast("Shook the snowglobe! +15 Snowbells & +1 Stardust"); ping("done"); confetti(); globes(); } };
    $$("[data-guse]", b).forEach((x) => (x.onclick = () => { s.activeGlobe = x.dataset.guse; X.save(); ping("choice"); globes(); }));
    $$("[data-gbuy]", b).forEach((x) => (x.onclick = () => { if (X.buyGlobe(x.dataset.gbuy)) { toast("Snowglobe unlocked!"); ping("done"); confetti(); globes(); } }));
  }
  function bakery() {
    const RECIPES = [
      ["cookie", "Gingerbread Foxes", "#e8c078", "Bakes 2 × Sugar cookies + 15 Snowbells + 5 pet XP."],
      ["cane", "Peppermint Swirls", "#e0343e", "Bakes 1 × Candy cane + 15 Snowbells + 5 pet XP."],
      ["cocoa", "Midnight Cocoa", "#6a3f25", "Brews 1 × Hot cocoa + 15 Snowbells + 5 pet XP."],
      ["cider", "Spiced Apple Tart", "#d97a28", "Bakes 1 × Spiced apple cider + 15 Snowbells + 5 pet XP."],
      ["eggnog", "Nutmeg Eggnog Cup", "#f4deb4", "Brews 1 × Spiced eggnog + 15 Snowbells + 5 pet XP."],
      ["startart", "Starlight Custard Tart", "#ffd84d", "Bakes 1 × Starlight tart + 15 Snowbells + 5 pet XP."],
      ["aurorabun", "Aurora Cinnamon Roll", "#5cf0c0", "Bakes 1 × Aurora cinnamon bun + 15 Snowbells + 5 pet XP."],
      ["solsticecake", "Solstice Yule Log", "#6a3a24", "Bakes 1 × Solstice yule log + 15 Snowbells + 5 pet XP."],
    ];
    b.innerHTML = `<div class="xm-card" style="display:grid;gap:10px"><div><h2 style="margin-top:0">Winterfest Cookie Kitchen</h2><p class="muted">Bake one warm batch a day for your pets. Total batches baked: <strong>${s.baked || 0}</strong>.</p></div><div class="xm-goods">${RECIPES.map(([k, name, col, desc]) => `<article><div class="xm-art xm-treat" style="background:${col}"></div><strong>${esc(name)}</strong><small class="muted">${esc(desc)}</small><button class="btn btn-sm btn-accent" type="button" data-bake="${k}" ${X.bakeReady() ? "" : "disabled"}>${X.bakeReady() ? "Bake batch" : "Baked today"}</button></article>`).join("")}</div><p id="xb-res" class="xm-res" aria-live="polite"></p></div>`;
    $$("[data-bake]", b).forEach((btn) => (btn.onclick = () => {
      const k = btn.dataset.bake, rec = RECIPES.find((r) => r[0] === k);
      if (X.bakeBatch(k)) { ping("done"); confetti(); bakery(); const res = $("#xb-res", b); if (res) res.textContent = `Fresh out of the oven: ${rec?.[1] || k}!`; }
    }));
  }
  function rink() {
    const MOVES = [
      ["spin", "Snowflake Spin", "#9fe8ff", "Graceful pirouette leaving a ring of frost."],
      ["spiral", "Aurora Spiral", "#5cf0c0", "Sweeping figure-eight across the moonlit ice."],
      ["axel", "Solstice Axel", "#ffd84d", "Crisp mid-air leap sparkling with stardust."],
      ["leap", "Foxfire Leap", "#ff9a3a", "Playful dash with your companion beside you."],
      ["twelvebellspin", "Twelve-Bell Twirl", "#ffb54a", "Syncopated footwork timed to the harbor clock."],
      ["glacierwaltz", "Glacier Waltz", "#7fe8ff", "Wide sweeping arcs under crystal rafters."],
      ["polararabesque", "Polar Arabesque", "#b58cff", "Poised balance held steady across fresh ice."],
      ["midwinterfinale", "Midnight Solstice Finale", "#ffd84d", "Ninefold ribbon spiral beneath the northern lights."],
    ];
    const svg = `<svg viewBox="0 0 260 180" role="img" aria-label="Winterfest Ice Rink" style="width:100%;max-width:280px;border-radius:14px;background:linear-gradient(#12244a,#2b4e86)"><ellipse cx="130" cy="118" rx="112" ry="44" fill="#cfefff" stroke="#fff" stroke-width="4"/><path d="M56 116Q130 88 204 116Q130 144 56 116Z" fill="none" stroke="#fff" stroke-width="2" stroke-dasharray="6 5" opacity=".75"/><circle cx="130" cy="108" r="10" fill="#e0343e"/><circle cx="130" cy="94" r="7" fill="#fff"/><circle cx="60" cy="34" r="2" fill="#fff"/><circle cx="200" cy="28" r="2.5" fill="#fff"/><circle cx="150" cy="48" r="1.5" fill="#fff"/></svg>`;
    b.innerHTML = `<div class="xm-treegrid"><div style="justify-self:center">${svg}</div><div><h2 class="h3" style="margin-top:0">Winterfest Ice Rink</h2><p class="muted">Perform one figure-skating routine a day for <b>+20 Snowbells</b> and <b>+15 pet joy</b>. Routines skated: <strong>${s.skates || 0}</strong>.</p><div class="xm-goods">${MOVES.map(([id, name, col, desc]) => `<article><div class="xm-art" style="border-radius:50%;border:3px solid ${col};background:#12244a"></div><strong>${esc(name)}</strong><small class="muted">${esc(desc)}</small><button class="btn btn-sm btn-accent" type="button" data-skate="${id}" ${X.rinkReady() ? "" : "disabled"}>${X.rinkReady() ? "Perform routine" : "Skated today"}</button></article>`).join("")}</div><p id="xr-res" class="xm-res" aria-live="polite"></p></div></div>`;
    $$("[data-skate]", b).forEach((btn) => (btn.onclick = () => {
      const m = MOVES.find((x) => x[0] === btn.dataset.skate);
      if (X.performSkate()) { ping("done"); confetti(); rink(); const res = $("#xr-res", b); if (res) res.textContent = `Performed ${m?.[1] || "routine"}! +20 Snowbells & +15 pet joy.`; }
    }));
  }
  function aurora() {
    const STARS = [
      ["fox", "The Nine-Tailed Fox", "#ff9a3a", "Nine bright stars curving above Hollow Pine."],
      ["sleigh", "The Silver Sleigh", "#9fe8ff", "Seven stars gliding across the northern horizon."],
      ["crown", "The Evergreen Crown", "#ffd84d", "A golden circlet directly above the Wishing Well."],
      ["dragon", "The Ice Dragon", "#5cf0c0", "Twin emerald stars shimmering inside the aurora."],
      ["bell", "The Twelve Bells", "#ffb54a", "Twelve lantern-bright stars rung above the eastern bay."],
      ["owl", "The Snow Owl", "#eef8ff", "Silent white wings arcing directly over the lodge chimney."],
      ["stag", "The Crystal Stag", "#7fe8ff", "Antlers of pale blue fire crossing the zenith ridge."],
      ["phoenix", "The Solstice Phoenix", "#ff7e67", "Warm ember tail feathers rising before dawn."],
    ];
    const seen = s.stars || [];
    const svg = `<svg viewBox="0 0 260 180" role="img" aria-label="Aurora Observatory sky" style="width:100%;max-width:280px;border-radius:14px;background:linear-gradient(#060a1e,#162a58)"><path d="M0 90Q70 40 130 85T260 65L260 120Q190 140 130 110T0 125Z" fill="#5cf0c0" opacity=".22"/><polyline points="46,120 76,82 118,96 146,56 196,68 220,42" fill="none" stroke="#ffd84d" stroke-width="2" opacity=".75"/>${[[46, 120], [76, 82], [118, 96], [146, 56], [196, 68], [220, 42]].map(([cx, cy]) => `<circle cx="${cx}" cy="${cy}" r="4" fill="#fff"/>`).join("")}<circle cx="90" cy="34" r="2" fill="#fff"/><circle cx="170" cy="30" r="2" fill="#fff"/><circle cx="30" cy="54" r="1.5" fill="#fff"/></svg>`;
    b.innerHTML = `<div class="xm-treegrid"><div style="justify-self:center">${svg}</div><div><h2 class="h3" style="margin-top:0">Aurora Observatory</h2><p class="muted">Spot one winter constellation a day through the brass telescope for <b>+20 Snowbells</b> and <b>+1 Stardust</b>.</p><div class="xm-goods">${STARS.map(([id, name, col, desc]) => `<article><div class="xm-art" style="border-radius:50%;background:#0a122a;border:3px solid ${col}"></div><strong>${esc(name)}${seen.includes(id) ? " ★" : ""}</strong><small class="muted">${esc(desc)}</small><button class="btn btn-sm btn-accent" type="button" data-star="${id}" ${X.auroraReady() ? "" : "disabled"}>${X.auroraReady() ? "Spot constellation" : "Logged today"}</button></article>`).join("")}</div><p id="xa-res" class="xm-res" aria-live="polite"></p></div></div>`;
    $$("[data-star]", b).forEach((btn) => (btn.onclick = async () => {
      if (X.logConstellation(btn.dataset.star)) {
        const M = await import("../xmas/more.js"); M.addMats("star", 1);
        ping("done"); confetti(); aurora();
        const res = $("#xa-res", b); if (res) res.textContent = "Constellation logged! +20 Snowbells & +1 Stardust.";
      }
    }));
  }
  function exchange() {
    const PALS = ["Bracken", "Pip", "Tansy", "Juniper the elf", "Nutmeg"];
    b.innerHTML = `<div class="xm-card" style="display:grid;gap:10px"><div><h2 style="margin-top:0">Winterfest Gift Exchange</h2><p class="muted">Wrap a mystery parcel for <b>25 Snowbells</b> once a day and trade with a Hollow Pine friend for an egg, ornament, feast, or Snowbell pouch. Exchanges completed: <strong>${s.exchanges || 0}</strong>.</p></div><div class="chips">${PALS.map((n) => `<button type="button" class="btn btn-sm btn-accent" data-ex="${esc(n)}" ${X.exchangeReady() && s.bells >= 25 ? "" : "disabled"}>Trade with ${esc(n)} (25 Snowbells)</button>`).join("")}</div><p id="xe-res" class="xm-res" aria-live="polite">${X.exchangeReady() ? (s.bells < 25 ? "Need 25 Snowbells to wrap a parcel." : "Pick a friend to trade with today!") : "Exchanged today — back tomorrow!"}</p></div>`;
    $$("[data-ex]", b).forEach((btn) => (btn.onclick = () => {
      const got = X.wrapExchange();
      if (got) { ping("done"); confetti(); exchange(); const res = $("#xe-res", b); if (res) res.textContent = `${btn.dataset.ex} gave you: ${got}!`; }
    }));
  }
  function almanac() {
    later(async () => {
      const [{ more, passTier, PASS_MAX }, { GAMES }, { ACTS }] = await Promise.all([import("../xmas/more.js"), import("../xmas/games.js"), import("../xmas/frostcore.js")]);
      if (!b.isConnected) return;
      const m = more(), fb = m.fb || {}, bests = Object.entries(m.best || {}).sort((a, c) => c[1] - a[1]).slice(0, 6);
      const rows = [
        ["Snowbells Earned", (s.earned || 0).toLocaleString()],
        ["Winter Pass Tier", `${passTier()} / ${PASS_MAX}`],
        ["Pets Collected", `${Object.keys(s.pets).length} / ${SPECIES.length}`],
        ["Advent Doors", `${s.advent} / 25`],
        ["Tree Ornaments", `${Object.keys(s.tree).length} / ${TREE_SLOTS.length}`],
        ["Snowglobes", `${(s.globes || ["hollowpine"]).length} / 10`],
        ["Constellations", `${(s.stars || []).length} / 8`],
        ["Frostbound", `${fb.wins || 0} wins · Best Act ${fb.bestAct || 0}/${ACTS.length}`],
        ["Daily Streak", `${s.streak || 0} days`],
        ["Batches Baked", `${s.baked || 0}`],
        ["Routines Skated", `${s.skates || 0}`],
        ["Gifts Exchanged", `${s.exchanges || 0}`],
      ];
      b.innerHTML = `<div class="xm-card" style="display:grid;gap:12px"><div><h2 style="margin-top:0">Winterfest Almanac</h2><p class="muted">A snapshot of your entire Winterfest season across Hollow Pine.</p></div><div class="xm-tiles">${rows.map(([k, v]) => `<div class="xm-tile"><strong>${esc(k)}</strong><span>${esc(v)}</span></div>`).join("")}</div>${bests.length ? `<h3 class="h3" style="margin:6px 0 0">Top Arcade High Scores</h3><ul class="xm-jar">${bests.map(([id, sc]) => `<li><strong>${esc(GAMES.find((g) => g.id === id)?.name || id)}:</strong> ${sc}</li>`).join("")}</ul>` : ""}</div>`;
    });
  }
  function newyear() {
    const opened = s.nyDoors || 0, wishes = s.nyWishes || [];
    b.innerHTML = `<p class="muted">Twelve bonus winter doors leading up to January 6, plus a space for your New Year reading wishes.</p><div class="xm-advent">${Array.from({ length: 12 }, (_, i) => { const open = i < opened, next = i === opened && X.nyReady(); return `<button type="button" class="${open ? "open" : next ? "next" : ""}" ${next ? `id="xm-nydoor"` : "disabled"} aria-label="Twelfth Night Door ${i + 1}"><b>${i + 1}</b>${open ? `<small>Opened</small>` : ""}</button>`; }).join("")}</div><p id="xm-nyres" class="xm-res" aria-live="polite"></p><div class="xm-card" style="display:grid;gap:10px;margin-top:14px"><div><h3 class="h3" style="margin:0">New Year Reading Wishes</h3><p class="muted">Write a reading goal or wish for the new year (stored locally).</p></div><form id="xm-nyform" style="display:flex;gap:8px;flex-wrap:wrap"><input class="field" id="xm-nyin" maxlength="120" placeholder="Finish 12 books this year..." style="flex:1;min-width:200px"><button class="btn btn-accent" type="submit">Add wish</button></form>${wishes.length ? `<ul class="xm-jar">${wishes.map((w) => `<li>${esc(w.t)} <small class="muted">${esc(w.at)}</small></li>`).join("")}</ul>` : ""}</div>`;
    const d = $("#xm-nydoor", b); if (d) d.onclick = () => { const t = X.openNewYearDoor(); if (!t) return; ping("done"); confetti(); newyear(); $("#xm-nyres", b).textContent = `Inside Door ${opened + 1}: ${t}`; };
    $("#xm-nyform", b).onsubmit = (e) => { e.preventDefault(); if (X.addNyWish($("#xm-nyin", b).value)) { ping("choice"); newyear(); } };
  }
  function snowflakes() {
    const TIPS = [["diamond", "Diamond"], ["star", "Starburst"], ["fern", "Pine Fern"], ["quill", "Icicle Quill"]], COLS = [["#b8f2ff", "Glacier"], ["#ffd84d", "Starlight"], ["#ff9ac2", "Rose Ice"], ["#7dffd0", "Aurora"]];
    let tip = "diamond", col = "#b8f2ff";
    const flakeSvg = (t, c, sz = 140) => `<svg viewBox="-60 -60 120 120" width="${sz}" height="${sz}" style="background:#08162b;border-radius:14px">${Array.from({ length: 6 }, (_, i) => `<g transform="rotate(${i * 60})" stroke="${c}" stroke-width="3" stroke-linecap="round" fill="none"><line x1="0" y1="0" x2="0" y2="-46"/>${t === "diamond" ? `<polygon points="0,-48 6,-36 0,-26 -6,-36" fill="${c}" opacity=".85"/><line x1="0" y1="-20" x2="10" y2="-28"/><line x1="0" y1="-20" x2="-10" y2="-28"/>` : t === "star" ? `<circle cx="0" cy="-42" r="5" fill="${c}"/><line x1="0" y1="-26" x2="12" y2="-34"/><line x1="0" y1="-26" x2="-12" y2="-34"/>` : t === "fern" ? `<line x1="0" y1="-16" x2="11" y2="-24"/><line x1="0" y1="-16" x2="-11" y2="-24"/><line x1="0" y1="-30" x2="9" y2="-38"/><line x1="0" y1="-30" x2="-9" y2="-38"/>` : `<polygon points="0,-50 4,-32 -4,-32" fill="${c}"/><line x1="0" y1="-20" x2="7" y2="-13"/><line x1="0" y1="-20" x2="-7" y2="-13"/>`}</g>`).join("")}<circle cx="0" cy="0" r="6" fill="#fff"/></svg>`;
    const draw = () => {
      const saved = s.flakes || [];
      b.innerHTML = `<div class="xm-treegrid"><div style="justify-self:center;text-align:center">${flakeSvg(tip, col, 160)}<p class="muted" style="margin-top:8px">${X.flakeReady() ? "Daily reward ready: +12 Snowbells & +1 Frost Crystal" : "Saved today! Craft more crystals anytime."}</p></div><div><h2 class="h3" style="margin-top:0">Snowflake Lab</h2><p class="muted">Design six-fold ice crystals for the Hollow Pine archive.</p><div class="chips" style="margin-bottom:8px">${TIPS.map(([id, l]) => `<button type="button" class="chip${tip === id ? " on" : ""}" data-tip="${id}">${l}</button>`).join("")}</div><div class="chips" style="margin-bottom:10px">${COLS.map(([c, l]) => `<button type="button" class="chip${col === c ? " on" : ""}" data-col="${c}">${l}</button>`).join("")}</div><form id="xf-form" style="display:flex;gap:8px;flex-wrap:wrap"><input class="field" id="xf-name" maxlength="40" placeholder="Name your crystal..." style="flex:1;min-width:180px"><button class="btn btn-accent" type="submit">Freeze & Save</button></form><p id="xf-res" class="xm-res" aria-live="polite"></p>${saved.length ? `<div class="xm-goods" style="margin-top:12px">${saved.slice(0, 6).map((f) => `<article style="align-items:center">${flakeSvg(f.tip, f.col, 72)}<strong>${esc(f.name || "Unnamed Crystal")}</strong></article>`).join("")}</div>` : ""}</div></div>`;
      $$("[data-tip]", b).forEach((btn) => (btn.onclick = () => { tip = btn.dataset.tip; draw(); }));
      $$("[data-col]", b).forEach((btn) => (btn.onclick = () => { col = btn.dataset.col; draw(); }));
      $("#xf-form", b).onsubmit = async (e) => {
        e.preventDefault();
        const name = ($("#xf-name", b).value || "").trim() || "Six-Fold Crystal";
        const bonus = X.saveFlake({ tip, col, name });
        if (bonus) { const M = await import("../xmas/more.js"); M.addMats("frost", 1); ping("done"); confetti(); } else ping("choice");
        draw();
        const res = $("#xf-res", b); if (res) res.textContent = bonus ? `Saved "${name}"! +12 Snowbells & +1 Frost Crystal.` : `Saved "${name}" to your Snowflake Lab gallery.`;
      };
    };
    draw();
  }
  function sleighs() {
    const BODIES = [["#c8202e", "Crimson"], ["#1d4e89", "Glacier Blue"], ["#256b45", "Evergreen"], ["#4b2a78", "Starlight Plum"]], RUNNERS = [["#ffd84d", "Brass Gold"], ["#d8e4f0", "Silver Ice"], ["#5cf0c0", "Aurora"]], cur = s.sleighCfg || { body: "#c8202e", runner: "#ffd84d", lanterns: 2, name: "Hollow Pine Flyer" };
    let body = cur.body, runner = cur.runner, lanterns = cur.lanterns ?? 2;
    const sleighSvg = (bCol, rCol, lNum) => `<svg viewBox="0 0 220 130" width="240" height="140" style="background:linear-gradient(#0b1730,#1b335c);border-radius:14px"><path d="M26 98Q110 112 186 88Q198 84 196 72" fill="none" stroke="${rCol}" stroke-width="5" stroke-linecap="round"/><line x1="66" y1="84" x2="66" y2="100" stroke="${rCol}" stroke-width="4"/><line x1="144" y1="82" x2="144" y2="96" stroke="${rCol}" stroke-width="4"/><path d="M40 50L158 50Q170 50 170 64L162 84L48 84Q36 74 40 50Z" fill="${bCol}"/><rect x="34" y="44" width="136" height="8" rx="4" fill="${rCol}"/>${Array.from({ length: lNum }, (_, i) => `<circle cx="${64 + i * 38}" cy="40" r="6" fill="#ffd84d"/>`).join("")}</svg>`;
    const draw = () => {
      b.innerHTML = `<div class="xm-treegrid"><div style="justify-self:center;text-align:center">${sleighSvg(body, runner, lanterns)}<p class="muted" style="margin-top:8px">${X.sleighReady() ? "Daily tune-up ready: +15 Snowbells & +1 Wood" : "Tuned today! Customize anytime."}</p></div><div><h2 class="h3" style="margin-top:0">Sleigh Hangar</h2><p class="muted">Paint your sleigh, polish the runners, and fit brass lanterns.</p><div class="chips" style="margin-bottom:8px">${BODIES.map(([c, l]) => `<button type="button" class="chip${body === c ? " on" : ""}" data-body="${c}">${l}</button>`).join("")}</div><div class="chips" style="margin-bottom:8px">${RUNNERS.map(([c, l]) => `<button type="button" class="chip${runner === c ? " on" : ""}" data-run="${c}">${l}</button>`).join("")}</div><div class="chips" style="margin-bottom:10px">${[1, 2, 3].map((n) => `<button type="button" class="chip${lanterns === n ? " on" : ""}" data-lan="${n}">${n} Lantern${n > 1 ? "s" : ""}</button>`).join("")}</div><form id="xs-form" style="display:flex;gap:8px;flex-wrap:wrap"><input class="field" id="xs-name" maxlength="40" value="${esc(cur.name || "")}" placeholder="Name your sleigh..." style="flex:1;min-width:180px"><button class="btn btn-accent" type="submit">Save Sleigh</button></form><p id="xs-res" class="xm-res" aria-live="polite"></p></div></div>`;
      $$("[data-body]", b).forEach((btn) => (btn.onclick = () => { body = btn.dataset.body; draw(); }));
      $$("[data-run]", b).forEach((btn) => (btn.onclick = () => { runner = btn.dataset.run; draw(); }));
      $$("[data-lan]", b).forEach((btn) => (btn.onclick = () => { lanterns = Number(btn.dataset.lan); draw(); }));
      $("#xs-form", b).onsubmit = async (e) => {
        e.preventDefault();
        const name = ($("#xs-name", b).value || "").trim() || "Hollow Pine Flyer";
        const bonus = X.saveSleigh({ body, runner, lanterns, name });
        if (bonus) { const M = await import("../xmas/more.js"); M.addMats("wood", 1); ping("done"); confetti(); } else ping("choice");
        draw();
        const res = $("#xs-res", b); if (res) res.textContent = bonus ? `Saved "${name}"! +15 Snowbells & +1 Wood.` : `Updated "${name}" in the Sleigh Hangar.`;
      };
    };
    draw();
  }
  function lanterns() {
    const COLS = [["#ffb54a", "Amber"], ["#ff6b8b", "Rose"], ["#5cf0c0", "Aurora"], ["#7fe8ff", "Glacier"]], MOTIFS = [["star", "Star"], ["fox", "Fox Crest"], ["pine", "Pine"]];
    let col = "#ffb54a", motif = "star";
    const lanSvg = (c, m, sz = 130) => `<svg viewBox="0 0 120 140" width="${sz}" height="${sz}" style="background:linear-gradient(#090d22,#1a1f48);border-radius:14px"><line x1="60" y1="8" x2="60" y2="28" stroke="#ffd84d" stroke-width="2"/><rect x="32" y="28" width="56" height="72" rx="16" fill="${c}" opacity=".9"/><rect x="40" y="24" width="40" height="8" rx="3" fill="#ffd84d"/><rect x="42" y="98" width="36" height="8" rx="3" fill="#ffd84d"/><text x="60" y="70" text-anchor="middle" fill="#1a1220" font-size="22" font-weight="800">${m === "star" ? "★" : m === "fox" ? "🦊" : "🌲"}</text></svg>`;
    const draw = () => {
      const saved = s.lanterns || [];
      b.innerHTML = `<div class="xm-treegrid"><div style="justify-self:center;text-align:center">${lanSvg(col, motif, 150)}<p class="muted" style="margin-top:8px">${X.lanternReady() ? "Daily release ready: +15 Snowbells & +1 Stardust" : "Released today! Send more wishes anytime."}</p></div><div><h2 class="h3" style="margin-top:0">Lantern Garden</h2><p class="muted">Paint a paper sky-lantern and release it over Hollow Pine.</p><div class="chips" style="margin-bottom:8px">${COLS.map(([c, l]) => `<button type="button" class="chip${col === c ? " on" : ""}" data-lcol="${c}">${l}</button>`).join("")}</div><div class="chips" style="margin-bottom:10px">${MOTIFS.map(([m, l]) => `<button type="button" class="chip${motif === m ? " on" : ""}" data-lmot="${m}">${l}</button>`).join("")}</div><form id="xl-form" style="display:flex;gap:8px;flex-wrap:wrap"><input class="field" id="xl-wish" maxlength="50" placeholder="Write a sky-lantern wish..." style="flex:1;min-width:180px"><button class="btn btn-accent" type="submit">Release Lantern</button></form><p id="xl-res" class="xm-res" aria-live="polite"></p>${saved.length ? `<div class="xm-goods" style="margin-top:12px">${saved.slice(0, 6).map((l) => `<article style="align-items:center">${lanSvg(l.col, l.motif, 68)}<strong>${esc(l.wish || "Winter Wish")}</strong></article>`).join("")}</div>` : ""}</div></div>`;
      $$("[data-lcol]", b).forEach((btn) => (btn.onclick = () => { col = btn.dataset.lcol; draw(); }));
      $$("[data-lmot]", b).forEach((btn) => (btn.onclick = () => { motif = btn.dataset.lmot; draw(); }));
      $("#xl-form", b).onsubmit = async (e) => {
        e.preventDefault();
        const wish = ($("#xl-wish", b).value || "").trim() || "Bright Midwinter";
        const bonus = X.releaseLantern({ col, motif, wish });
        if (bonus) { const M = await import("../xmas/more.js"); M.addMats("star", 1); ping("done"); confetti(); } else ping("choice");
        draw();
        const res = $("#xl-res", b); if (res) res.textContent = bonus ? `Released "${wish}"! +15 Snowbells & +1 Stardust.` : `Released "${wish}" into the Lantern Garden sky.`;
      };
    };
    draw();
  }
  function bellChoir() {
    const NOTES = [["C5", 523.25], ["D5", 587.33], ["E5", 659.25], ["F5", 698.46], ["G5", 783.99], ["A5", 880], ["B5", 987.77], ["C6", 1046.5]];
    let seq = [0, 2, 4, 7];
    const playTone = (freq) => { try { const ctx = new (window.AudioContext || window.webkitAudioContext)(), o = ctx.createOscillator(), g = ctx.createGain(); o.type = "sine"; o.frequency.value = freq; g.gain.setValueAtTime(.14, ctx.currentTime); g.gain.exponentialRampToValueAtTime(.001, ctx.currentTime + .38); o.connect(g); g.connect(ctx.destination); o.start(); o.stop(ctx.currentTime + .4); } catch {} };
    const draw = () => {
      const saved = s.bellChoirs || [];
      b.innerHTML = `<div class="xm-card" style="display:grid;gap:12px"><div><h2 style="margin-top:0">Bell Choir Studio</h2><p class="muted">Ring the eight solstice bells to compose a chime! ${X.bellChoirReady() ? "Daily reward ready: +15 Snowbells & +1 Ribbon." : "Saved today! Compose more chimes anytime."}</p></div><div class="chips">${NOTES.map(([lbl, hz], i) => `<button type="button" class="btn btn-sm" data-note="${i}" data-hz="${hz}">🔔 ${lbl}</button>`).join("")}</div><p class="muted">Current sequence: <strong>${seq.map((i) => NOTES[i][0]).join(" · ") || "Empty"}</strong></p><form id="xb-form" style="display:flex;gap:8px;flex-wrap:wrap"><button type="button" class="btn" id="xb-play">Play Sequence</button><button type="button" class="btn" id="xb-clear">Clear</button><input class="field" id="xb-name" maxlength="40" placeholder="Name your chime..." style="flex:1;min-width:160px"><button class="btn btn-accent" type="submit">Save Chime</button></form><p id="xb-res" class="xm-res" aria-live="polite"></p>${saved.length ? `<ul class="xm-jar">${saved.slice(0, 6).map((c) => `<li><strong>${esc(c.name || "Solstice Chime")}:</strong> ${(c.seq || []).map((i) => NOTES[i]?.[0] || "C5").join(" · ")}</li>`).join("")}</ul>` : ""}</div>`;
      $$("[data-note]", b).forEach((btn) => (btn.onclick = () => { playTone(Number(btn.dataset.hz)); seq = [...seq, Number(btn.dataset.note)].slice(-8); draw(); }));
      $("#xb-clear", b).onclick = () => { seq = []; draw(); };
      $("#xb-play", b).onclick = () => seq.forEach((n, idx) => setTimeout(() => playTone(NOTES[n]?.[1] || 523.25), idx * 240));
      $("#xb-form", b).onsubmit = async (e) => {
        e.preventDefault();
        const name = ($("#xb-name", b).value || "").trim() || "Solstice Chime";
        const bonus = X.saveBellChoir({ name, seq: [...seq] });
        if (bonus) { const M = await import("../xmas/more.js"); M.addMats("ribbon", 1); ping("done"); confetti(); } else ping("choice");
        draw();
        const res = $("#xb-res", b); if (res) res.textContent = bonus ? `Saved "${name}"! +15 Snowbells & +1 Ribbon.` : `Saved "${name}" to your Bell Choir Studio.`;
      };
    };
    draw();
  }
  function wreaths() {
    const BASES = [["#22663c", "Evergreen Pine"], ["#1c4e48", "Silver Fir"], ["#2d5a27", "Holly Bough"]], BOWS = [["#e0343e", "Crimson"], ["#ffd84d", "Gold"], ["#5cf0c0", "Aurora"], ["#ff8fb8", "Sugarplum"]];
    let base = "#22663c", bow = "#e0343e";
    const wreathSvg = (bCol, rCol, sz = 140) => `<svg viewBox="0 0 120 120" width="${sz}" height="${sz}" style="background:linear-gradient(#0b1824,#162f42);border-radius:14px"><circle cx="60" cy="58" r="34" fill="none" stroke="${bCol}" stroke-width="16"/><circle cx="60" cy="58" r="34" fill="none" stroke="#ffd84d" stroke-width="2" stroke-dasharray="4 10"/><path d="M44 90L60 76L76 90L68 98L60 88L52 98Z" fill="${rCol}"/><circle cx="60" cy="80" r="6" fill="${rCol}"/></svg>`;
    const draw = () => {
      const saved = s.wreaths || [];
      b.innerHTML = `<div class="xm-treegrid"><div style="justify-self:center;text-align:center">${wreathSvg(base, bow, 156)}<p class="muted" style="margin-top:8px">${X.wreathReady() ? "Daily reward ready: +15 Snowbells & +1 Ribbon" : "Crafted today! Design more wreaths anytime."}</p></div><div><h2 class="h3" style="margin-top:0">Wreath Workshop</h2><p class="muted">Braided pine, silver fir, and hand-tied holiday ribbons.</p><div class="chips" style="margin-bottom:8px">${BASES.map(([c, l]) => `<button type="button" class="chip${base === c ? " on" : ""}" data-wbase="${c}">${l}</button>`).join("")}</div><div class="chips" style="margin-bottom:10px">${BOWS.map(([c, l]) => `<button type="button" class="chip${bow === c ? " on" : ""}" data-wbow="${c}">${l}</button>`).join("")}</div><form id="xw-form" style="display:flex;gap:8px;flex-wrap:wrap"><input class="field" id="xw-name" maxlength="40" placeholder="Name your wreath..." style="flex:1;min-width:180px"><button class="btn btn-accent" type="submit">Hang Wreath</button></form><p id="xw-res" class="xm-res" aria-live="polite"></p>${saved.length ? `<div class="xm-goods" style="margin-top:12px">${saved.slice(0, 6).map((w) => `<article style="align-items:center">${wreathSvg(w.base, w.bow, 68)}<strong>${esc(w.name || "Evergreen Wreath")}</strong></article>`).join("")}</div>` : ""}</div></div>`;
      $$("[data-wbase]", b).forEach((btn) => (btn.onclick = () => { base = btn.dataset.wbase; draw(); }));
      $$("[data-wbow]", b).forEach((btn) => (btn.onclick = () => { bow = btn.dataset.wbow; draw(); }));
      $("#xw-form", b).onsubmit = async (e) => {
        e.preventDefault();
        const name = ($("#xw-name", b).value || "").trim() || "Evergreen Wreath";
        const bonus = X.saveWreath({ base, bow, name });
        if (bonus) { const M = await import("../xmas/more.js"); M.addMats("ribbon", 1); ping("done"); confetti(); } else ping("choice");
        draw();
        const res = $("#xw-res", b); if (res) res.textContent = bonus ? `Crafted "${name}"! +15 Snowbells & +1 Ribbon.` : `Saved "${name}" in the Wreath Workshop.`;
      };
    };
    draw();
  }
  function sculptures() {
    const SHAPES = [["fox", "Fox"], ["stag", "Stag"], ["crown", "Crown"], ["castle", "Castle"]], TINTS = [["#84f2ff", "Glacier Blue"], ["#5cf0c0", "Aurora Mint"], ["#ff9ac2", "Rose Quartz"], ["#eef8ff", "Starlight Clear"]];
    let shape = "fox", tint = "#84f2ff";
    const iceSvg = (sh, tCol, sz = 140) => `<svg viewBox="0 0 120 120" width="${sz}" height="${sz}" style="background:linear-gradient(#061324,#122d4e);border-radius:14px"><rect x="24" y="92" width="72" height="14" rx="4" fill="#3a6a8c"/><text x="60" y="68" text-anchor="middle" fill="${tCol}" font-size="44" font-weight="800">${sh === "fox" ? "🦊" : sh === "stag" ? "🦌" : sh === "crown" ? "👑" : "🏰"}</text><circle cx="34" cy="28" r="2" fill="#fff"/><circle cx="88" cy="34" r="2.5" fill="${tCol}"/></svg>`;
    const draw = () => {
      const saved = s.sculpts || [];
      b.innerHTML = `<div class="xm-treegrid"><div style="justify-self:center;text-align:center">${iceSvg(shape, tint, 156)}<p class="muted" style="margin-top:8px">${X.sculptReady() ? "Daily carving ready: +15 Snowbells & +1 Frost Crystal" : "Carved today! Sculpt more ice anytime."}</p></div><div><h2 class="h3" style="margin-top:0">Ice Sculpture Park</h2><p class="muted">Chisel translucent glacier blocks for the village square.</p><div class="chips" style="margin-bottom:8px">${SHAPES.map(([id, l]) => `<button type="button" class="chip${shape === id ? " on" : ""}" data-ishape="${id}">${l}</button>`).join("")}</div><div class="chips" style="margin-bottom:10px">${TINTS.map(([c, l]) => `<button type="button" class="chip${tint === c ? " on" : ""}" data-itint="${c}">${l}</button>`).join("")}</div><form id="xi-form" style="display:flex;gap:8px;flex-wrap:wrap"><input class="field" id="xi-name" maxlength="40" placeholder="Title your ice sculpture..." style="flex:1;min-width:180px"><button class="btn btn-accent" type="submit">Carve & Display</button></form><p id="xi-res" class="xm-res" aria-live="polite"></p>${saved.length ? `<div class="xm-goods" style="margin-top:12px">${saved.slice(0, 6).map((sc) => `<article style="align-items:center">${iceSvg(sc.shape, sc.tint, 68)}<strong>${esc(sc.name || "Ice Sculpture")}</strong></article>`).join("")}</div>` : ""}</div></div>`;
      $$("[data-ishape]", b).forEach((btn) => (btn.onclick = () => { shape = btn.dataset.ishape; draw(); }));
      $$("[data-itint]", b).forEach((btn) => (btn.onclick = () => { tint = btn.dataset.itint; draw(); }));
      $("#xi-form", b).onsubmit = async (e) => {
        e.preventDefault();
        const name = ($("#xi-name", b).value || "").trim() || "Glacier Sculpture";
        const bonus = X.saveSculpture({ shape, tint, name });
        if (bonus) { const M = await import("../xmas/more.js"); M.addMats("frost", 1); ping("done"); confetti(); } else ping("choice");
        draw();
        const res = $("#xi-res", b); if (res) res.textContent = bonus ? `Carved "${name}"! +15 Snowbells & +1 Frost Crystal.` : `Displayed "${name}" in the Ice Sculpture Park.`;
      };
    };
    draw();
  }
  function tasting() {
    const DRINKS = ["Velvet Cocoa", "Spiced Apple Cider", "Pine Matcha", "Chai Eggnog"], TOPS = ["Marshmallow Stars", "Cinnamon Stick", "Peppermint Whip", "Honey Drizzle"];
    let drink = DRINKS[0], top = TOPS[0];
    const draw = () => {
      const saved = s.tastings || [];
      b.innerHTML = `<div class="xm-card" style="display:grid;gap:12px"><div><h2 style="margin-top:0">Cocoa & Tea Tasting Room</h2><p class="muted">Pair a steaming winter cup with a seasonal garnish. ${X.tastingReady() ? "Daily flight ready: +15 Snowbells & +5 Egg Warmth." : "Flight logged today! Mix more pairings anytime."}</p></div><div class="chips">${DRINKS.map((d) => `<button type="button" class="chip${drink === d ? " on" : ""}" data-tdrink="${esc(d)}">${esc(d)}</button>`).join("")}</div><div class="chips">${TOPS.map((t) => `<button type="button" class="chip${top === t ? " on" : ""}" data-ttop="${esc(t)}">${esc(t)}</button>`).join("")}</div><form id="xt-form" style="display:flex;gap:8px;flex-wrap:wrap"><input class="field" id="xt-note" maxlength="60" placeholder="Tasting note (e.g. Cozy fireside spice)..." style="flex:1;min-width:180px"><button class="btn btn-accent" type="submit">Log Tasting Flight</button></form><p id="xt-res" class="xm-res" aria-live="polite"></p>${saved.length ? `<ul class="xm-jar">${saved.slice(0, 6).map((t) => `<li><strong>${esc(t.drink)} + ${esc(t.top)}:</strong> ${esc(t.note || "Warm & bright")}</li>`).join("")}</ul>` : ""}</div>`;
      $$("[data-tdrink]", b).forEach((btn) => (btn.onclick = () => { drink = btn.dataset.tdrink; draw(); }));
      $$("[data-ttop]", b).forEach((btn) => (btn.onclick = () => { top = btn.dataset.ttop; draw(); }));
      $("#xt-form", b).onsubmit = (e) => {
        e.preventDefault();
        const note = ($("#xt-note", b).value || "").trim() || "Cozy midwinter warmth";
        const bonus = X.saveTasting({ drink, top, note });
        if (bonus) { ping("done"); confetti(); } else ping("choice");
        draw();
        const res = $("#xt-res", b); if (res) res.textContent = bonus ? `Logged ${drink} with ${top}! +15 Snowbells & +5 Egg Warmth.` : `Added ${drink} + ${top} to your tasting journal.`;
      };
    };
    draw();
  }
  function gingerbread() {
    const WALLS = [["#b86a38", "Spiced Ginger"], ["#8a4824", "Dark Molasses"], ["#d28c4e", "Honey Biscuit"]], ROOFS = [["#fff4f0", "Sugar Icing"], ["#e0343e", "Peppermint"], ["#5cf0c0", "Mint Frost"]];
    let wall = "#b86a38", roof = "#fff4f0";
    const houseSvg = (w, r, sz = 140) => `<svg viewBox="0 0 120 120" width="${sz}" height="${sz}" style="background:linear-gradient(#0b1628,#1b3254);border-radius:14px"><rect x="26" y="54" width="68" height="48" rx="4" fill="${w}"/><polygon points="18,56 60,22 102,56" fill="${r}"/><rect x="50" y="72" width="20" height="30" rx="10" fill="#5a2e18"/><circle cx="40" cy="70" r="6" fill="#ffd84d"/><circle cx="80" cy="70" r="6" fill="#ffd84d"/></svg>`;
    const draw = () => {
      const saved = s.gingerbreads || [];
      b.innerHTML = `<div class="xm-treegrid"><div style="justify-self:center;text-align:center">${houseSvg(wall, roof, 156)}<p class="muted" style="margin-top:8px">${X.gingerReady() ? "Daily build ready: +15 Snowbells & +1 Wood" : "Built today! Bake more cottages anytime."}</p></div><div><h2 class="h3" style="margin-top:0">Gingerbread Village Architect</h2><p class="muted">Bake and frost custom cottages for Hollow Pine.</p><div class="chips" style="margin-bottom:8px">${WALLS.map(([c, l]) => `<button type="button" class="chip${wall === c ? " on" : ""}" data-gwall="${c}">${l}</button>`).join("")}</div><div class="chips" style="margin-bottom:10px">${ROOFS.map(([c, l]) => `<button type="button" class="chip${roof === c ? " on" : ""}" data-groof="${c}">${l}</button>`).join("")}</div><form id="xg-form" style="display:flex;gap:8px;flex-wrap:wrap"><input class="field" id="xg-name" maxlength="40" placeholder="Name your cottage..." style="flex:1;min-width:180px"><button class="btn btn-accent" type="submit">Frost & Place</button></form><p id="xg-res" class="xm-res" aria-live="polite"></p>${saved.length ? `<div class="xm-goods" style="margin-top:12px">${saved.slice(0, 6).map((g) => `<article style="align-items:center">${houseSvg(g.wall, g.roof, 68)}<strong>${esc(g.name || "Gingerbread Cottage")}</strong></article>`).join("")}</div>` : ""}</div></div>`;
      $$("[data-gwall]", b).forEach((btn) => (btn.onclick = () => { wall = btn.dataset.gwall; draw(); }));
      $$("[data-groof]", b).forEach((btn) => (btn.onclick = () => { roof = btn.dataset.groof; draw(); }));
      $("#xg-form", b).onsubmit = async (e) => {
        e.preventDefault();
        const name = ($("#xg-name", b).value || "").trim() || "Sugarplum Cottage";
        const bonus = X.saveGingerbread({ wall, roof, name });
        if (bonus) { const M = await import("../xmas/more.js"); M.addMats("wood", 1); ping("done"); confetti(); } else ping("choice");
        draw();
        const res = $("#xg-res", b); if (res) res.textContent = bonus ? `Built "${name}"! +15 Snowbells & +1 Wood.` : `Added "${name}" to your Gingerbread Village.`;
      };
    };
    draw();
  }
  function wheel() {
    const svg = `<svg viewBox="0 0 140 140" width="150" height="150" style="border-radius:50%;background:#18102c;border:4px solid #ffd84d"><circle cx="70" cy="70" r="58" fill="#2a1c48" stroke="#5cf0c0" stroke-width="4"/><line x1="70" y1="12" x2="70" y2="128" stroke="#ffd84d" stroke-width="2"/><line x1="12" y1="70" x2="128" y2="70" stroke="#ffd84d" stroke-width="2"/><line x1="29" y1="29" x2="111" y2="111" stroke="#ffd84d" stroke-width="2"/><line x1="111" y1="29" x2="29" y2="111" stroke="#ffd84d" stroke-width="2"/><circle cx="70" cy="70" r="16" fill="#ffd84d"/></svg>`;
    b.innerHTML = `<div class="xm-treegrid"><div style="justify-self:center">${svg}</div><div><h2 class="h3" style="margin-top:0">Winter Solstice Fortune Wheel</h2><p class="muted">Spin once a day for Snowbells, treats, or egg warmth. Total spins: <strong>${s.wheelSpins || 0}</strong>.</p><button class="btn btn-accent" type="button" id="xw-spin" ${X.wheelReady() ? "" : "disabled"}>${X.wheelReady() ? "Spin the Solstice Wheel" : "Spun today — back tomorrow"}</button><p id="xw-wres" class="xm-res" aria-live="polite"></p></div></div>`;
    const btn = $("#xw-spin", b);
    if (btn) btn.onclick = () => { const got = X.spinWinterWheel(); if (got) { ping("done"); confetti(); wheel(); const res = $("#xw-wres", b); if (res) res.textContent = `You won: ${got}!`; } };
  }
  function parade() {
    const marchers = Object.values(s.pets).slice(0, 5);
    b.innerHTML = `<div class="xm-card" style="display:grid;gap:12px"><div><h2 style="margin-top:0">Winterfest Pet Parade</h2><p class="muted">March up to 5 of your Winterfest companions across Hollow Pine once a day for <b>+20 Snowbells</b>, <b>+10 joy</b>, and <b>+5 XP</b> each. Parades marched: <strong>${s.parades || 0}</strong>.</p></div>${marchers.length ? `<div class="xm-goods">${marchers.map((p) => `<article><div class="xm-art">${petSvg(p.sp, X.petStage(X.petLevel(p).level), "love", { variant: p.variant })}</div><strong>${esc(p.name)}</strong><small class="muted">Lv ${X.petLevel(p).level}</small></article>`).join("")}</div>` : `<p class="muted">Hatch a Winterfest pet first to lead the parade!</p>`}<div><button class="btn btn-accent" type="button" id="xp-parade" ${X.paradeReady() ? "" : "disabled"}>${X.paradeReady() ? "Start Parade Float (+20 Snowbells, +5 XP)" : "Marched today — back tomorrow"}</button></div><p id="xp-pres" class="xm-res" aria-live="polite"></p></div>`;
    $("#xp-parade", b).onclick = () => { if (X.runParade()) { ping("done"); confetti(); parade(); const res = $("#xp-pres", b); if (res) res.textContent = "The parade marched through Hollow Pine! +20 Snowbells & +5 XP to your marchers."; } };
  }
  function bingo() {
    const SQ = [
      ["Daily Gift", !X.giftReady()], ["Festival Cocoa", !X.cocoaReady()], ["Advent Door", s.advent > 0], ["Wishing Well", s.wishes > 0],
      ["Decorate Tree", Object.keys(s.tree).length > 0], ["Snowman", !X.snowmanReady()], ["Post Office", (s.postcards || []).length > 0], ["Carol Jukebox", !X.carolReady()],
      ["Snowglobe", !X.globeReady()], ["Cookie Kitchen", (s.baked || 0) > 0], ["Ice Rink", (s.skates || 0) > 0], ["Observatory", (s.stars || []).length > 0],
      ["Gift Exchange", (s.exchanges || 0) > 0], ["Pet Parade", (s.parades || 0) > 0], ["Snow Catch", (s.tot.play || 0) > 0], ["Arcade", (s.tot.arcade || 0) > 0],
    ];
    const LINES = [
      ["r0", "Row 1", [0, 1, 2, 3]], ["r1", "Row 2", [4, 5, 6, 7]], ["r2", "Row 3", [8, 9, 10, 11]], ["r3", "Row 4", [12, 13, 14, 15]],
      ["c0", "Col 1", [0, 4, 8, 12]], ["c1", "Col 2", [1, 5, 9, 13]], ["c2", "Col 3", [2, 6, 10, 14]], ["c3", "Col 4", [3, 7, 11, 15]],
      ["d0", "Diagonal ↘", [0, 5, 10, 15]], ["d1", "Diagonal ↙", [3, 6, 9, 12]],
    ];
    const claimed = s.bingoClaimed || {};
    const ready = LINES.filter(([, , idx]) => idx.every((i) => SQ[i][1])).filter(([id]) => !claimed[id]);
    b.innerHTML = `<div class="xm-card" style="display:grid;gap:12px"><div><h2 style="margin-top:0">Winterfest 4×4 Bingo</h2><p class="muted">Complete Winterfest activities to check off squares. Claim <b>+100 Snowbells</b> for each completed row, column, or diagonal!</p></div><div style="display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px;max-width:520px">${SQ.map(([lbl, ok]) => `<div class="xm-tile" style="text-align:center;${ok ? "border-color:var(--accent);background:color-mix(in srgb,var(--accent) 14%,var(--surface))" : ""}"><strong>${ok ? "✓ " : ""}${esc(lbl)}</strong></div>`).join("")}</div><div class="chips">${ready.map(([id, name]) => `<button type="button" class="btn btn-sm btn-accent" data-bl="${id}">Claim ${esc(name)} (+100)</button>`).join("") || `<span class="hint">Complete any 4-in-a-row to claim +100 Snowbells.</span>`}</div></div>`;
    $$("[data-bl]", b).forEach((btn) => (btn.onclick = () => { if (X.claimBingoLine(btn.dataset.bl, 100)) { toast("+100 Snowbells for Bingo!"); ping("done"); confetti(); bingo(); } }));
  }
  function chronicle() {
    const CH = [
      ["c1", "I. The First Flake", 0, "On November 15, the first flake settles on the roof of Hollow Pine's Wishing Well, and the lanterns along Pet Row flicker awake."],
      ["c2", "II. Bracken's Sleigh", 50, "Bracken trots into the east plaza with a sleigh full of brass bells, inviting readers to warm their eggs by turning pages."],
      ["c3", "III. The Hundredth Bell", 1000, "When the hundredth bell rings across the village, a golden starlight fox appears above the Grand Yule Tree."],
      ["c4", "IV. The Frozen Lake", 3000, "Skaters carve figure-eights across the moonlit ice while the elves stack fresh pine wood beside Santa's Workshop."],
      ["c5", "V. The Starlight Citadel", 6000, "Far beyond Aurora Peak, brave companions climb the crystal stairs of the Starlight Citadel."],
      ["c6", "VI. The Eternal Aurora", 10000, "At the summit of winter, nine tails of aurora gold weave the northern lights until spring returns."],
      ["c7", "VII. The Twelve-Bell Harbor", 16000, "Out beyond the seawall, twelve bronze buoys thaw their bells together and light every boat back to pier."],
      ["c8", "VIII. The Sugarplum Express", 24000, "Steam whistles echo along the high viaduct as midnight letters arrive warm beside every teapot."],
      ["c9", "IX. The Polar Archive", 36000, "Inside cedar-lined vaults beneath the ice, every reader's finished chapter glows in gilt ink."],
      ["c10", "X. The Midnight Solstice Crown", 50000, "Where sixteen peaks meet the stars, the Solstice Sovereign lowers the lantern so spring can begin."],
    ];
    const earned = s.earned || 0, got = s.chClaimed || {};
    b.innerHTML = `<div class="xm-card" style="display:grid;gap:12px"><div><h2 style="margin-top:0">The Winterfest Chronicle</h2><p class="muted">Unlock chapters as you earn Snowbells this season. Each chapter rewards <b>+25 Snowbells</b>.</p></div><div class="xm-goods">${CH.map(([id, title, req, text]) => { const open = earned >= req, done = !!got[id]; return `<article><strong>${esc(title)}</strong><p class="muted" style="font-size:12.5px;margin:0">${open ? esc(text) : `Unlocks at ${req.toLocaleString()} Snowbells earned.`}</p>${done ? `<span class="pill">Read (+25)</span>` : open ? `<button type="button" class="btn btn-sm btn-accent" data-ch="${id}">Claim +25</button>` : `<span class="hint">Locked</span>`}</article>`; }).join("")}</div></div>`;
    $$("[data-ch]", b).forEach((btn) => (btn.onclick = () => { if (X.claimChapter(btn.dataset.ch)) { toast("+25 Snowbells!"); ping("done"); confetti(); chronicle(); } }));
  }
  function snowCatch() {
    const p = X.activePet();
    b.innerHTML = `<div class="xm-game"><canvas id="xm-can" width="720" height="420" aria-label="Snow Catch game"></canvas><div class="xm-gover" id="xm-go"><h2>Snow Catch</h2><p>Catch the gifts and snowflakes with ${p ? esc(p.name) : "your sled"}. Dodge the coal. Move with the mouse, a finger, or the arrow keys.</p><p class="muted">${Math.max(0, 5 - s.plays)} rewarded plays left today.</p><button class="btn btn-accent" type="button" id="xm-start">Play</button></div></div>`;
    const c = $("#xm-can", b), g = c.getContext("2d"), overlay = $("#xm-go", b), img = new Image(); if (p) img.src = petUrl(p.sp, X.petStage(X.petLevel(p).level), "happy", { variant: p.variant });
    let run = false, raf = 0, x = 360, items = [], score = 0, tEnd = 0, last = 0, next = 0; const keys = new Set();
    const key = (e) => { if (!["ArrowLeft", "ArrowRight"].includes(e.key) || !run) return; e.preventDefault(); e.stopPropagation(); if (e.type === "keydown") keys.add(e.key); else keys.delete(e.key); };
    document.addEventListener("keydown", key, true); document.addEventListener("keyup", key, true); off.push(() => { run = false; cancelAnimationFrame(raf); document.removeEventListener("keydown", key, true); document.removeEventListener("keyup", key, true); });
    c.onpointermove = (e) => { const r = c.getBoundingClientRect(); x = (e.clientX - r.left) / r.width * 720; };
    const scene = () => { const q = g.createLinearGradient(0, 0, 0, 420); q.addColorStop(0, "#16214a"); q.addColorStop(1, "#46619a"); g.fillStyle = q; g.fillRect(0, 0, 720, 420); g.fillStyle = "#eef4fa"; g.beginPath(); g.moveTo(0, 372); g.quadraticCurveTo(200, 346, 380, 372); g.quadraticCurveTo(560, 396, 720, 362); g.lineTo(720, 420); g.lineTo(0, 420); g.fill(); };
    const draw = (t) => { scene(); for (const o of items) { if (o.k === "coal") { g.fillStyle = "#22222c"; g.beginPath(); g.moveTo(o.x - 13, o.y + 8); g.lineTo(o.x - 8, o.y - 10); g.lineTo(o.x + 10, o.y - 12); g.lineTo(o.x + 15, o.y + 6); g.lineTo(o.x, o.y + 13); g.fill(); g.strokeStyle = "#ff6a3a"; g.lineWidth = 2; g.stroke(); } else if (o.k === "gift") { g.fillStyle = "#e0343e"; g.fillRect(o.x - 14, o.y - 12, 28, 26); g.fillStyle = "#ffd27a"; g.fillRect(o.x - 3, o.y - 12, 6, 26); g.fillRect(o.x - 14, o.y - 2, 28, 5); } else { g.strokeStyle = "#dff3ff"; g.lineWidth = 2.5; for (let a = 0; a < 3; a++) { const r = a * 1.047 + t / 600; g.beginPath(); g.moveTo(o.x - Math.cos(r) * 13, o.y - Math.sin(r) * 13); g.lineTo(o.x + Math.cos(r) * 13, o.y + Math.sin(r) * 13); g.stroke(); } } } g.fillStyle = "#b5432a"; g.fillRect(x - 46, 372, 92, 12); g.strokeStyle = "#ffd27a"; g.lineWidth = 4; g.beginPath(); g.moveTo(x - 52, 390); g.lineTo(x + 46, 390); g.quadraticCurveTo(x + 62, 388, x + 58, 374); g.stroke(); if (img.complete && img.naturalWidth) g.drawImage(img, x - 42, 300, 84, 84); else { g.fillStyle = "#e8862e"; g.beginPath(); g.arc(x, 350, 24, 0, 7); g.fill(); } g.fillStyle = "#fff"; g.font = "700 22px system-ui"; g.textAlign = "left"; g.fillText(`Score ${score}`, 14, 32); g.textAlign = "right"; g.fillText(`${Math.max(0, Math.ceil((tEnd - t) / 1000))}s`, 706, 32); };
    const tick = (t) => { if (!run) return; const dt = Math.min(.05, (t - last) / 1000); last = t; if (keys.has("ArrowLeft")) x -= 520 * dt; if (keys.has("ArrowRight")) x += 520 * dt; x = Math.max(46, Math.min(674, x)); if (t > next) { next = t + 420 - Math.min(240, (25000 - (tEnd - t)) / 90); const r = Math.random(); items.push({ x: 24 + Math.random() * 672, y: -20, v: 150 + Math.random() * 140 + (25000 - (tEnd - t)) / 130, k: r < .24 ? "coal" : r < .46 ? "gift" : "snow" }); } for (const o of items) { o.y += o.v * dt; if (!o.hit && o.y > 318 && o.y < 390 && Math.abs(o.x - x) < 56) { o.hit = true; score = Math.max(0, score + (o.k === "coal" ? -4 : o.k === "gift" ? 3 : 1)); ping("blip"); } } items = items.filter((o) => !o.hit && o.y < 440); draw(t); if (t >= tEnd) return end(); raf = requestAnimationFrame(tick); };
    const end = () => { run = false; keys.clear(); let got = 0; if (X.isSeason() && !settings.incognito && s.plays < 5) { s.plays++; got = X.earn(Math.min(40, Math.floor(score * .8) + 3)); } const pp = X.activePet(); if (pp) { pp.xp += Math.min(12, Math.floor(score / 3)); pp.joy = Math.min(100, pp.joy + 12); } X.bump("play"); X.save(); ping("done"); overlay.hidden = false; overlay.innerHTML = `<h2>Score ${score}</h2><p>${got ? `+${got} Snowbells` : "That one was just for fun."}${pp ? ` ${esc(pp.name)} had a great time.` : ""}</p><button class="btn btn-accent" type="button" id="xm-start">Play again</button>`; $("#xm-start", b).onclick = start; };
    const start = () => { overlay.hidden = true; items = []; score = 0; run = true; last = performance.now(); tEnd = last + 25000; next = last; raf = requestAnimationFrame(tick); };
    scene(); $("#xm-start", b).onclick = start;
  }
  const ui = { ping, confetti }, later = (f) => { b.innerHTML = `<p class="muted">Loading…</p>`; f().catch((e) => { if (b.isConnected) b.innerHTML = `<p class="muted">That didn't load. ${esc(e.message)}</p>`; }); };
  const arcade = () => later(async () => { const M = await import("../xmas/games.js"); if (!b.isConnected) return; off.push(M.mountArcade(b, X, ui)); }), workshopTab = () => later(async () => { const M = await import("../xmas/more.js"); if (b.isConnected) M.workshop(b, ui); }), frostbound = () => later(async () => { const M = await import("../xmas/frostbound.js"); if (!b.isConnected) return; off.push(M.mountFrostbound(b, X, ui)); }), passTab = () => later(async () => { const M = await import("../xmas/more.js"); if (b.isConnected) M.passPage(b, ui); }), monitors = () => later(async () => { const M = await import("../xmas/monitors.js"); if (b.isConnected) M.mountMonitorEvent(b, ui); }), birds = () => later(async () => { const M = await import("../xmas/birds.js"); if (!b.isConnected) return; const stop = await M.mountBirdHouse(b, ui); if (b.isConnected) off.push(stop); else stop?.(); }), houses = () => {
    const house = HOUSE_BY_SLUG[params[1]];
    if (house) return later(async () => { const M = await import("../xmas/petshop.js"); if (!b.isConnected) return; const stop = await M.mountShop(house, b, ui); if (b.isConnected) off.push(stop); else stop?.(); });
    b.innerHTML = `<p class="muted">Every shop on Pet Row has its own residents, exact odds, a mini-game and a walkable interior.</p><div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px"><a class="btn btn-accent" href="#world/petrow">Walk down Pet Row</a></div><div class="xm-tiles">${HOUSES.map((h) => `<a class="xm-tile" href="#xmas/houses/${h.slug}"><strong>${h.icon} ${esc(h.name)}</strong><span>${h.ids.filter((id) => s.pets[id]).length} of ${h.ids.length} ${esc(h.noun)}</span></a>`).join("")}<a class="xm-tile" href="#xmas/birds"><strong>🐦 Dawn Aviary Bird House</strong><span>${BIRD_IDS.filter((id) => s.pets[id]).length} of ${BIRD_IDS.length} birds</span></a><a class="xm-tile" href="#xmas/monitors"><strong>🦎 Sunscale Reptile House</strong><span>63 reptiles</span></a></div>`;
  };
  ({ hub, advent, newyear, quests, pets: () => pets(), monitors, birds, houses, well: () => well(), shop: () => shop(), tree: () => tree(), snowman, post, carols, globes, bakery, rink, aurora, exchange, parade, bingo, chronicle, almanac, snowflakes, sleighs, lanterns, bells: bellChoir, wreaths, sculptures, tasting, gingerbread, wheel, catch: snowCatch, frostbound, arcade, workshop: workshopTab, pass: passTab })[tab]();
  return () => off.splice(0).forEach((f) => f());
}

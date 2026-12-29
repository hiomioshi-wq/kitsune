// Unified Play & Interactive page: combines Arcade & Card Sanctuary, Visual Novels,
// and WebSim under one shared Play command bar with combined live metrics and quick-launch —
// no tabs, no split view. Keeps arcade.js, vn.js, and websim.js completely intact.
import { $, esc, icon } from "../util.js";
import { setCrumbs } from "../main.js";
import { unclaimedArcadeCount } from "./arcade.js";
import { loadCast, castKey, vnCatalog } from "./vn.js";

export async function render(view, name = "arcade", params = []) {
  const unclaimed = unclaimedArcadeCount();
  const catalog = vnCatalog();

  view.innerHTML = `
    <div class="kt-unified-page">
      <section class="page" style="margin-bottom:20px;padding:18px 20px;border-radius:16px;background:var(--surface);border:1px solid var(--line)">
        <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px;margin-bottom:12px">
          <div>
            <h1 class="h1" style="margin:0">Play &amp; Interactive</h1>
            <p class="muted" style="margin:4px 0 0">Arcade mini-games &amp; cards, ${catalog.length} playable visual novels, and WebSim together.</p>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap">
            <span class="pill${unclaimed ? " reading" : ""}">${unclaimed} Arcade rewards ready</span>
            <span class="pill">${catalog.length} visual novels</span>
          </div>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center">
          <button type="button" class="btn btn-sm btn-accent" id="pl-random-vn">${icon("play")}Play random VN</button>
          <button type="button" class="btn btn-sm" id="pl-jump-arcade">${icon("star")}Arcade &amp; Cards</button>
          <button type="button" class="btn btn-sm" id="pl-jump-vn">${icon("book")}Visual Novels</button>
          <button type="button" class="btn btn-sm" id="pl-jump-websim">${icon("spark")}WebSim</button>
        </div>
      </section>

      <section id="kt-sec-arcade" aria-label="Arcade & Card Sanctuary"></section>
      <section id="kt-sec-vn" aria-label="Visual Novels" style="margin-top:36px;padding-top:28px;border-top:1px solid var(--line)"></section>
      <section id="kt-sec-websim" aria-label="WebSim" style="margin-top:36px;padding-top:28px;border-top:1px solid var(--line)"></section>
    </div>
  `;

  const arcadeEl = $("#kt-sec-arcade", view);
  const vnEl = $("#kt-sec-vn", view);
  const websimEl = $("#kt-sec-websim", view);

  $("#pl-random-vn", view)?.addEventListener("click", () => {
    if (!catalog.length) return;
    const pick = catalog[Math.floor(Math.random() * catalog.length)];
    location.hash = "vn/" + encodeURIComponent(pick.id);
  });
  $("#pl-jump-arcade", view)?.addEventListener("click", () => arcadeEl?.scrollIntoView({ behavior: "smooth", block: "start" }));
  $("#pl-jump-vn", view)?.addEventListener("click", () => vnEl?.scrollIntoView({ behavior: "smooth", block: "start" }));
  $("#pl-jump-websim", view)?.addEventListener("click", () => websimEl?.scrollIntoView({ behavior: "smooth", block: "start" }));

  const [arcadeMod, vnMod, websimMod] = await Promise.all([
    import("./arcade.js"),
    import("./vn.js"),
    import("./websim.js"),
  ]);

  const disposers = [];
  const d1 = await arcadeMod.render(arcadeEl, "arcade", name === "arcade" ? params : []);
  if (typeof d1 === "function") disposers.push(d1);

  const d2 = await vnMod.render(vnEl, "vn", name === "vn" ? params : []);
  if (typeof d2 === "function") disposers.push(d2);

  const d3 = await websimMod.render(websimEl, "websim", name === "websim" ? params : []);
  if (typeof d3 === "function") disposers.push(d3);

  setCrumbs([["Play & Interactive", "arcade"]], view);

  if (name === "vn") {
    requestAnimationFrame(() => vnEl?.scrollIntoView({ behavior: "smooth", block: "start" }));
  } else if (name === "websim") {
    requestAnimationFrame(() => websimEl?.scrollIntoView({ behavior: "smooth", block: "start" }));
  }

  return () => { disposers.forEach((fn) => { try { fn(); } catch {} }); };
}

export { unclaimedArcadeCount, loadCast, castKey, vnCatalog };

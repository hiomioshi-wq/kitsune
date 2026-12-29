// Unified single-page Wikis & Lore: MediaWiki Wikis + Originals Lore.
// All features render together on one page (no tabs, no split view).
// Keeps wiki.js and lore.js and all of their functions completely intact.
import { $ } from "../util.js";
import { setCrumbs } from "../main.js";

function jumpBar(items) {
  return `<nav class="kt-merged-tabs" aria-label="Jump to section" style="margin-bottom:20px;display:flex;gap:8px;flex-wrap:wrap">
    ${items.map(([id, label]) => `<button type="button" class="chip" data-jump="${id}">${label}</button>`).join("")}
  </nav>`;
}

function wireJumps(view) {
  view.querySelectorAll("[data-jump]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = view.querySelector("#" + btn.dataset.jump);
      target?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  });
}

export async function render(view, name = "wiki", params = []) {
  const isLore = name === "lore";
  const wikiParams = isLore ? [] : params;
  const loreParams = isLore ? params : [];

  view.innerHTML = `
    <div class="page">
      <div class="page-head">
        <div>
          <h1 class="h1">Wikis &amp; Lore</h1>
          <p class="muted" style="margin:4px 0 0">Community wikis and the Originals Lore encyclopedia together on one page.</p>
        </div>
      </div>
      ${jumpBar([["suite-wiki", "Wikis"], ["suite-lore", "Originals Lore"]])}
      <section id="suite-wiki" data-suite-section="wiki" style="margin-bottom:36px">
        <div class="section-head" style="margin-bottom:12px">
          <h2 class="h2">Wikis</h2>
        </div>
        <div data-body="wiki"></div>
      </section>
      <hr style="border:0;border-top:1px solid var(--line);margin:32px 0">
      <section id="suite-lore" data-suite-section="lore">
        <div class="section-head" style="margin-bottom:12px">
          <h2 class="h2">Originals Lore</h2>
        </div>
        <div data-body="lore"></div>
      </section>
    </div>
  `;
  wireJumps(view);

  const wikiBody = $('[data-body="wiki"]', view);
  const loreBody = $('[data-body="lore"]', view);

  const [wikiMod, loreMod] = await Promise.all([
    import("./wiki.js"),
    import("./lore.js"),
  ]);

  const results = await Promise.allSettled([
    wikiMod.render(wikiBody, "wiki", wikiParams),
    loreMod.render(loreBody, "lore", loreParams),
  ]);

  setCrumbs([["Wikis & Lore", "wiki"]], view);

  if (isLore) {
    requestAnimationFrame(() => view.querySelector("#suite-lore")?.scrollIntoView({ behavior: "smooth", block: "start" }));
  }

  const disposers = results
    .filter((r) => r.status === "fulfilled" && typeof r.value === "function")
    .map((r) => r.value);

  return () => disposers.forEach((fn) => { try { fn(); } catch {} });
}

export { ensureWiki } from "./wiki.js";

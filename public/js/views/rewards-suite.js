// Unified single-page Rewards & Membership: Membership, Shared Books, and Collectibles Vault.
// All features render together on one page (no tabs, no split view).
// Keeps premium.js and collectibles.js completely intact.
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

export async function render(view, name = "premium", params = []) {
  const isCollectibles = name === "collectibles";
  const isShared = name === "shared";
  const premiumRoute = isShared ? "shared" : "premium";
  const premiumParams = isShared ? params : [];

  view.innerHTML = `
    <div class="page">
      <div class="page-head">
        <div>
          <h1 class="h1">Membership &amp; Collectibles Vault</h1>
          <p class="muted" style="margin:4px 0 0">Membership plans, shared books, and your Collectibles Vault together on one page.</p>
        </div>
      </div>
      ${jumpBar([["suite-premium", isShared ? "Shared Books & Membership" : "Membership & Shared Books"], ["suite-collectibles", "Collectibles Vault"]])}
      <section id="suite-premium" data-suite-section="premium" style="margin-bottom:36px">
        <div data-body="premium"></div>
      </section>
      <hr style="border:0;border-top:1px solid var(--line);margin:32px 0">
      <section id="suite-collectibles" data-suite-section="collectibles">
        <div data-body="collectibles"></div>
      </section>
    </div>
  `;
  wireJumps(view);

  const premiumBody = $('[data-body="premium"]', view);
  const collectiblesBody = $('[data-body="collectibles"]', view);

  const [premiumMod, collectiblesMod] = await Promise.all([
    import("./premium.js"),
    import("./collectibles.js"),
  ]);

  const results = await Promise.allSettled([
    premiumMod.render(premiumBody, premiumRoute, premiumParams),
    collectiblesMod.render(collectiblesBody, "collectibles", []),
  ]);

  setCrumbs([["Membership & Vault", "premium"]], view);

  if (isCollectibles) {
    requestAnimationFrame(() => view.querySelector("#suite-collectibles")?.scrollIntoView({ behavior: "smooth", block: "start" }));
  }

  const disposers = results
    .filter((r) => r.status === "fulfilled" && typeof r.value === "function")
    .map((r) => r.value);

  return () => disposers.forEach((fn) => { try { fn(); } catch {} });
}

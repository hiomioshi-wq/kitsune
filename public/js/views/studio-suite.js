// Unified Creative Studio: Manga Creator, Panel Studio & Writing Studio integrated together.
// Pulls live writing metrics (projects, word count, streak) and quick-create actions from write.js
// directly into the unified studio header alongside Manga Creator and Panel Studio controls.
// Every underlying module and exported function remains completely intact.
import { $, esc, icon, plural } from "../util.js";
import { setCrumbs } from "../main.js";

export async function render(view, name = "create", params = []) {
  const isPanels = name === "panels" || name === "manga-studio";
  const isWrite = name === "write";
  const createRoute = isPanels ? name : "create";
  const createParams = isWrite ? [] : params;
  const writeParams = isWrite ? params : [];

  const [createMod, writeMod] = await Promise.all([
    import("./create.js"),
    import("./write.js"),
  ]);

  const [projects, wStreak] = await Promise.all([
    writeMod.allProjects().catch(() => []),
    writeMod.writingStreak().catch(() => 0),
  ]);
  const totalWords = (projects || []).reduce((sum, p) => {
    const chWords = (p.chapters || []).reduce((cs, ch) => cs + (writeMod.countWords ? writeMod.countWords(ch.text || "") : 0), 0);
    return sum + chWords;
  }, 0);

  view.innerHTML = `
    <div class="page">
      <div class="page-head">
        <div>
          <h1 class="h1">Creative Studio</h1>
          <p class="muted" style="margin:4px 0 0">Manga Creator, Panel Studio, and Writing Studio in one unified workspace.</p>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap">
          <button type="button" class="btn btn-sm btn-accent" id="cs-new-write">${icon("plus")}New writing project</button>
          <a class="btn btn-sm" href="${isPanels ? "#create" : "#panels"}">${icon("edit")}${isPanels ? "Manga Creator" : "Panel Studio"}</a>
        </div>
      </div>

      <div class="statline" style="margin:16px 0 24px">
        <div class="stat">
          <div class="stat-top"><span class="k">${icon("book")}Writing projects</span></div>
          <div class="stat-val-row"><span class="v">${projects.length}</span><span class="s">${plural(totalWords, "word")}</span></div>
        </div>
        <div class="stat">
          <div class="stat-top"><span class="k">${icon("fire")}Writing streak</span></div>
          <div class="stat-val-row"><span class="v">${wStreak}</span><span class="s">${wStreak === 1 ? "day" : "days"}</span></div>
        </div>
        <div class="stat">
          <div class="stat-top"><span class="k">${icon("edit")}Active studio</span></div>
          <div class="stat-val-row"><span class="v" style="font-size:16px">${isPanels ? "Panel Studio" : isWrite ? "Writing" : "Manga Creator"}</span></div>
        </div>
      </div>

      <div id="cs-create-body" data-body="create"></div>
      <div id="cs-write-body" data-body="write" style="margin-top:32px;padding-top:24px;border-top:1px solid var(--line)"></div>
    </div>
  `;

  $("#cs-new-write", view)?.addEventListener("click", () => writeMod.newProject());

  const createBody = $('[data-body="create"]', view);
  const writeBody = $('[data-body="write"]', view);

  const results = await Promise.allSettled([
    createMod.render(createBody, createRoute, createParams),
    writeMod.render(writeBody, "write", writeParams),
  ]);

  setCrumbs([["Creative Studio", "create"]], view);

  if (isWrite) {
    requestAnimationFrame(() => writeBody.scrollIntoView({ behavior: "smooth", block: "start" }));
  }

  const disposers = results
    .filter((r) => r.status === "fulfilled" && typeof r.value === "function")
    .map((r) => r.value);

  return () => disposers.forEach((fn) => { try { fn(); } catch {} });
}

export { LICENSES, licenseLine, openCreatorPowerSuite, packComic, packText, renderTool, shareWork } from "./create.js";

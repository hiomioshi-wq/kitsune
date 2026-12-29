// Unified Reading Stats & Library Tools view
import { $, $$, esc, icon, fmtMinutes, today, plural } from "../util.js";
import { lib, kvGet, allProgress, streak, progressPct, settings } from "../store.js";
import { setCrumbs } from "../main.js";

const statsTabsHtml = (cur) => `<div class="tabs" role="tablist" style="margin-bottom:18px">
  <button role="tab" type="button" data-stab="overview" aria-selected="${cur === "overview"}">Overview</button>
  <button role="tab" type="button" data-stab="tools" aria-selected="${cur === "tools"}">Library tools</button>
</div>`;

function wireStatsTabs(view) {
  $$("[data-stab]", view).forEach((b) => {
    b.onclick = () => {
      location.hash = b.dataset.stab === "tools" ? "tools" : "stats";
    };
  });
}

export async function render(view, name = "stats", params = []) {
  const isTools = name === "tools" || params[0] === "tools";
  if (isTools) {
    const toolParams = name === "tools" ? params : params.slice(1);
    view.innerHTML = `<div class="page">${statsTabsHtml("tools")}<div data-stab-body></div></div>`;
    wireStatsTabs(view);
    const body = $("[data-stab-body]", view);
    const mod = await import("./tools.js");
    const dispose = await mod.render(body, "tools", toolParams);
    setCrumbs([["Stats & Tools", "stats"], ["Library tools", "tools"]], view);
    return dispose || null;
  }

  setCrumbs([["Stats & Tools", "stats"]], view);
  const [st, str, prog] = await Promise.all([
    kvGet("stats", { days: {} }),
    streak(),
    allProgress(),
  ]);
  const days = st?.days || {};
  const tKey = today();
  const todayStats = days[tKey] || { pages: 0, secs: 0 };

  let totalPages = 0, totalSecs = 0, weekPages = 0, weekSecs = 0;
  const last14 = [];
  for (let i = 13; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const k = today(d);
    const row = days[k] || { pages: 0, secs: 0 };
    last14.push({ k, label: d.toLocaleDateString(undefined, { weekday: "short" }).slice(0, 2), pages: row.pages || 0, secs: row.secs || 0 });
    if (i < 7) {
      weekPages += row.pages || 0;
      weekSecs += row.secs || 0;
    }
  }
  for (const row of Object.values(days)) {
    totalPages += row?.pages || 0;
    totalSecs += row?.secs || 0;
  }

  const maxP = Math.max(1, ...last14.map((d) => d.pages));
  const items = lib.items || [];
  const finished = items.filter((it) => prog[it.id] && progressPct(prog[it.id]) >= 100);
  const inProgress = items.filter((it) => prog[it.id] && progressPct(prog[it.id]) > 0 && progressPct(prog[it.id]) < 100);
  const byType = items.reduce((acc, it) => { acc[it.type || "other"] = (acc[it.type || "other"] || 0) + 1; return acc; }, {});
  const goal = Math.max(1, settings.goal || 20);
  const pctToday = Math.min(100, Math.round(((todayStats.pages || 0) / goal) * 100));

  view.innerHTML = `
    <div class="page">
      ${statsTabsHtml("overview")}
      <div class="page-head">
        <div>
          <h1 class="h1">Stats &amp; Tools</h1>
          <p class="muted" style="margin:4px 0 0">Your streaks, progress, library breakdown, and shelf tools in one place.</p>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap">
          <a class="btn btn-sm" href="#tools/pick">${icon("spark")}Pick for me</a>
          <a class="btn btn-sm" href="#notebook">${icon("highlight")}Notebook</a>
        </div>
      </div>

      <div class="statline" style="margin-top:16px">
        <div class="stat">
          <div class="stat-top"><span class="k">${icon("fire")}Streak</span></div>
          <div class="stat-val-row"><span class="v">${str}</span><span class="s">${str === 1 ? "day" : "days"}</span></div>
        </div>
        <div class="stat">
          <div class="stat-top"><span class="k">${icon("pages")}Today</span></div>
          <div class="stat-val-row"><span class="v">${todayStats.pages || 0}</span><span class="s">of ${goal} pages (${pctToday}%)</span></div>
          <div class="goal"><i style="width:${pctToday}%"></i></div>
        </div>
        <div class="stat">
          <div class="stat-top"><span class="k">${icon("clock")}This week</span></div>
          <div class="stat-val-row"><span class="v">${fmtMinutes(weekSecs)}</span><span class="s">${plural(weekPages, "page")}</span></div>
        </div>
        <div class="stat">
          <div class="stat-top"><span class="k">${icon("star")}Library</span></div>
          <div class="stat-val-row"><span class="v">${items.length}</span><span class="s">${finished.length} done · ${inProgress.length} reading</span></div>
        </div>
      </div>

      <section class="section" style="margin-top:24px">
        <div class="section-head"><h2 class="h2">Last 14 days</h2><span class="muted">${plural(totalPages, "page")} · ${fmtMinutes(totalSecs)} all time</span></div>
        <div style="display:grid;grid-template-columns:repeat(14,1fr);gap:6px;align-items:end;height:140px;padding:16px;border-radius:14px;background:var(--surface);border:1px solid var(--line)">
          ${last14.map((d) => {
            const h = d.pages ? Math.max(8, Math.round((d.pages / maxP) * 100)) : 2;
            const isToday = d.k === tKey;
            return `<div title="${esc(d.k)}: ${d.pages} pages" style="display:flex;flex-direction:column;align-items:center;gap:6px;height:100%;justify-content:flex-end">
              <div style="width:100%;max-width:28px;height:${h}%;border-radius:6px 6px 2px 2px;background:${isToday ? "var(--accent)" : d.pages ? "var(--accent-soft, color-mix(in srgb, var(--accent) 55%, transparent))" : "var(--line)"}"></div>
              <span style="font-size:10px;color:${isToday ? "var(--fg)" : "var(--muted)"};font-weight:${isToday ? "700" : "400"}">${esc(d.label)}</span>
            </div>`;
          }).join("")}
        </div>
      </section>

      <section class="section" style="margin-top:24px">
        <div class="section-head"><h2 class="h2">By format</h2></div>
        <div class="chips">
          ${Object.entries(byType).sort((a, b) => b[1] - a[1]).map(([type, count]) =>
            `<span class="chip">${esc(type)}: <strong>${count}</strong></span>`
          ).join("") || `<span class="muted">No items in your library yet.</span>`}
        </div>
      </section>
    </div>
  `;
  wireStatsTabs(view);
  return null;
}

export async function renderTool(_id, view) {
  return render(view);
}

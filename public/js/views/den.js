// The Den page: your fox, its tails, today's quests and the coats you've unlocked.
import { $, $$, esc, icon, toast } from "../util.js";
import { setCrumbs } from "../main.js";
import { denState, foxSvg, FURS, SHOP_FURS, LEVELS, RANKS, setFur, celebrate } from "../den.js";
import { loadCurrency } from "../currency.js";

const fmt = (n) => Number(n).toLocaleString();

export async function render(view) {
  setCrumbs([["Den", "den"]]);
  let badgeFilter = "all";
  const draw = async () => {
    const [s, cur] = await Promise.all([denState(), loadCurrency()]);
    const unlockedShopCoats = new Set(cur?.unlocked || []);
    const doneToday = s.quests.filter((q) => q.done).length;
    const earnedBadges = s.badges.filter((b) => b.unlocked).length;
    const visibleBadges = s.badges.filter((b) => badgeFilter === "all" || (badgeFilter === "earned" ? b.unlocked : !b.unlocked));
    const nextBadge = s.badges.find((b) => !b.unlocked);
    const FOX_QUOTES = [
      "Kit's ears perk up! Ready for another chapter?",
      "Soft tail swish. A five-minute story sounds cozy.",
      "Kit nudges your bookmark toward you.",
      "Every page you turn makes the lantern glow brighter.",
      "Purr… or whatever sound a nine-tailed fox makes."
    ];
    let pets = Number(localStorage.getItem("kitsune.denPets") || "0");
    view.innerHTML = `
    <div class="den">
      <section class="den-hero" style="--fur:${s.fur[2].startsWith("url") ? "#7b5cff" : s.fur[2]}">
        <div class="den-sky" aria-hidden="true">${Array.from({ length: 40 }, (_, i) => `<i style="left:${(i * 47) % 100}%;top:${(i * 29) % 70}%;--d:${(i % 9) * 0.4}s"></i>`).join("")}</div>
        <div class="den-stage">
          <button type="button" class="den-pet-btn" id="den-pet-btn" aria-label="Pet your fox">
            ${foxSvg(s.level, s.fur, { size: 320 })}
            <span class="den-pet-hint">Tap to pet</span>
          </button>
          <div class="den-speech" id="den-fox-say" aria-live="polite" hidden></div>
        </div>
        <div class="den-info">
          <p class="eyebrow">Kitsune Den · Level ${s.level} of 9</p>
          <h1 class="den-rank">${esc(s.rank[0])}</h1>
          <p class="den-flavour">${esc(s.rank[1])}</p>
          <div class="den-xp" role="progressbar" aria-valuemin="${s.lo}" aria-valuemax="${s.hi ?? s.xp}" aria-valuenow="${s.xp}" aria-label="Experience">
            <div class="den-xp-bar"><i style="width:${(s.pct * 100).toFixed(1)}%"></i></div>
            <div class="den-xp-l"><strong>${fmt(s.xp)} XP</strong><span>${s.hi ? `${fmt(s.hi - s.xp)} to the ${["", "", "second", "third", "fourth", "fifth", "sixth", "seventh", "eighth", "ninth"][s.level + 1]} tail` : "Every tail grown"}</span></div>
          </div>
          <div class="den-tailrow" aria-label="${s.level} of 9 tails">${Array.from({ length: 9 }, (_, i) => `<span class="${i < s.level ? "on" : ""}" title="${RANKS[i][0]}"></span>`).join("")}</div>
        </div>
      </section>

      <div class="den-grid">
        <section class="panel den-quests">
          <div class="section-head" style="margin-bottom:12px"><h2 class="h3" style="margin:0">Today's quests</h2><span class="pill">${doneToday} / ${s.quests.length}</span></div>
          <ul>${s.quests.map((q) => `<li class="${q.done ? "done" : "is-open"}" data-quest="${esc(q.label)}">
            <span class="den-q-check">${q.done ? icon("check") : ""}</span>
            <span class="den-q-main"><strong>${esc(q.label)}</strong><span class="den-q-bar"><i style="width:${Math.round((q.have / q.need) * 100)}%"></i></span></span>
            <span class="den-q-reward">${q.done ? "Earned" : "+20 XP"}</span>
            <span class="den-q-n mono">${q.done ? "✓" : `${q.have}/${q.need}`}</span></li>`).join("")}</ul>
          <p class="hint" style="margin:12px 0 0">Quests reset at midnight. Finish any quest for +20 XP.</p>
          <button class="btn btn-accent" type="button" id="den-read" style="margin-top:14px">${icon("book")} Start reading</button>
        </section>

        <section class="panel den-earn">
          <h2 class="h3">Where your XP came from</h2>
          <div class="den-parts">${s.parts.map(([label, n, per]) => `<div><span>${esc(label)}</span><span class="mono muted">${fmt(n)} × ${per}</span><strong class="mono">${fmt(n * per)}</strong></div>`).join("")}</div>
        </section>
      </div>

      <section class="section" aria-labelledby="den-badges-title">
        <div class="section-head"><div><h2 class="h2" id="den-badges-title">Reading badges</h2><p class="lede" style="margin-top:4px">Milestones from the pages, listening, and library activity that grew your fox.</p></div><span class="pill">${earnedBadges} / ${s.badges.length} earned</span></div>
        ${nextBadge ? `<div class="panel den-next-badge"><span class="den-badge-medallion is-next" aria-hidden="true">${nextBadge.mark}</span><div style="flex:1;min-width:0"><strong>Next: ${esc(nextBadge.name)}</strong><p class="hint" style="margin:3px 0">${esc(nextBadge.detail)} ${fmt(nextBadge.have)} / ${fmt(nextBadge.need)}</p><div role="progressbar" aria-label="Progress toward ${esc(nextBadge.name)}" aria-valuemin="0" aria-valuemax="${nextBadge.need}" aria-valuenow="${nextBadge.have}" style="height:6px;border-radius:99px;background:var(--line,#ddd);overflow:hidden"><i style="display:block;width:${Math.round(nextBadge.pct * 100)}%;height:100%;background:var(--accent,#8b68e8)"></i></div></div></div>` : `<p class="status">Every reading badge is yours. The fox bows to your library.</p>`}
        <div class="px-row" role="group" aria-label="Filter reading badges" style="margin-bottom:12px">${[["all", `All (${s.badges.length})`], ["earned", `Earned (${earnedBadges})`], ["locked", `In progress (${s.badges.length - earnedBadges})`]].map(([key, label]) => `<button class="btn ${badgeFilter === key ? "btn-accent" : ""}" type="button" data-den-badge-filter="${key}" aria-pressed="${badgeFilter === key}">${label}</button>`).join("")}</div>
        <div class="den-badges-grid" role="list" aria-label="Reading badge collection">
          ${visibleBadges.map((b) => `<article class="panel den-badge-card${b.unlocked ? " is-earned" : " is-locked"}" role="listitem"><span class="den-badge-medallion${b.unlocked ? " is-earned" : ""}" aria-hidden="true">${b.mark}</span><div style="min-width:0;flex:1"><div style="display:flex;gap:8px;justify-content:space-between;align-items:baseline"><strong>${esc(b.name)}</strong><span class="pill">${b.unlocked ? "Earned" : `${fmt(b.have)} / ${fmt(b.need)}`}</span></div><p class="hint" style="margin:5px 0 8px">${esc(b.detail)}</p>${!b.unlocked ? `<div role="progressbar" aria-label="Progress toward ${esc(b.name)}" aria-valuemin="0" aria-valuemax="${b.need}" aria-valuenow="${b.have}" style="height:5px;border-radius:99px;background:var(--line,#ddd);overflow:hidden"><i style="display:block;width:${Math.round(b.pct * 100)}%;height:100%;background:var(--accent,#8b68e8)"></i></div>` : ""}</div></article>`).join("") || `<p class="hint">No badges in this filter yet. Your next milestone is above.</p>`}
        </div>
      </section>

      <section class="section">
        <div class="section-head"><div><h2 class="h2">Coats</h2><p class="lede" style="margin-top:4px">Each new tail unlocks a new coat for your fox. More coats are in the <a href="#treasury">Treasury</a>.</p></div><a class="pill" href="#treasury">🪙 ${fmt(cur.balance)} Koban</a></div>
        <div class="den-furs">${FURS.map((f, i) => { const open = i < s.level, on = s.fur[0] === f[0];
          return `<button class="den-fur ${on ? "on" : ""} ${open ? "" : "is-locked"}" type="button" data-fur="${f[0]}" ${open ? "" : "disabled"} aria-pressed="${on}">
            <span class="den-fur-fox">${foxSvg(open ? Math.min(s.level, 3) : 1, f, { size: 96, wisps: false })}</span>
            <strong>${esc(f[1])}</strong><small>${open ? (on ? "Wearing" : "Wear this") : `🔒 Level ${i + 1}`}</small></button>`; }).join("")}
          ${SHOP_FURS.map((f) => { const open = unlockedShopCoats.has(`coat-${f[0]}`), on = s.fur[0] === f[0];
          return `<button class="den-fur ${on ? "on" : ""} ${open ? "" : "is-locked"}" type="button" data-fur="${f[0]}" ${open ? "" : "disabled"} aria-pressed="${on}">
            <span class="den-fur-fox">${foxSvg(open ? Math.min(s.level, 3) : 1, f, { size: 96, wisps: false })}</span>
            <strong>${esc(f[1])}</strong><small>${open ? (on ? "Wearing" : "Wear this") : "🔒 Treasury"}</small></button>`; }).join("")}</div>
      </section>

      <section class="section">
        <div class="section-head"><h2 class="h2">The nine tails</h2></div>
        <ol class="den-ladder">${RANKS.map(([name, line], i) => `<li class="${i < s.level ? "on" : ""} ${i === s.level - 1 ? "now" : ""}">
          <span class="den-l-n">${i + 1}</span><span><strong>${esc(name)}</strong><small>${esc(line)}</small></span><span class="mono muted">${fmt(LEVELS[i])} XP</span></li>`).join("")}</ol>
        <p class="hint">XP comes from the reading this device has counted: pages, minutes, reading days, finished titles, highlights and quests. <button class="link-btn" type="button" id="den-replay">Replay the level-up</button></p>
      </section>
    </div>`;
    $$('[data-den-badge-filter]', view).forEach((b) => b.addEventListener("click", () => { badgeFilter = b.dataset.denBadgeFilter; draw(); }));
    $$('[data-fur]', view).forEach((b) => b.addEventListener("click", () => { setFur(b.dataset.fur); const coat = [...FURS, ...SHOP_FURS].find((f) => f[0] === b.dataset.fur); toast(`Your fox is wearing ${coat[1]}.`); draw(); }));
    const petBtn = $("#den-pet-btn", view);
    const foxSay = $("#den-fox-say", view);
    petBtn?.addEventListener("click", () => {
      pets++;
      try { localStorage.setItem("kitsune.denPets", String(pets)); } catch {}
      petBtn.classList.remove("is-petted");
      void petBtn.offsetWidth;
      petBtn.classList.add("is-petted");
      const burst = document.createElement("span");
      burst.className = "den-pet-heart";
      burst.textContent = pets % 3 === 0 ? "✦" : "♥";
      petBtn.append(burst);
      setTimeout(() => burst.remove(), 900);
      if (foxSay) {
        foxSay.textContent = FOX_QUOTES[pets % FOX_QUOTES.length];
        foxSay.hidden = false;
      }
    });
    $$(".den-quests li.is-open", view).forEach((li) => {
      li.addEventListener("click", () => $("#den-read", view)?.click());
    });
    $("#den-read", view).onclick = async () => {
      const st = await import("../store.js"); const p = await st.allProgress();
      const it = st.lib.items.filter((i) => p[i.id] && st.progressPct(p[i.id]) < 100).sort((a, b) => (p[b.id].updated || 0) - (p[a.id].updated || 0))[0];
      if (it) (await import("./common.js")).openItem(it); else location.hash = "books/free";
    };
    $("#den-replay", view).onclick = () => celebrate(s);
  };
  await draw();
}

// Starlight Observatory: trace 6 World constellations in order on a night-sky canvas for mon, Astral Motes, and Renown.
import { esc, today } from "../util.js";

const CONSTELLATIONS = [
  { id: "ninetail", name: "The Nine-Tail", pts: [[90, 180], [150, 140], [220, 150], [280, 110], [340, 140], [390, 90]], mon: 45, motes: 12 },
  { id: "boat", name: "The Paper Boat", pts: [[120, 170], [200, 210], [300, 210], [380, 170], [250, 95]], mon: 40, motes: 10 },
  { id: "owl", name: "The Clockwork Owl", pts: [[170, 90], [250, 120], [330, 90], [300, 190], [200, 190]], mon: 45, motes: 12 },
  { id: "crown", name: "The Emerald Crown", pts: [[110, 180], [150, 100], [250, 145], [350, 100], [390, 180]], mon: 50, motes: 14 },
  { id: "nightjar", name: "The Nightjar", pts: [[95, 130], [190, 110], [260, 155], [340, 120], [410, 145]], mon: 40, motes: 10 },
  { id: "lantern", name: "The Ninth Lantern", pts: [[250, 70], [195, 130], [210, 210], [290, 210], [305, 130]], mon: 60, motes: 16 },
];

export function createStargaze(o) {
  const { s, panel, toast, ping, save, hud, addRenown, kvGet, kvSet } = o;
  let st = s.stargaze;
  if (!st || typeof st !== "object" || Array.isArray(st)) st = s.stargaze = {};
  if (!st.done || typeof st.done !== "object" || Array.isArray(st.done)) st.done = {};
  const validIds = new Set(CONSTELLATIONS.map(({ id }) => id));
  st.done = Object.fromEntries(Object.entries(st.done).filter(([id, date]) => validIds.has(id) && typeof date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(date)));
  if (typeof st.day !== "string") st.day = "";
  if (typeof st.coopMonth !== "string") st.coopMonth = "";

  let curIdx = 0;
  let step = 0;
  let draftFor = "";

  async function open(idx = curIdx, focus = "") {
    curIdx = (idx + CONSTELLATIONS.length) % CONSTELLATIONS.length;
    const c = CONSTELLATIONS[curIdx];
    if (draftFor !== c.id) { draftFor = c.id; step = 0; }
    const aligned = !!st.done[c.id];
    const count = CONSTELLATIONS.filter((x) => st.done[x.id]).length;
    const monthKey = today().slice(0, 7);
    const isLanternNight = Number(today().slice(-2)) === 15;
    let coop = { month: monthKey, total: 0 };
    if (kvGet && kvSet) {
      coop = (await kvGet("lantern-night-coop", coop)) || coop;
      if (coop.month !== monthKey) coop = { month: monthKey, total: 0 };
    }
    if (!coop || typeof coop !== "object" || Array.isArray(coop)) coop = { month: monthKey, total: 0 };
    coop.total = Number.isSafeInteger(coop.total) && coop.total >= 0 ? coop.total : 0;
    const foxLit = coop.total >= 50;
    const log = Object.entries(st.done).sort((a, b) => b[1].localeCompare(a[1]))
      .map(([id, date]) => `<li><strong>${esc(CONSTELLATIONS.find((item) => item.id === id)?.name || id)}</strong><span>${esc(date)}</span></li>`).join("");

    panel(`Starlight Observatory · ${count}/${CONSTELLATIONS.length}`, `
      <p class="muted">Select the numbered stars in order (1 → ${c.pts.length}) to align <strong>${esc(c.name)}</strong>. Earns <strong>+${c.mon} mon</strong>, <strong>+${c.motes} Astral Motes</strong>, and <strong>+25 Renown</strong>!</p>
      <div class="se-good" style="margin-bottom:10px">
        <span><strong>🦊 Giant Fox Constellation (Lantern Night Co-op${isLanternNight ? " · TONIGHT!" : ""})</strong><small>Shared Lanterns this month: <b>${coop.total}/50</b> ${foxLit ? "· Giant Fox Lit! ✨" : ""}</small></span>
        <button type="button" class="btn btn-sm btn-accent" id="sg-coop" ${s.mon < 15 ? "disabled" : ""}>Light Lantern (15)</button>
      </div>
      <canvas id="sg-cv" aria-hidden="true" width="500" height="270" style="width:100%;max-width:520px;border-radius:12px;border:2px solid #7fd0ff;background:#070b20;cursor:pointer"></canvas>
      <div class="px-row" style="margin-top:10px">
        <button type="button" class="btn" id="sg-pv">Previous constellation</button>
        <strong id="sg-heading" tabindex="-1" ${focus === "heading" ? "data-refocus" : ""}>${esc(c.name)}${aligned ? ", aligned" : ""}</strong>
        <button type="button" class="btn" id="sg-nx">Next constellation</button>
      </div>
      <p id="sg-progress" role="status" aria-live="polite" aria-atomic="true">${aligned ? "All stars connected." : `${step} of ${c.pts.length} stars connected. Select star ${step + 1}.`}</p>
      <details class="sg-journal"><summary>Sky journal · ${count} alignment${count === 1 ? "" : "s"}</summary>
        ${log ? `<ol class="wd-list">${log}</ol>` : '<p class="muted">Your first alignment will be recorded here.</p>'}
      </details>
      ${aligned ? "" : `<div class="chips" role="group" aria-label="Connect stars" aria-describedby="sg-progress">
        ${c.pts.map((_, i) => `<button type="button" class="btn" data-star="${i}" aria-current="${i === step ? "step" : "false"}" ${i < step ? "disabled" : ""}>Star ${i + 1}</button>`).join("")}
      </div>`}
    `, (e) => {
      const coopBtn = e.querySelector("#sg-coop");
      if (coopBtn) coopBtn.onclick = async () => {
        if (coopBtn.disabled || s.mon < 15 || !kvGet || !kvSet) return;
        coopBtn.disabled = true;
        s.mon -= 15;
        let cur;
        try {
          cur = (await kvGet("lantern-night-coop", { month: monthKey, total: 0 })) || { month: monthKey, total: 0 };
          if (!cur || typeof cur !== "object" || Array.isArray(cur) || cur.month !== monthKey) cur = { month: monthKey, total: 0 };
          cur.total = Number.isSafeInteger(cur.total) && cur.total >= 0 ? cur.total : 0;
          cur.total += 1;
          await kvSet("lantern-night-coop", cur);
        } catch (error) {
          s.mon += 15;
          coopBtn.disabled = false;
          toast(error?.message || "Could not add your lantern. Your mon were restored.");
          return;
        }
        addRenown?.(20);
        if (cur.total >= 50 && st.coopMonth !== monthKey) {
          st.coopMonth = monthKey;
          s.mon += 100;
          toast("The Giant Fox Constellation blazes across the sky! +100 mon & +20 Renown!");
        } else {
          toast(`Added your lantern to the Giant Fox (${cur.total}/50)! +20 Renown.`);
        }
        ping("done"); save(); hud(); open(curIdx);
      };
      const cv = e.querySelector("#sg-cv");
      const g = cv.getContext("2d");
      const progress = e.querySelector("#sg-progress");
      const stars = [...e.querySelectorAll("[data-star]")];

      const draw = () => {
        if (!g) return;
        g.fillStyle = "#070b20";
        g.fillRect(0, 0, 500, 270);
        g.fillStyle = "#fff";
        for (let i = 0; i < 90; i++) {
          g.globalAlpha = 0.2 + (i % 4) * 0.15;
          g.fillRect((i * 137) % 500, (i * 79) % 270, 1.5, 1.5);
        }
        g.globalAlpha = 1;

        const lim = aligned ? c.pts.length : step;
        if (lim > 1) {
          g.strokeStyle = aligned ? "#7dff8a" : "#7fd0ff";
          g.lineWidth = 2.5;
          g.beginPath();
          for (let i = 0; i < lim; i++) {
            const [x, y] = c.pts[i];
            if (i === 0) g.moveTo(x, y); else g.lineTo(x, y);
          }
          g.stroke();
        }

        c.pts.forEach(([x, y], i) => {
          const lit = aligned || i < step;
          const next = !aligned && i === step;
          g.fillStyle = lit ? "#ffd84d" : next ? "#7fd0ff" : "#5a6a9a";
          g.beginPath();
          g.arc(x, y, next ? 11 : 8, 0, Math.PI * 2);
          g.fill();
          g.fillStyle = "#070b20";
          g.font = "900 11px system-ui";
          g.textAlign = "center";
          g.textBaseline = "middle";
          g.fillText(String(i + 1), x, y);
        });
      };

      draw();

      const connect = (index, keyboard = false) => {
        if (st.done[c.id]) return;
        if (index !== step) {
          progress.textContent = `Select star ${step + 1} next. ${step} of ${c.pts.length} connected.`;
          ping("blip");
          return;
        }
        step++;
        ping("choice");
        if (step === c.pts.length) {
          st.done[c.id] = today();
          s.mon += c.mon;
          s.nexus ||= {};
          s.nexus.motes = (s.nexus.motes || 0) + c.motes;
          addRenown?.(25);
          ping("done");
          toast(`Aligned ${c.name}! +${c.mon} mon & +${c.motes} Astral Motes!`);
          save(); hud();
          step = 0;
          draftFor = "";
          open(curIdx, "heading");
          return;
        }
        stars[index]?.setAttribute("disabled", "");
        progress.textContent = `${step} of ${c.pts.length} stars connected. Select star ${step + 1}.`;
        if (keyboard) stars[step]?.focus({ preventScroll: true });
        draw();
      };
      stars.forEach((button, index) => {
        button.onclick = () => { if (index >= step) connect(index, true); };
      });
      cv.onclick = (event) => {
        if (st.done[c.id]) return;
        const bounds = cv.getBoundingClientRect();
        const x = ((event.clientX - bounds.left) * 500) / bounds.width;
        const y = ((event.clientY - bounds.top) * 270) / bounds.height;
        const [targetX, targetY] = c.pts[step];
        if (Math.hypot(x - targetX, y - targetY) < 26) connect(step);
        else ping("blip");
      };

      e.querySelector("#sg-pv").onclick = () => open(curIdx - 1, "heading");
      e.querySelector("#sg-nx").onclick = () => open(curIdx + 1, "heading");
    });
  }

  return { open: () => open(), state: st };
}

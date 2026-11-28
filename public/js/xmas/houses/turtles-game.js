// Lilypad Hop: hop across 4 pond lanes collecting pond berries and dodging spiky reeds!
export default function mount(el, api) {
  const LANES = 4, slow = !!api.unhurried;
  let lane = 1, score = 0, lives = slow ? 4 : 3, left = 32, running = false, dead = false, raf = 0, last = 0, spawnT = 0;
  const items = [];
  const lanePct = (l) => ((l + 0.5) / LANES) * 100;

  el.innerHTML = `
    <div data-stage style="position:relative;max-width:420px;height:300px;margin:0 auto;overflow:hidden;border-radius:14px;background:linear-gradient(#2c6c68,#163c44);color:#fff;font:600 13px system-ui,sans-serif;touch-action:none;user-select:none">
      <div style="position:absolute;left:10px;right:10px;top:8px;display:flex;justify-content:space-between;z-index:3"><span data-sc>0 berries</span><span data-lv>♥♥♥</span><span data-tm>32s</span></div>
      <div data-layer></div>
      <div data-player style="position:absolute;left:${lanePct(1)}%;bottom:16px;width:54px;margin-left:-27px;transition:left .08s;z-index:2">${api.svg("tu_painted", { size: 54, stage: 1, mood: "happy" })}</div>
      <div data-cover style="position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;padding:16px;text-align:center;background:rgba(14,32,38,.9);z-index:4">
        <strong style="font-size:17px">Lilypad Hop</strong>
        <span style="max-width:260px;line-height:1.4">Catch pond berries (🫐) and golden lotuses (🪷 +2) while dodging spiky reeds (🌵)!</span>
        <button type="button" class="btn btn-accent" data-start>Start Hopping</button>
        <small style="color:#b8f0d8">Tap left/right or use ← → / A D</small>
      </div>
    </div>
    <p data-say aria-live="polite" style="margin:6px 0 0;text-align:center;min-height:1.4em;color:#ffe8b8;font-weight:600"></p>`;

  const q = (s) => el.querySelector(s);
  const stage = q("[data-stage]"), layer = q("[data-layer]"), player = q("[data-player]"), cover = q("[data-cover]"), say = q("[data-say]");

  function setLane(l) {
    lane = Math.max(0, Math.min(LANES - 1, l));
    player.style.left = `${lanePct(lane)}%`;
  }

  function hud() {
    q("[data-sc]").textContent = `${score} berries`;
    q("[data-lv]").textContent = "♥".repeat(Math.max(0, lives));
    q("[data-tm]").textContent = `${Math.max(0, Math.ceil(left))}s`;
  }

  function tick(now) {
    if (dead || !running) return;
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    left -= dt;
    if ((spawnT -= dt) <= 0) {
      spawnT = slow ? 0.8 : 0.6;
      const r = Math.random();
      const kind = r < 0.24 ? "reed" : r < 0.38 ? "lotus" : "berry";
      const l = Math.floor(Math.random() * LANES);
      const node = document.createElement("div");
      node.style.cssText = `position:absolute;left:${lanePct(l)}%;top:-28px;transform:translateX(-50%);font-size:24px;pointer-events:none`;
      node.textContent = kind === "reed" ? "🌵" : kind === "lotus" ? "🪷" : "🫐";
      layer.appendChild(node);
      items.push({ l, y: -28, kind, node, vy: (slow ? 120 : 165) + Math.random() * 45 });
    }
    for (let i = items.length - 1; i >= 0; i--) {
      const it = items[i];
      it.y += it.vy * dt;
      it.node.style.top = `${it.y}px`;
      if (it.y > 235 && it.y < 275 && it.l === lane) {
        it.node.remove(); items.splice(i, 1);
        if (it.kind === "reed") { lives--; say.textContent = "Ouch, spiky reed!"; api.ping("choice"); }
        else { const pts = it.kind === "lotus" ? 2 : 1; score += pts; say.textContent = pts > 1 ? "Golden lotus! +2" : ""; api.ping("blip"); }
        hud();
      } else if (it.y > 310) {
        it.node.remove(); items.splice(i, 1);
      }
    }
    hud();
    if (left <= 0 || lives <= 0) {
      running = false;
      api.done(score);
      return;
    }
    raf = requestAnimationFrame(tick);
  }

  q("[data-start]").onclick = () => { cover.hidden = true; running = true; last = performance.now(); hud(); raf = requestAnimationFrame(tick); };
  stage.onpointerdown = (e) => {
    if (!running) return;
    const r = stage.getBoundingClientRect();
    setLane(Math.floor(((e.clientX - r.left) / r.width) * LANES));
  };
  const onKey = (e) => {
    if (!running) return;
    if (e.key === "ArrowLeft" || e.key.toLowerCase() === "a") { e.preventDefault(); setLane(lane - 1); }
    if (e.key === "ArrowRight" || e.key.toLowerCase() === "d") { e.preventDefault(); setLane(lane + 1); }
  };
  window.addEventListener("keydown", onKey);
  return () => { dead = true; cancelAnimationFrame(raf); window.removeEventListener("keydown", onKey); };
}

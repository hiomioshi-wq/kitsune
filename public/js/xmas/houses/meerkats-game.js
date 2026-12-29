// Lookout Scramble: dart across 4 sandstone burrows collecting figs & golden scarabs, dodging tumbleweeds!
export default function mount(el, api) {
  const LANES = 4, slow = !!api.unhurried;
  let lane = 1, score = 0, lives = slow ? 4 : 3, left = 32, running = false, dead = false, raf = 0, last = 0, spawnT = 0;
  const items = [];
  const lanePct = (l) => ((l + 0.5) / LANES) * 100;

  el.innerHTML = `
    <div data-stage style="position:relative;max-width:420px;height:300px;margin:0 auto;overflow:hidden;border-radius:14px;background:linear-gradient(#f0b468,#7c3e24);color:#fff;font:600 13px system-ui,sans-serif;touch-action:none;user-select:none">
      <div style="position:absolute;left:10px;right:10px;top:8px;display:flex;justify-content:space-between;z-index:3;text-shadow:0 1px 3px rgba(0,0,0,.5)"><span data-sc>0 figs</span><span data-lv>♥♥♥</span><span data-tm>32s</span></div>
      <div data-layer></div>
      <div data-player style="position:absolute;left:${lanePct(1)}%;bottom:14px;width:54px;margin-left:-27px;transition:left .08s;z-index:2">${api.svg("mk_sentry", { size: 54, stage: 1, mood: "happy" })}</div>
      <div data-cover style="position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;padding:16px;text-align:center;background:rgba(48,24,14,.92);z-index:4">
        <strong style="font-size:17px">Lookout Scramble</strong>
        <span style="max-width:260px;line-height:1.4">Catch roasted figs (🥜 +1) and golden scarabs (✨ +3) while dodging tumbleweeds (🌾)!</span>
        <button type="button" class="btn btn-accent" data-start>Start Watch</button>
        <small style="color:#ffd878">Tap lane or use ← → / A D</small>
      </div>
    </div>
    <p data-say aria-live="polite" style="margin:6px 0 0;text-align:center;min-height:1.4em;color:#ffe8c4;font-weight:600"></p>`;

  const q = (s) => el.querySelector(s);
  const stage = q("[data-stage]"), layer = q("[data-layer]"), player = q("[data-player]"), cover = q("[data-cover]"), say = q("[data-say]");
  function setLane(l) { lane = Math.max(0, Math.min(LANES - 1, l)); player.style.left = `${lanePct(lane)}%`; }
  function hud() { q("[data-sc]").textContent = `${score} figs`; q("[data-lv]").textContent = "♥".repeat(Math.max(0, lives)); q("[data-tm]").textContent = `${Math.max(0, Math.ceil(left))}s`; }
  function end() {
    running = false; cancelAnimationFrame(raf);
    cover.innerHTML = `<strong style="font-size:18px">Watch complete! ${score} figs</strong><button type="button" class="btn btn-accent" data-again>Play Again</button>`;
    cover.style.display = "flex";
    cover.querySelector("[data-again]").onclick = start;
    api.done?.(score);
  }
  function step(now) {
    if (!running || dead) return;
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    left -= dt;
    if (left <= 0) return end();
    spawnT -= dt;
    if (spawnT <= 0) {
      spawnT = slow ? 0.85 : 0.58;
      const l = Math.floor(Math.random() * LANES), r = Math.random();
      const kind = r < 0.27 ? "bad" : r < 0.43 ? "gold" : "good";
      const node = document.createElement("div");
      node.textContent = kind === "bad" ? "🌾" : kind === "gold" ? "✨" : "🥜";
      node.style.cssText = `position:absolute;left:${lanePct(l)}%;top:-26px;font-size:24px;transform:translateX(-50%)`;
      layer.appendChild(node);
      items.push({ l, y: -26, kind, node, spd: (slow ? 120 : 165) + Math.random() * 48 });
    }
    for (let i = items.length - 1; i >= 0; i--) {
      const it = items[i];
      it.y += it.spd * dt;
      it.node.style.top = `${it.y}px`;
      if (it.y > 225 && it.y < 276 && it.l === lane) {
        it.node.remove(); items.splice(i, 1);
        if (it.kind === "bad") { lives--; say.textContent = "Bonked by a tumbleweed!"; if (lives <= 0) return end(); }
        else { score += it.kind === "gold" ? 3 : 1; say.textContent = it.kind === "gold" ? "✨ Golden scarab +3!" : "🥜 Crunchy fig +1!"; }
      } else if (it.y > 310) { it.node.remove(); items.splice(i, 1); }
    }
    hud();
    raf = requestAnimationFrame(step);
  }
  function start() {
    items.forEach((it) => it.node.remove()); items.length = 0;
    score = 0; lives = slow ? 4 : 3; left = 32; spawnT = 0.28; running = true;
    cover.style.display = "none"; say.textContent = ""; last = performance.now(); hud();
    raf = requestAnimationFrame(step);
  }
  const onKey = (e) => {
    if (!running) return;
    if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") setLane(lane - 1);
    if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") setLane(lane + 1);
  };
  window.addEventListener("keydown", onKey);
  stage.onclick = (e) => { if (!running) return; const r = stage.getBoundingClientRect(); setLane(Math.floor(((e.clientX - r.left) / r.width) * LANES)); };
  q("[data-start]").onclick = start;
  return () => { dead = true; running = false; cancelAnimationFrame(raf); window.removeEventListener("keydown", onKey); };
}

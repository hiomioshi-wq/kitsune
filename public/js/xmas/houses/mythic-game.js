// Star-Lantern Juggle: tap rising spark-lanterns before they drift away! Golden lanterns = +3, shadow wisps = -2.
export default function mount(el, api) {
  const slow = !!api.unhurried;
  let score = 0, left = 28, running = false, dead = false, raf = 0, last = 0, spawnT = 0;
  const orbs = [];

  el.innerHTML = `
    <div data-stage style="position:relative;max-width:420px;height:300px;margin:0 auto;overflow:hidden;border-radius:14px;background:radial-gradient(circle at bottom,#4e2878,#16102c);color:#fff;font:600 13px system-ui,sans-serif;touch-action:none;user-select:none">
      <div style="position:absolute;left:10px;right:10px;top:8px;display:flex;justify-content:space-between;z-index:3;pointer-events:none"><span data-sc>0 sparks</span><span data-tm>28s</span></div>
      <div data-layer></div>
      <div data-cover style="position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;padding:16px;text-align:center;background:rgba(18,12,34,.92);z-index:4">
        <strong style="font-size:17px">Star-Lantern Juggle</strong>
        <span style="max-width:260px;line-height:1.4">Tap rising spark-lanterns (🏮 +1, 🌟 +3) before they drift off the top! Avoid dark wisps (🌑 -2).</span>
        ${api.svg("my_drake", { size: 70, stage: 1, mood: "happy" })}
        <button type="button" class="btn btn-accent" data-start>Light the Hearth</button>
      </div>
    </div>
    <p data-say aria-live="polite" style="margin:6px 0 0;text-align:center;min-height:1.4em;color:#ffe8b8;font-weight:600"></p>`;

  const q = (s) => el.querySelector(s);
  const layer = q("[data-layer]"), cover = q("[data-cover]"), say = q("[data-say]");

  function hud() {
    q("[data-sc]").textContent = `${score} sparks`;
    q("[data-tm]").textContent = `${Math.max(0, Math.ceil(left))}s`;
  }

  function spawn() {
    const r = Math.random();
    const kind = r < 0.2 ? "wisp" : r < 0.36 ? "gold" : "lantern";
    const x = 36 + Math.random() * 320;
    const btn = document.createElement("button");
    btn.type = "button";
    btn.style.cssText = `position:absolute;left:${x}px;top:304px;width:44px;height:44px;margin-left:-22px;border:0;border-radius:50%;background:${kind === "gold" ? "rgba(255,216,77,.28)" : kind === "wisp" ? "rgba(0,0,0,.35)" : "rgba(255,140,80,.25)"};font-size:24px;cursor:pointer;display:grid;place-items:center`;
    btn.textContent = kind === "wisp" ? "🌑" : kind === "gold" ? "🌟" : "🏮";
    const obj = { y: 304, vy: (slow ? 68 : 95) + Math.random() * 55, kind, btn };
    btn.onpointerdown = (e) => {
      e.stopPropagation();
      if (!running) return;
      const idx = orbs.indexOf(obj);
      if (idx >= 0) orbs.splice(idx, 1);
      btn.remove();
      if (kind === "wisp") { score = Math.max(0, score - 2); say.textContent = "Shadow wisp! -2"; api.ping("choice"); }
      else { const pts = kind === "gold" ? 3 : 1; score += pts; say.textContent = pts > 1 ? "Star-Lantern! +3" : ""; api.ping("blip"); }
      hud();
    };
    layer.appendChild(btn);
    orbs.push(obj);
  }

  function tick(now) {
    if (dead || !running) return;
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    left -= dt;
    if ((spawnT -= dt) <= 0) { spawnT = slow ? 0.65 : 0.45; spawn(); }
    for (let i = orbs.length - 1; i >= 0; i--) {
      const o = orbs[i];
      o.y -= o.vy * dt;
      o.btn.style.top = `${o.y}px`;
      if (o.y < -48) { o.btn.remove(); orbs.splice(i, 1); }
    }
    hud();
    if (left <= 0) { running = false; api.done(score); return; }
    raf = requestAnimationFrame(tick);
  }

  q("[data-start]").onclick = () => { cover.hidden = true; running = true; last = performance.now(); hud(); raf = requestAnimationFrame(tick); };
  return () => { dead = true; cancelAnimationFrame(raf); };
}

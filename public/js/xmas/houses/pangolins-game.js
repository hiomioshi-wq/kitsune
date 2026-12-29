// Pinecone Curl: roll across the cedar ramp catching chestnuts & golden cones; curl into armor to parry falling icicles!
export default function mount(el, api) {
  const slow = !!api.unhurried;
  let x = 50, targetX = 50, vx = 0, curled = false;
  let score = 0, combo = 0, lives = slow ? 4 : 3, left = 35;
  let running = false, dead = false, raf = 0, last = 0, spawnT = 0;
  const keys = { left: false, right: false };
  const items = [];

  el.innerHTML = `
    <div data-stage style="position:relative;max-width:440px;height:316px;margin:0 auto;overflow:hidden;border-radius:14px;background:linear-gradient(#2d1b16 0%,#4f2f21 68%,#693e28 100%);color:#fff6eb;font:600 13px system-ui,sans-serif;touch-action:none;user-select:none;box-shadow:inset 0 -18px 0 rgba(33,20,14,.5)">
      <div style="position:absolute;left:10px;right:10px;top:8px;display:flex;justify-content:space-between;align-items:center;z-index:3">
        <span data-sc>0 cones</span>
        <span data-cb style="color:#ffd878;min-width:60px;text-align:center"></span>
        <span data-lv>♥♥♥</span>
        <span data-tm>35s</span>
      </div>
      <div style="position:absolute;left:0;right:0;bottom:14px;height:4px;background:rgba(244,176,76,.32);z-index:1"></div>
      <div data-layer></div>
      <div data-player style="position:absolute;left:50%;bottom:18px;width:58px;height:58px;margin-left:-29px;display:flex;align-items:center;justify-content:center;z-index:2;transition:transform .08s ease,filter .08s ease">
        <div data-sprite style="width:54px;height:54px">${api.svg("pn_goldcone", { size: 54, stage: 1, mood: "happy" })}</div>
        <div data-ring style="position:absolute;inset:-4px;border-radius:50%;border:3px solid #ffd868;background:radial-gradient(circle,rgba(255,216,104,.35),rgba(108,64,34,.22));opacity:0;pointer-events:none;transition:opacity .08s ease"></div>
      </div>
      <div data-cover style="position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;padding:18px;text-align:center;background:rgba(28,16,12,.92);z-index:4">
        <strong style="font-size:18px;color:#ffd878">Pinecone Curl</strong>
        <span style="max-width:290px;line-height:1.45">Catch roasted chestnuts (🌰 +1) and golden cones (✨ +3). Hold <strong>Space</strong> or <strong>Curl</strong> to tuck into pinecone armor and parry falling icicles (🧊 +1)!</span>
        <button type="button" class="btn btn-accent" data-start>Roll Out!</button>
        <small style="color:#f4b04c">Drag or ← → / A D to roll · Hold Space / Curl to parry</small>
      </div>
    </div>
    <div style="max-width:440px;margin:8px auto 0;display:flex;justify-content:space-between;align-items:center;gap:10px">
      <button type="button" class="btn" data-curl style="min-width:120px;touch-action:none">🛡️ Hold to Curl</button>
      <p data-say aria-live="polite" style="margin:0;flex:1;text-align:right;min-height:1.4em;color:#ffd89c;font-weight:600;font-size:13px"></p>
    </div>`;

  const q = (s) => el.querySelector(s);
  const stage = q("[data-stage]"), layer = q("[data-layer]"), player = q("[data-player]");
  const sprite = q("[data-sprite]"), ring = q("[data-ring]"), cover = q("[data-cover]");
  const say = q("[data-say]"), curlBtn = q("[data-curl]");

  function setCurled(on) {
    if (curled === on) return;
    curled = on;
    ring.style.opacity = on ? "1" : "0";
    player.style.transform = on ? "scale(0.84) rotate(22deg)" : "scale(1) rotate(0deg)";
    sprite.style.filter = on ? "brightness(1.2) drop-shadow(0 0 8px #ffd868)" : "none";
    curlBtn.textContent = on ? "🛡️ Curled!" : "🛡️ Hold to Curl";
  }

  function hud() {
    q("[data-sc]").textContent = `${score} cones`;
    q("[data-cb]").textContent = combo >= 3 ? `${combo}x streak` : "";
    q("[data-lv]").textContent = "♥".repeat(Math.max(0, lives));
    q("[data-tm]").textContent = `${Math.max(0, Math.ceil(left))}s`;
  }

  function pop(text, pctX, y, color) {
    const p = document.createElement("div");
    p.textContent = text;
    p.style.cssText = `position:absolute;left:${pctX}%;top:${y}px;transform:translate(-50%,0);font-size:14px;font-weight:800;color:${color};pointer-events:none;transition:transform .45s ease-out,opacity .45s ease-out;z-index:3`;
    layer.appendChild(p);
    requestAnimationFrame(() => {
      p.style.transform = "translate(-50%,-34px)";
      p.style.opacity = "0";
    });
    setTimeout(() => p.remove(), 480);
  }

  function end() {
    running = false;
    setCurled(false);
    cancelAnimationFrame(raf);
    cover.innerHTML = `<strong style="font-size:19px;color:#ffd878">Conservatory warmed! ${score} cones</strong><button type="button" class="btn btn-accent" data-again>Play Again</button>`;
    cover.style.display = "flex";
    cover.querySelector("[data-again]").onclick = start;
    api.done?.(score);
  }

  function spawn() {
    const pct = 8 + Math.random() * 84;
    const r = Math.random();
    const kind = r < 0.28 ? "ice" : r < 0.44 ? "gold" : "nut";
    const node = document.createElement("div");
    node.textContent = kind === "ice" ? "🧊" : kind === "gold" ? "✨" : "🌰";
    node.style.cssText = `position:absolute;left:${pct}%;top:-28px;font-size:${kind === "gold" ? 26 : 23}px;transform:translateX(-50%);pointer-events:none`;
    layer.appendChild(node);
    items.push({
      pct,
      y: -28,
      kind,
      node,
      spd: (slow ? 108 : 148) + Math.random() * (slow ? 40 : 62),
      drift: (Math.random() - 0.5) * 18,
    });
  }

  function step(now) {
    if (!running || dead) return;
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    left -= dt;
    if (left <= 0) return end();

    const dir = (keys.right ? 1 : 0) - (keys.left ? 1 : 0);
    const speed = curled ? 52 : 76;
    if (dir !== 0) {
      vx = dir * speed;
      targetX = x + vx * dt;
    } else {
      vx = (targetX - x) * 14;
    }
    x = Math.max(8, Math.min(92, x + (dir !== 0 ? vx * dt : (targetX - x) * Math.min(1, dt * 16))));
    targetX = Math.max(8, Math.min(92, targetX));
    player.style.left = `${x}%`;

    spawnT -= dt;
    if (spawnT <= 0) {
      spawnT = slow ? 0.86 : Math.max(0.42, 0.64 - (35 - left) * 0.005);
      spawn();
    }

    for (let i = items.length - 1; i >= 0; i--) {
      const it = items[i];
      it.y += it.spd * dt;
      it.pct = Math.max(6, Math.min(94, it.pct + it.drift * dt));
      it.node.style.top = `${it.y}px`;
      it.node.style.left = `${it.pct}%`;

      if (it.y > 236 && it.y < 292 && Math.abs(it.pct - x) < (curled ? 10.5 : 9.5)) {
        it.node.remove();
        items.splice(i, 1);
        if (it.kind === "ice") {
          if (curled) {
            score += 1;
            combo += 1;
            pop("PARRY +1", x, 224, "#98f0ff");
            say.textContent = "Clink! Armored parry +1!";
          } else {
            lives -= 1;
            combo = 0;
            pop("OUCH!", x, 224, "#ff8888");
            say.textContent = "Brisk icicle! Hold Space to curl.";
            if (lives <= 0) return end();
          }
        } else if (curled) {
          pop("BOUNCE", x, 224, "#ffd8a8");
          say.textContent = "Uncurl to catch chestnuts!";
        } else {
          const pts = it.kind === "gold" ? 3 : 1;
          score += pts;
          combo += 1;
          const bonus = combo > 0 && combo % 5 === 0 ? 1 : 0;
          score += bonus;
          pop(bonus ? `+${pts + bonus} STREAK!` : `+${pts}`, x, 224, it.kind === "gold" ? "#ffe46c" : "#ffd8a8");
          say.textContent = it.kind === "gold" ? "Golden pinecone +3!" : bonus ? "Hot streak +1 bonus!" : "Warm chestnut +1!";
        }
      } else if (it.y > 330) {
        it.node.remove();
        items.splice(i, 1);
      }
    }
    hud();
    raf = requestAnimationFrame(step);
  }

  function start() {
    items.forEach((it) => it.node.remove());
    items.length = 0;
    x = 50; targetX = 50; score = 0; combo = 0;
    lives = slow ? 4 : 3; left = 35; spawnT = 0.25;
    running = true; setCurled(false);
    cover.style.display = "none"; say.textContent = "Ready to roll!"; hud();
    last = performance.now();
    raf = requestAnimationFrame(step);
  }

  const movePointer = (e) => {
    if (!running) return;
    const r = stage.getBoundingClientRect();
    targetX = Math.max(8, Math.min(92, ((e.clientX - r.left) / r.width) * 100));
  };

  const onKeyDown = (e) => {
    if (!running) return;
    if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") keys.left = true;
    if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") keys.right = true;
    if (e.key === " " || e.key === "Shift") { e.preventDefault(); setCurled(true); }
  };
  const onKeyUp = (e) => {
    if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") keys.left = false;
    if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") keys.right = false;
    if (e.key === " " || e.key === "Shift") setCurled(false);
  };
  const curlOn = (e) => { if (!running) return; e.preventDefault(); setCurled(true); };
  const curlOff = () => setCurled(false);

  window.addEventListener("keydown", onKeyDown);
  window.addEventListener("keyup", onKeyUp);
  stage.addEventListener("pointermove", movePointer);
  stage.addEventListener("pointerdown", movePointer);
  curlBtn.addEventListener("pointerdown", curlOn);
  window.addEventListener("pointerup", curlOff);
  curlBtn.addEventListener("pointerleave", curlOff);
  q("[data-start]").onclick = start;

  return () => {
    dead = true; running = false;
    cancelAnimationFrame(raf);
    window.removeEventListener("keydown", onKeyDown);
    window.removeEventListener("keyup", onKeyUp);
    window.removeEventListener("pointerup", curlOff);
    stage.removeEventListener("pointermove", movePointer);
    stage.removeEventListener("pointerdown", movePointer);
    curlBtn.removeEventListener("pointerdown", curlOn);
    curlBtn.removeEventListener("pointerleave", curlOff);
  };
}

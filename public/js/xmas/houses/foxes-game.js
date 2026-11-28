// Snow-Pounce: time the pounce meter in the gold zone to dive into rustling snowdrifts and uncover treats!
export default function mount(el, api) {
  const slow = !!api.unhurried;
  const MAX_ROUNDS = 10;
  let round = 0, score = 0, pos = 0.1, dir = 1, running = false, over = false, dead = false, raf = 0, last = 0;

  el.innerHTML = `
    <div style="max-width:420px;margin:0 auto;padding:12px;border-radius:14px;background:linear-gradient(#24385c,#142038);color:#fff;font:600 13px system-ui,sans-serif;user-select:none">
      <div style="display:flex;justify-content:space-between;margin-bottom:10px"><span data-sc>0 catches</span><span data-rd>Drift 1/${MAX_ROUNDS}</span></div>
      <div style="position:relative;height:150px;border-radius:12px;background:linear-gradient(#345488,#dbeeff 75%,#ffffff);overflow:hidden;display:flex;align-items:center;justify-content:center;margin-bottom:10px">
        <div data-fox style="transition:transform .2s">${api.svg("fx_arctic", { size: 84, stage: 1, mood: "happy" })}</div>
      </div>
      <div style="position:relative;height:28px;border-radius:14px;background:#0e1628;border:1px solid #ffffff30;overflow:hidden;margin-bottom:10px">
        <div data-zone style="position:absolute;top:0;bottom:0;left:38%;width:24%;background:rgba(255,216,77,.35);border-left:2px solid #ffd84d;border-right:2px solid #ffd84d"></div>
        <div data-pin style="position:absolute;top:0;bottom:0;left:10%;width:6px;margin-left:-3px;background:#7fe0ff;border-radius:3px"></div>
      </div>
      <div style="text-align:center">
        <button type="button" class="btn btn-accent" data-go>Start Pouncing</button>
      </div>
    </div>
    <p data-say aria-live="polite" style="margin:6px 0 0;text-align:center;min-height:1.4em;color:#ffe8b8;font-weight:600"></p>`;

  const q = (s) => el.querySelector(s);
  const pin = q("[data-pin]"), zone = q("[data-zone]"), fox = q("[data-fox]"), btn = q("[data-go]"), say = q("[data-say]");
  let zStart = 0.38, zWidth = 0.24;

  function nextDrift() {
    round++;
    if (round > MAX_ROUNDS) {
      over = true; running = false;
      btn.textContent = "Finished!"; btn.disabled = true;
      api.done(score);
      return;
    }
    zWidth = slow ? 0.28 : Math.max(0.14, 0.28 - round * 0.012);
    zStart = 0.12 + Math.random() * (0.76 - zWidth);
    zone.style.left = `${zStart * 100}%`;
    zone.style.width = `${zWidth * 100}%`;
    q("[data-rd]").textContent = `Drift ${round}/${MAX_ROUNDS}`;
  }

  function pounce() {
    if (!running || over) return;
    const hit = pos >= zStart && pos <= zStart + zWidth;
    const bullseye = Math.abs(pos - (zStart + zWidth / 2)) < zWidth * 0.22;
    if (hit) {
      const pts = bullseye ? 2 : 1;
      score += pts;
      q("[data-sc]").textContent = `${score} catches`;
      say.textContent = bullseye ? "Bullseye Snow-Pounce! (+2)" : "Nice catch! (+1)";
      api.ping("blip");
      fox.style.transform = "translateY(-14px) scale(1.06)";
    } else {
      say.textContent = "Missed the rustle — snow everywhere!";
      api.ping("choice");
      fox.style.transform = "rotate(-10deg)";
    }
    setTimeout(() => { if (!dead) fox.style.transform = ""; }, 200);
    nextDrift();
  }

  btn.onclick = () => {
    if (!running && !over) {
      running = true; round = 0; score = 0;
      btn.textContent = "POUNCE! (Space)";
      nextDrift();
      last = performance.now();
      raf = requestAnimationFrame(tick);
    } else pounce();
  };

  function tick(now) {
    if (dead || !running) return;
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    const spd = (slow ? 0.85 : 1.15) + round * 0.08;
    pos += dir * spd * dt;
    if (pos >= 0.96) { pos = 0.96; dir = -1; }
    if (pos <= 0.04) { pos = 0.04; dir = 1; }
    pin.style.left = `${pos * 100}%`;
    raf = requestAnimationFrame(tick);
  }

  const onKey = (e) => {
    if (e.key === " " || e.key === "Enter") { e.preventDefault(); btn.click(); }
  };
  window.addEventListener("keydown", onKey);
  return () => { dead = true; cancelAnimationFrame(raf); window.removeEventListener("keydown", onKey); };
}

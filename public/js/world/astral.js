// Starlight Spire & Astral Expedition:
//   1. Star-Catcher Arcade (live 60fps canvas mini-game with combos, comets & shadow wisps)
//   2. Mythic Constellations (interactive star-weaver restoring 6 constellations with permanent blessings)
//   3. Reading-Powered Astral Forge (converts real library reading & highlights into Astral Dust for exclusive hats & furniture)
import { esc, today } from "../util.js";
import { kvGet } from "../store.js";

export const ASTRAL_CONSTELLATIONS = [
  {
    id: "ninetail",
    name: "The Nine-Tailed Fox",
    icon: "🦊",
    blessing: "+15% Starlight Mon Bonus",
    pts: [[0.2, 0.7], [0.35, 0.55], [0.5, 0.45], [0.65, 0.35], [0.78, 0.25], [0.58, 0.65], [0.42, 0.78]],
  },
  {
    id: "sunkenlib",
    name: "The Sunken Library",
    icon: "📚",
    blessing: "+20% Reading Astral Charge",
    pts: [[0.22, 0.3], [0.22, 0.72], [0.5, 0.72], [0.78, 0.72], [0.78, 0.3], [0.5, 0.22]],
  },
  {
    id: "lantern",
    name: "The Paper Lantern",
    icon: "🏮",
    blessing: "+1 Extra Heart in Star-Catcher",
    pts: [[0.5, 0.16], [0.32, 0.36], [0.32, 0.66], [0.5, 0.82], [0.68, 0.66], [0.68, 0.36]],
  },
  {
    id: "sleeper",
    name: "The Sleeper Train",
    icon: "🚂",
    blessing: "+15% Comet Spawn Rate",
    pts: [[0.14, 0.62], [0.32, 0.62], [0.5, 0.62], [0.68, 0.62], [0.84, 0.52], [0.74, 0.34]],
  },
  {
    id: "glasscat",
    name: "The Glass Cat",
    icon: "🐈",
    blessing: "+10% Renown from Expeditions",
    pts: [[0.34, 0.26], [0.42, 0.42], [0.58, 0.42], [0.66, 0.26], [0.5, 0.66], [0.32, 0.78]],
  },
  {
    id: "midbell",
    name: "The Midnight Bell",
    icon: "🔔",
    blessing: "+25% Daily Blessing Dust",
    pts: [[0.5, 0.18], [0.34, 0.4], [0.26, 0.68], [0.74, 0.68], [0.66, 0.4], [0.5, 0.82]],
  },
];

export const ASTRAL_FORGE = [
  { kind: "hat", id: "astral_crown", name: "Starlight Crown", icon: "👑", cost: 18, desc: "A floating circlet of Foxhold starlight." },
  { kind: "hat", id: "astral_comet", name: "Comet Ribbon", icon: "☄️", cost: 14, desc: "Trails golden dust when you sprint." },
  { kind: "hat", id: "astral_nebula", name: "Nebula Hood", icon: "🌌", cost: 22, desc: "Woven from deep-sky midnight silk." },
  { kind: "hat", id: "astral_halo", name: "Crescent Halo", icon: "🌙", cost: 26, desc: "A quiet silver crescent above your ears." },
  { kind: "hat", id: "astral_aurora", name: "Aurora Scarf", icon: "✨", cost: 16, desc: "Shimmers with northern sky ribbons." },
  { kind: "hat", id: "astral_monocle", name: "Void-Glass Monocle", icon: "🔭", cost: 20, desc: "Spots hidden echoes in the dark." },
  { kind: "furn", id: "astral_orrery", name: "Astral Orrery", icon: "🪐", cost: 20, desc: "Spinning brass planets for your house." },
  { kind: "furn", id: "astral_rug", name: "Star-Catcher Rug", icon: "🌠", cost: 14, desc: "Soft indigo rug dotted with constellations." },
  { kind: "furn", id: "astral_lamp", name: "Nebula Lamp", icon: "🪔", cost: 16, desc: "Fills your room with warm violet starlight." },
  { kind: "furn", id: "astral_desk", name: "Moon-Glass Desk", icon: "🪑", cost: 22, desc: "A reading desk carved from translucent quartz." },
  { kind: "furn", id: "astral_shelf", name: "Comet Bookshelf", icon: "📖", cost: 24, desc: "Holds your favorite volumes in orbit." },
  { kind: "furn", id: "astral_tapestry", name: "Constellation Tapestry", icon: "🖼️", cost: 18, desc: "Stitched with all Six Mythic Constellations." },
];

export const ASTRAL_MILESTONES = [
  { id: "first_run", name: "First Expedition", desc: "Complete 1 Star-Catcher run", mon: 40, dust: 5, ren: 15, check: (st) => st.runs >= 1 },
  { id: "combo_10", name: "Comet Chaser", desc: "Reach a ×10 combo in Star-Catcher", mon: 80, dust: 10, ren: 25, check: (st) => st.bestCombo >= 10 },
  { id: "score_250", name: "Starlight Ace", desc: "Score 250+ in Star-Catcher", mon: 120, dust: 15, ren: 35, check: (st) => st.bestScore >= 250 },
  { id: "con_3", name: "Sky Weaver", desc: "Restore 3 Mythic Constellations", mon: 100, dust: 12, ren: 30, check: (st) => Object.keys(st.constellations || {}).length >= 3 },
  { id: "con_6", name: "Mythic Astronomer", desc: "Restore all 6 Mythic Constellations", mon: 250, dust: 30, ren: 80, check: (st) => Object.keys(st.constellations || {}).length >= 6 },
  { id: "forge_3", name: "Astral Artisan", desc: "Forge 3 Astral Hats or Furniture", mon: 90, dust: 10, ren: 30, check: (_st, s) => ASTRAL_FORGE.filter((x) => (x.kind === "hat" ? s.hats.includes(x.id) : (s.furn[x.id] || 0) > 0)).length >= 3 },
  { id: "shards_50", name: "Shard Collector", desc: "Catch 50 total Starlight Shards", mon: 110, dust: 14, ren: 35, check: (st) => st.shardsTotal >= 50 },
  { id: "drops_5", name: "Meteor Hunter", desc: "Collect 5 Fallen Star-Drops in the World", mon: 100, dust: 12, ren: 30, check: (st) => (st.dropsCaught || 0) >= 5 },
];

export function createAstral(o) {
  const { s, panel, toast, ping, save, hud, addRenown, triggerShower, openHouse } = o;
  const st = (s.astral ||= {});
  st.dust ??= 10;
  st.bestScore ??= 0;
  st.bestCombo ??= 0;
  st.shardsTotal ??= 0;
  st.runs ??= 0;
  st.dropsCaught ??= 0;
  st.constellations ||= {};
  st.claimed ||= {};
  st.blessingDay ||= "";
  st.readClaimedPages ??= 0;

  let tab = "arcade"; // "arcade" | "constellations" | "forge" | "mastery"
  let raf = 0;
  let activeConIdx = 0;
  let rushMode = false;

  const conCount = () => Object.keys(st.constellations).length;

  function claimDaily() {
    const d = today();
    if (st.blessingDay === d) return;
    st.blessingDay = d;
    const bonusDust = st.constellations.midbell ? 13 : 10;
    const bonusMon = 75 + conCount() * 15;
    st.dust += bonusDust;
    s.mon += bonusMon;
    addRenown?.(25);
    ping?.("done");
    save();
    hud();
    toast(`Daily Starlight Blessing: +${bonusMon} Mon & +${bonusDust} Astral Dust!`);
    open(tab);
  }

  async function syncReadingCharge(el) {
    try {
      const [stats, hls] = await Promise.all([kvGet("stats", { days: {}, finished: [] }), kvGet("highlights", {})]);
      const pages = Object.values(stats?.days || {}).reduce((a, d) => a + (d?.pages || 0), 0);
      const hlCount = Object.values(hls || {}).reduce((a, arr) => a + (Array.isArray(arr) ? arr.length : 0), 0);
      const finished = Array.isArray(stats?.finished) ? stats.finished.length : 0;
      const totalCharge = pages + hlCount * 5 + finished * 25;
      const unclaimed = Math.max(0, totalCharge - (st.readClaimedPages || 0));
      const dustGain = Math.floor(unclaimed / 5) * (st.constellations.sunkenlib ? 1.2 : 1);
      const box = el.querySelector("#as-read-box");
      if (!box) return;
      const wholeDust = Math.floor(dustGain);
      box.innerHTML = `
        <div class="as-read-row">
          <div>
            <strong>📖 Library Astral Resonance</strong>
            <small>${pages.toLocaleString()} pages · ${hlCount} highlights · ${finished} finished books</small>
          </div>
          <button class="btn btn-sm btn-accent" type="button" id="as-claim-read" ${wholeDust < 1 ? "disabled" : ""}>
            ${wholeDust >= 1 ? `Channel +${wholeDust} Dust` : "Read or highlight more"}
          </button>
        </div>`;
      box.querySelector("#as-claim-read")?.addEventListener("click", () => {
        if (wholeDust < 1) return;
        st.readClaimedPages = totalCharge;
        st.dust += wholeDust;
        s.mon += wholeDust * 4;
        addRenown?.(wholeDust * 2);
        ping?.("done");
        save();
        hud();
        toast(`Channeled your reading into +${wholeDust} Astral Dust & +${wholeDust * 4} Mon!`);
        open(tab);
      });
    } catch {}
  }

  function startArcade(canvas, hudEls) {
    cancelAnimationFrame(raf);
    if (!canvas) return;
    const g = canvas.getContext("2d");
    const W = canvas.width, H = canvas.height;
    const maxHearts = st.constellations.lantern ? 4 : 3;
    const cometRate = (st.constellations.sleeper ? 0.22 : 0.14) + (rushMode ? 0.1 : 0);
    const monMul = (st.constellations.ninetail ? 1.15 : 1) * (rushMode ? 1.5 : 1);
    const speedMul = rushMode ? 1.45 : 1;

    const state = {
      running: true,
      x: W / 2,
      vx: 0,
      score: 0,
      combo: 0,
      bestCombo: 0,
      shards: 0,
      hearts: maxHearts,
      time: 35,
      items: [],
      sparks: [],
      keys: new Set(),
      spawnT: 0,
      last: performance.now(),
    };

    const stars = Array.from({ length: 54 }, (_, i) => ({
      x: (i * 89) % W,
      y: (i * 53) % H,
      r: 0.8 + (i % 3) * 0.7,
      s: 0.4 + (i % 4) * 0.25,
    }));

    const onKeyDown = (e) => {
      if (!canvas.isConnected) { removeEventListener("keydown", onKeyDown); return; }
      if (["ArrowLeft", "ArrowRight", "a", "d", "A", "D"].includes(e.key)) {
        state.keys.add(e.key.toLowerCase());
      }
    };
    const onKeyUp = (e) => state.keys.delete(e.key.toLowerCase());
    addEventListener("keydown", onKeyDown);
    addEventListener("keyup", onKeyUp);

    const movePointer = (clientX) => {
      const rect = canvas.getBoundingClientRect();
      if (!rect.width) return;
      state.x = Math.max(24, Math.min(W - 24, ((clientX - rect.left) / rect.width) * W));
    };
    canvas.addEventListener("pointermove", (e) => { if (state.running) movePointer(e.clientX); });
    canvas.addEventListener("pointerdown", (e) => { if (state.running) movePointer(e.clientX); });

    const syncHud = () => {
      if (hudEls.score) hudEls.score.textContent = String(state.score);
      if (hudEls.combo) hudEls.combo.textContent = `×${Math.max(1, state.combo)}`;
      if (hudEls.time) hudEls.time.textContent = `${Math.max(0, Math.ceil(state.time))}s`;
      if (hudEls.hearts) hudEls.hearts.textContent = "❤️".repeat(Math.max(0, state.hearts)) || "💔";
    };

    const finish = () => {
      state.running = false;
      removeEventListener("keydown", onKeyDown);
      removeEventListener("keyup", onKeyUp);
      const monWon = Math.round((15 + state.score * 0.6) * monMul);
      const dustWon = Math.max(2, Math.floor(state.shards * 0.8) + (state.score >= 120 ? 4 : 1));
      const renWon = Math.round((10 + state.shards * 2) * (st.constellations.glasscat ? 1.1 : 1));
      st.runs++;
      st.shardsTotal += state.shards;
      st.dust += dustWon;
      if (state.score > st.bestScore) st.bestScore = state.score;
      if (state.bestCombo > st.bestCombo) st.bestCombo = state.bestCombo;
      s.mon += monWon;
      addRenown?.(renWon);
      save();
      hud();
      ping?.("done");
      if (hudEls.result) {
        hudEls.result.hidden = false;
        hudEls.result.innerHTML = `<strong>Expedition Complete!</strong><span>Score ${state.score} · Best Combo ×${Math.max(1, state.bestCombo)} · +${monWon} Mon · +${dustWon} Astral Dust</span><button class="btn btn-sm btn-accent" type="button" id="as-retry">Play Again</button>`;
        hudEls.result.querySelector("#as-retry")?.addEventListener("click", () => startArcade(canvas, hudEls));
      }
    };

    const frame = (now) => {
      if (!canvas.isConnected) {
        removeEventListener("keydown", onKeyDown);
        removeEventListener("keyup", onKeyUp);
        return;
      }
      const dt = Math.min(0.05, (now - state.last) / 1000);
      state.last = now;

      if (state.running) {
        state.time -= dt;
        const left = state.keys.has("arrowleft") || state.keys.has("a");
        const right = state.keys.has("arrowright") || state.keys.has("d");
        const speed = 310;
        if (left) state.x -= speed * dt;
        if (right) state.x += speed * dt;
        state.x = Math.max(24, Math.min(W - 24, state.x));

        state.spawnT -= dt;
        if (state.spawnT <= 0) {
          state.spawnT = Math.max(0.2, (0.56 - (35 - state.time) * 0.006) / speedMul);
          const r = Math.random();
          const kind = r < 0.24 ? "wisp" : r < 0.24 + cometRate ? "comet" : "shard";
          state.items.push({
            kind,
            x: 24 + Math.random() * (W - 48),
            y: -16,
            vy: (kind === "comet" ? 210 : kind === "wisp" ? 165 : 135 + Math.random() * 55) * speedMul,
            r: kind === "comet" ? 13 : 11,
          });
        }

        for (const it of state.items) {
          it.y += it.vy * dt;
          if (Math.abs(it.x - state.x) < 26 && Math.abs(it.y - (H - 36)) < 24) {
            it.hit = true;
            if (it.kind === "wisp") {
              state.hearts--;
              state.combo = 0;
              ping?.("err");
              for (let k = 0; k < 10; k++) state.sparks.push({ x: it.x, y: it.y, vx: (Math.random() - 0.5) * 180, vy: (Math.random() - 0.5) * 180, life: 0.4, c: "#ff5e7a" });
            } else {
              state.combo++;
              if (state.combo > state.bestCombo) state.bestCombo = state.combo;
              const pts = (it.kind === "comet" ? 25 : 10) + Math.min(20, state.combo * 2);
              state.score += pts;
              state.shards += it.kind === "comet" ? 3 : 1;
              ping?.("choice");
              for (let k = 0; k < 8; k++) state.sparks.push({ x: it.x, y: it.y, vx: (Math.random() - 0.5) * 150, vy: (Math.random() - 0.5) * 150, life: 0.45, c: it.kind === "comet" ? "#ffd27a" : "#7fe8ff" });
            }
          }
        }
        state.items = state.items.filter((it) => !it.hit && it.y < H + 24);
        for (const sp of state.sparks) {
          sp.x += sp.vx * dt;
          sp.y += sp.vy * dt;
          sp.life -= dt;
        }
        state.sparks = state.sparks.filter((sp) => sp.life > 0);
        syncHud();
        if (state.time <= 0 || state.hearts <= 0) finish();
      }

      // Render sky
      const grad = g.createLinearGradient(0, 0, 0, H);
      grad.addColorStop(0, "#080b1e");
      grad.addColorStop(1, "#181d42");
      g.fillStyle = grad;
      g.fillRect(0, 0, W, H);

      for (const star of stars) {
        const y = (star.y + (now * 0.02 * star.s)) % H;
        g.fillStyle = `rgba(220,238,255,${0.35 + 0.45 * Math.sin(now / 400 + star.x)})`;
        g.beginPath();
        g.arc(star.x, y, star.r, 0, Math.PI * 2);
        g.fill();
      }

      // Items
      for (const it of state.items) {
        g.save();
        g.translate(it.x, it.y);
        if (it.kind === "wisp") {
          g.fillStyle = "#ff4e70";
          g.shadowColor = "#ff4e70";
          g.shadowBlur = 12;
          g.beginPath(); g.arc(0, 0, 10, 0, Math.PI * 2); g.fill();
          g.fillStyle = "#1a0814";
          g.fillRect(-4, -2, 3, 3); g.fillRect(1, -2, 3, 3);
        } else if (it.kind === "comet") {
          g.fillStyle = "#ffd27a";
          g.shadowColor = "#ffd27a";
          g.shadowBlur = 16;
          g.beginPath(); g.arc(0, 0, 11, 0, Math.PI * 2); g.fill();
          g.fillStyle = "rgba(255,210,122,.35)";
          g.beginPath(); g.moveTo(-6, -4); g.lineTo(0, -28); g.lineTo(6, -4); g.fill();
        } else {
          g.fillStyle = "#7fe8ff";
          g.shadowColor = "#7fe8ff";
          g.shadowBlur = 12;
          g.beginPath();
          g.moveTo(0, -11); g.lineTo(8, 0); g.lineTo(0, 11); g.lineTo(-8, 0);
          g.closePath();
          g.fill();
        }
        g.restore();
      }

      // Sparks
      for (const sp of state.sparks) {
        g.fillStyle = sp.c;
        g.globalAlpha = Math.max(0, sp.life * 2);
        g.fillRect(sp.x - 2, sp.y - 2, 4, 4);
      }
      g.globalAlpha = 1;

      // Fox catcher
      g.save();
      g.translate(state.x, H - 36);
      g.fillStyle = "#e87834";
      g.beginPath(); g.arc(0, 0, 16, 0, Math.PI * 2); g.fill();
      g.beginPath(); g.moveTo(-14, -8); g.lineTo(-10, -24); g.lineTo(-2, -12); g.fill();
      g.beginPath(); g.moveTo(14, -8); g.lineTo(10, -24); g.lineTo(2, -12); g.fill();
      g.fillStyle = "#fff4e2";
      g.beginPath(); g.arc(0, 4, 8, 0, Math.PI); g.fill();
      g.fillStyle = "#181420";
      g.beginPath(); g.arc(-5, -2, 2.2, 0, Math.PI * 2); g.arc(5, -2, 2.2, 0, Math.PI * 2); g.fill();
      g.restore();

      if (state.running) raf = requestAnimationFrame(frame);
    };
    syncHud();
    raf = requestAnimationFrame(frame);
  }

  function startConstellation(canvas, idx) {
    if (!canvas) return;
    const con = ASTRAL_CONSTELLATIONS[idx];
    const done = !!st.constellations[con.id];
    let step = done ? con.pts.length : 0;
    const g = canvas.getContext("2d");
    const W = canvas.width, H = canvas.height;

    const draw = () => {
      const grad = g.createLinearGradient(0, 0, 0, H);
      grad.addColorStop(0, "#090d24");
      grad.addColorStop(1, "#181d40");
      g.fillStyle = grad;
      g.fillRect(0, 0, W, H);

      // Lines
      if (step > 1) {
        g.strokeStyle = "#ffd27a";
        g.lineWidth = 3;
        g.beginPath();
        con.pts.slice(0, step).forEach(([px, py], i) => {
          if (i === 0) g.moveTo(px * W, py * H);
          else g.lineTo(px * W, py * H);
        });
        if (step === con.pts.length) g.closePath();
        g.stroke();
      }

      // Stars
      con.pts.forEach(([px, py], i) => {
        const x = px * W, y = py * H;
        const lit = i < step;
        const next = i === step;
        g.fillStyle = lit ? "#ffd27a" : next ? "#7fe8ff" : "rgba(255,255,255,.35)";
        g.beginPath();
        g.arc(x, y, next ? 12 : 9, 0, Math.PI * 2);
        g.fill();
        g.fillStyle = "#0a0d1c";
        g.font = "bold 11px sans-serif";
        g.textAlign = "center";
        g.textBaseline = "middle";
        g.fillText(String(i + 1), x, y + 0.5);
      });
    };

    canvas.onclick = (e) => {
      if (step >= con.pts.length) return;
      const rect = canvas.getBoundingClientRect();
      const mx = ((e.clientX - rect.left) / rect.width) * W;
      const my = ((e.clientY - rect.top) / rect.height) * H;
      const [tx, ty] = con.pts[step];
      if (Math.hypot(mx - tx * W, my - ty * H) < 28) {
        step++;
        ping?.("choice");
        draw();
        if (step === con.pts.length && !st.constellations[con.id]) {
          st.constellations[con.id] = true;
          st.dust += 15;
          s.mon += 120;
          addRenown?.(40);
          save();
          hud();
          ping?.("done");
          toast(`Restored ${con.name}! +120 Mon, +15 Dust & ${con.blessing}`);
          open("constellations");
        }
      }
    };
    draw();
  }

  function open(nextTab = tab) {
    tab = nextTab;
    cancelAnimationFrame(raf);
    const dailyReady = st.blessingDay !== today();
    const claimedCount = ASTRAL_MILESTONES.filter((m) => st.claimed[m.id]).length;
    const tabsHtml = [
      ["arcade", "☄️ Star-Catcher"],
      ["constellations", `✨ Constellations (${conCount()}/${ASTRAL_CONSTELLATIONS.length})`],
      ["forge", `🛠️ Astral Forge (${st.dust} Dust)`],
      ["mastery", `🏆 Mastery (${claimedCount}/${ASTRAL_MILESTONES.length})`],
    ].map(([id, lbl]) => `<button type="button" class="chip${tab === id ? " on" : ""}" data-astab="${id}">${esc(lbl)}</button>`).join("");

    let bodyHtml = "";
    if (tab === "arcade") {
      bodyHtml = `
        <div class="as-hud-bar">
          <span>Score: <strong id="as-score">0</strong></span>
          <span>Combo: <strong id="as-combo">×1</strong></span>
          <span>Time: <strong id="as-time">35s</strong></span>
          <span id="as-hearts">❤️❤️❤️</span>
          <button type="button" class="chip${rushMode ? " on" : ""}" id="as-rush" title="1.45× speed, +50% Mon & more comets">🔥 Comet Rush</button>
          <span style="margin-left:auto">Best: <strong>${st.bestScore}</strong></span>
        </div>
        <div class="as-stage">
          <canvas id="as-canvas" width="560" height="290"></canvas>
          <div class="as-result" id="as-result" hidden></div>
        </div>
        <p class="muted" style="margin:0;font-size:12.5px">Move with <strong>← →</strong>, <strong>A / D</strong>, or drag/hover inside the sky. Catch cyan shards &amp; golden comets; dodge red Shadow Wisps!</p>`;
    } else if (tab === "constellations") {
      const cur = ASTRAL_CONSTELLATIONS[activeConIdx];
      const done = !!st.constellations[cur.id];
      bodyHtml = `
        <div class="chips" style="flex-wrap:wrap">
          ${ASTRAL_CONSTELLATIONS.map((c, i) => `<button type="button" class="chip${i === activeConIdx ? " on" : ""}" data-con="${i}">${c.icon} ${esc(c.name)} ${st.constellations[c.id] ? "✓" : ""}</button>`).join("")}
        </div>
        <div class="as-con-card">
          <div>
            <strong>${cur.icon} ${esc(cur.name)}</strong>
            <p class="muted" style="margin:2px 0 0;font-size:13px">Blessing: <strong>${esc(cur.blessing)}</strong> · ${done ? "Restored ✓" : "Click stars 1 → " + cur.pts.length + " in order"}</p>
          </div>
          <canvas id="as-con-canvas" width="520" height="240" style="width:100%;max-width:520px;border-radius:14px;cursor:pointer"></canvas>
        </div>`;
    } else if (tab === "mastery") {
      bodyHtml = `
        <div class="wd-goods">
          ${ASTRAL_MILESTONES.map((m) => {
            const done = m.check(st, s), claimed = !!st.claimed[m.id];
            return `<div>
              <strong>${claimed ? "✅" : done ? "🌟" : "🔒"} ${esc(m.name)}</strong>
              <span class="muted" style="font-size:12px">${esc(m.desc)}</span>
              <small style="color:var(--accent)">+${m.mon} Mon · +${m.dust} Dust · +${m.ren} Renown</small>
              <button class="btn btn-sm${done && !claimed ? " btn-accent" : ""}" type="button" data-ms="${m.id}" ${!done || claimed ? "disabled" : ""}>
                ${claimed ? "Claimed ✓" : done ? "Claim Reward" : "In Progress"}
              </button>
            </div>`;
          }).join("")}
        </div>`;
    } else {
      bodyHtml = `
        <div id="as-read-box" class="as-read-box"><p class="muted" style="margin:0">Checking your Library resonance…</p></div>
        <div class="wd-goods">
          ${ASTRAL_FORGE.map((it) => {
            const owned = it.kind === "hat" ? s.hats.includes(it.id) : (s.furn[it.id] || 0) > 0;
            const wearing = it.kind === "hat" && s.hat === it.id;
            return `<div>
              <strong>${it.icon} ${esc(it.name)}</strong>
              <span class="muted" style="font-size:12px">${esc(it.desc)}</span>
              <button class="btn btn-sm${wearing ? " btn-accent" : ""}" type="button" data-forge="${it.id}" ${!owned && st.dust < it.cost ? "disabled" : ""}>
                ${wearing ? "Wearing ✓" : owned && it.kind === "hat" ? "Wear" : owned ? `Owned (${s.furn[it.id]}) · Forge (${it.cost} Dust)` : `Forge · ${it.cost} Dust`}
              </button>
              ${owned && it.kind === "furn" ? `<button class="btn btn-sm" type="button" data-place="${it.id}">Place in House</button>` : ""}
            </div>`;
          }).join("")}
        </div>`;
    }

    panel("Starlight Spire & Astral Expedition", `
      <div class="as-top-banner">
        <div>
          <strong>🌌 Astral Dust: ${st.dust}</strong>
          <small class="muted"> · Expeditions: ${st.runs} · Shards: ${st.shardsTotal}</small>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap">
          <button class="btn btn-sm" type="button" id="as-shower">🌠 Meteor Shower</button>
          <button class="btn btn-sm btn-accent" type="button" id="as-daily" ${dailyReady ? "" : "disabled"}>
            ${dailyReady ? "✨ Claim Daily Blessing" : "Blessing Claimed ✓"}
          </button>
        </div>
      </div>
      <div class="chips" role="tablist">${tabsHtml}</div>
      ${bodyHtml}
    `, (p) => {
      p.querySelectorAll("[data-astab]").forEach((b) => (b.onclick = () => open(b.dataset.astab)));
      p.querySelector("#as-daily")?.addEventListener("click", claimDaily);
      p.querySelector("#as-shower")?.addEventListener("click", () => { triggerShower?.(); });
      if (tab === "arcade") {
        p.querySelector("#as-rush")?.addEventListener("click", () => { rushMode = !rushMode; open("arcade"); });
        startArcade(p.querySelector("#as-canvas"), {
          score: p.querySelector("#as-score"),
          combo: p.querySelector("#as-combo"),
          time: p.querySelector("#as-time"),
          hearts: p.querySelector("#as-hearts"),
          result: p.querySelector("#as-result"),
        });
      } else if (tab === "constellations") {
        p.querySelectorAll("[data-con]").forEach((b) => (b.onclick = () => { activeConIdx = Number(b.dataset.con); open("constellations"); }));
        startConstellation(p.querySelector("#as-con-canvas"), activeConIdx);
      } else if (tab === "mastery") {
        p.querySelectorAll("[data-ms]").forEach((b) => (b.onclick = () => {
          const m = ASTRAL_MILESTONES.find((x) => x.id === b.dataset.ms);
          if (!m || st.claimed[m.id] || !m.check(st, s)) return;
          st.claimed[m.id] = true;
          s.mon += m.mon;
          st.dust += m.dust;
          addRenown?.(m.ren);
          ping?.("done"); save(); hud();
          toast(`Claimed ${m.name}! +${m.mon} Mon & +${m.dust} Astral Dust`);
          open("mastery");
        }));
      } else {
        syncReadingCharge(p);
        p.querySelectorAll("[data-place]").forEach((b) => (b.onclick = () => { openHouse?.(b.dataset.place); }));
        p.querySelectorAll("[data-forge]").forEach((b) => (b.onclick = () => {
          const item = ASTRAL_FORGE.find((x) => x.id === b.dataset.forge);
          if (!item) return;
          if (item.kind === "hat" && s.hats.includes(item.id)) {
            s.hat = s.hat === item.id ? "" : item.id;
            save(); hud(); open("forge");
            return;
          }
          if (st.dust < item.cost) return;
          st.dust -= item.cost;
          if (item.kind === "hat") { s.hats.push(item.id); s.hat = item.id; }
          else { s.furn[item.id] = (s.furn[item.id] || 0) + 1; }
          ping?.("done"); save(); hud();
          toast(`Forged ${item.name}!`);
          open("forge");
        }));
      }
    });
  }

  return { open };
}

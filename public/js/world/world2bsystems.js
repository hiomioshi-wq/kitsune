// Kitsune World 2B (The Neon Undergrid) interactive systems & building UIs.
import {
  W2B, H2B, T2B, W2B_REGIONS, w2bRegionAt, W2B_RELICS, W2B_CRITTERS,
  W2B_FISH, W2B_CHARMS, W2B_BOUNTIES, W2B_FURNITURE, W2B_COURIER, W2B_STOCKS,
} from "./world2bdata.js";

const esc = (x) => String(x).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

export function createW2bCritters(map, w2b) {
  const list = [];
  for (let i = 0; i < 42; i++) {
    const sp = W2B_CRITTERS[i % W2B_CRITTERS.length];
    let x = 20 + Math.floor(Math.random() * (W2B - 40));
    let y = 20 + Math.floor(Math.random() * (H2B - 40));
    let guard = 0;
    while (map.solid[y * W2B + x] && guard++ < 80) {
      x = 20 + Math.floor(Math.random() * (W2B - 40));
      y = 20 + Math.floor(Math.random() * (H2B - 40));
    }
    list.push({
      id: `cr_${i}`,
      sp,
      x: (x + 0.5) * T2B,
      y: (y + 0.5) * T2B,
      vx: (Math.random() - 0.5) * 32,
      vy: (Math.random() - 0.5) * 32,
      t: Math.random() * 6,
      respawn: 0,
    });
  }

  return {
    list,
    update(dt, blocked) {
      for (const c of list) {
        if (c.respawn > 0) { c.respawn -= dt; continue; }
        c.t -= dt;
        if (c.t <= 0) {
          c.t = 1.6 + Math.random() * 2.4;
          const a = Math.random() * 6.28, spd = 18 + Math.random() * 24;
          c.vx = Math.cos(a) * spd;
          c.vy = Math.sin(a) * spd;
        }
        const nx = c.x + c.vx * dt, ny = c.y + c.vy * dt;
        if (!blocked(nx, c.y)) c.x = nx; else c.vx *= -1;
        if (!blocked(c.x, ny)) c.y = ny; else c.vy *= -1;
      }
    },
    near(px, py) {
      return list.find((c) => c.respawn <= 0 && Math.hypot(c.x - px, c.y - py) < 38);
    },
    catch(c, api, burst, sayToast, hud, addXp) {
      c.respawn = 18;
      w2b.crittersCaught = (w2b.crittersCaught || 0) + 1;
      w2b.critters[c.sp[0]] = (w2b.critters[c.sp[0]] || 0) + 1;
      const dbl = w2b.charms?.lucky2b && Math.random() < 0.28 ? 2 : 1;
      const pay = c.sp[3] * dbl;
      api.addMon(pay);
      addXp(16 * dbl);
      burst(c.x, c.y, 20);
      api.ping("done");
      sayToast(`Captured ${c.sp[1]}! +${pay} mon${dbl > 1 ? " (Quantum 2×!)" : ""}`);
      hud();
      api.save();
    },
    draw(g, now) {
      for (const c of list) {
        if (c.respawn > 0) continue;
        const bob = Math.sin(now / 190 + c.x * 0.05) * 3;
        g.save();
        g.fillStyle = c.sp[2];
        g.shadowColor = c.sp[2];
        g.shadowBlur = 8;
        g.beginPath();
        g.arc(c.x, c.y + bob, 6, 0, 7);
        g.fill();
        g.fillStyle = "#070a14";
        g.fillRect(c.x - 2, c.y + bob - 1, 1.5, 2);
        g.fillRect(c.x + 1, c.y + bob - 1, 1.5, 2);
        g.restore();
      }
    },
  };
}

export function digHereW2b({ map, w2b, todayStr, api, burst, sayToast, hud, addXp }) {
  w2b.dig ||= { day: todayStr, found: {}, total: 0 };
  if (w2b.dig.day !== todayStr) { w2b.dig.day = todayStr; w2b.dig.found = {}; }
  let h = 42;
  for (const ch of w2b.dig.day) h = (h * 33 + ch.charCodeAt(0)) >>> 0;
  const spots = [];
  for (let i = 0; i < 8; i++) {
    h = (Math.imul(h ^ (h >>> 13), 1274126177) + i + 17) >>> 0;
    let x = 24 + (h % (W2B - 48)), y = 24 + ((h >>> 8) % (H2B - 48));
    let guard = 0;
    while (map.solid[y * W2B + x] && guard++ < 60) y = (y + 1) % (H2B - 24);
    spots.push({ n: i, x, y, region: w2bRegionAt(x, y) });
  }
  const left = spots.filter((q) => !w2b.dig.found[q.n]);
  burst(w2b.x, w2b.y + 18, 8);
  api.ping("blip");
  if (!left.length) return sayToast("All 8 Data-Caches excavated today. New pings tomorrow!");
  const tx = w2b.x / T2B, ty = w2b.y / T2B;
  const q = [...left].sort((a, b) => Math.hypot(a.x - tx, a.y - ty) - Math.hypot(b.x - tx, b.y - ty))[0];
  const d = Math.hypot(q.x + 0.5 - tx, q.y + 0.5 - ty);
  if (d < 2.2) {
    w2b.dig.found[q.n] = 1;
    w2b.dig.total = (w2b.dig.total || 0) + 1;
    const pay = 85 + ((q.x * 7 + q.y) % 110);
    api.addMon(pay);
    addXp(30);
    burst(w2b.x, w2b.y, 32);
    api.ping("done");
    api.save();
    hud();
    return sayToast(`Data-Cache cracked! +${pay} mon (${Object.keys(w2b.dig.found).length}/8 today)`);
  }
  const dx = q.x - tx, dy = q.y - ty;
  const way = (Math.abs(dy) > Math.abs(dx) * 0.45 ? (dy < 0 ? "N" : "S") : "") + (Math.abs(dx) > Math.abs(dy) * 0.45 ? (dx < 0 ? "W" : "E") : "");
  const sig = d > 120 ? "Weak ping" : d > 60 ? "Faint signal" : d > 25 ? "Warm trace" : d > 8 ? "Strong lock" : "LOCKED ON";
  sayToast(`${sig} — scan ${way || "here"} toward ${W2B_REGIONS[q.region]?.[0] || q.region}.`);
}

export function openHackLabUI({ s, w2b, api, page, sayToast }) {
  const shards = Object.keys(w2b.shards).length;
  const fish = w2b.caught || 0;
  const critters = w2b.crittersCaught || 0;
  const rows = W2B_CHARMS.map(([id, name, desc, req, cost]) => {
    const owned = !!w2b.charms[id];
    const ok = s.mon >= cost && (!req.shards || shards >= req.shards) && (!req.fish || fish >= req.fish) && (!req.critters || critters >= req.critters);
    const reqTxt = [req.shards ? `${req.shards} Shards` : "", req.fish ? `${req.fish} Fish` : "", req.critters ? `${req.critters} Critters` : ""].filter(Boolean).join(" · ");
    return `<div class="wd-row"><div><strong>${esc(name)}</strong><div class="wd-sub">${esc(desc)} (${reqTxt}, ${cost} mon)</div></div>${owned ? `<span class="btn btn-sm">Installed</span>` : `<button class="btn btn-sm btn-accent" data-ch="${id}" ${ok ? "" : "disabled"}>Wire</button>`}</div>`;
  }).join("");
  page("Bio-Hackers Lab (Cyber-Implants)", `<p class="wd-sub">You have ${shards} Shards · ${fish} Cyber-Fish · ${critters} Critters.</p>${rows}`, (el) => {
    el.querySelectorAll("[data-ch]").forEach((b) => {
      b.onclick = () => {
        const ch = W2B_CHARMS.find((x) => x[0] === b.dataset.ch);
        if (!ch || s.mon < ch[4]) return;
        s.mon -= ch[4];
        w2b.charms[ch[0]] = 1;
        api.ping("done");
        sayToast(`Installed ${ch[1]}!`);
        api.save();
        openHackLabUI({ s, w2b, api, page, sayToast });
      };
    });
  });
}

export function openSynthWheelUI({ s, w2b, api, page, sayToast }) {
  page("Synth-Wheel Club", `<div style="text-align:center;padding:12px">
    <p>Spin the neon synth-wheel for <strong>30 mon</strong>! Win jackpots, XP, or rare drops.</p>
    <p id="w2b-wh-res" style="font-size:20px;font-weight:800;margin:16px 0">⚡ Ready to spin ⚡</p>
    <button class="btn btn-accent" id="w2b-wh-go" ${s.mon < 30 ? "disabled" : ""}>Spin Synth-Wheel (30 mon)</button>
  </div>`, (el) => {
    el.querySelector("#w2b-wh-go").onclick = () => {
      if (s.mon < 30) return;
      s.mon -= 30;
      const prizes = [
        ["JACKPOT! +180 mon", 180], ["Neon Surge! +95 mon", 95], ["Data Bonus! +60 mon", 60],
        ["Static Fizz… +15 mon", 15], ["Double Echo! +120 mon", 120], ["Small Spark +35 mon", 35],
      ];
      const p = prizes[Math.floor(Math.random() * prizes.length)];
      api.addMon(p[1]);
      api.ping("done");
      sayToast(p[0]);
      el.querySelector("#w2b-wh-res").textContent = p[0];
      el.querySelector("#w2b-wh-go").disabled = s.mon < 30;
      api.save();
    };
  });
}

export function openSalvageDiveUI({ w2b, api, page, sayToast }) {
  page("Sub-Canal Salvage Pier", `<div style="text-align:center;padding:12px">
    <p>Dive beneath the Laser Canals to salvage lost Neon Cores (3 dives/day).</p>
    <p id="w2b-dv-info" class="wd-sub">Dives used today: ${w2b.dive || 0}/3</p>
    <button class="btn btn-accent" id="w2b-dv-go" ${(w2b.dive || 0) >= 3 ? "disabled" : ""}>Launch Dive Pod</button>
  </div>`, (el) => {
    el.querySelector("#w2b-dv-go").onclick = () => {
      if ((w2b.dive || 0) >= 3) return;
      w2b.dive = (w2b.dive || 0) + 1;
      const pay = 55 + Math.floor(Math.random() * 90);
      api.addMon(pay);
      api.ping("done");
      sayToast(`Salvaged a Neon Core worth ${pay} mon!`);
      el.querySelector("#w2b-dv-info").textContent = `Dives used today: ${w2b.dive}/3`;
      el.querySelector("#w2b-dv-go").disabled = w2b.dive >= 3;
      api.save();
    };
  });
}

export function openCyberCardsUI({ w2b, api, page }) {
  let pScore = 0, aScore = 0, round = 1;
  const draw = () => {
    const pCard = 2 + Math.floor(Math.random() * 11), aCard = 2 + Math.floor(Math.random() * 11);
    if (pCard > aCard) pScore++; else if (aCard > pCard) aScore++;
    return { pCard, aCard };
  };
  const render = (last = "") => {
    const done = round > 5;
    let msg = last;
    if (done) {
      const won = pScore > aScore;
      if (won) { const pay = 90; api.addMon(pay); w2b.duelWins = (w2b.duelWins || 0) + 1; api.ping("done"); msg += ` — You WIN! +${pay} mon`; }
      else msg += " — Ace takes the pot!";
      api.save();
    }
    page("Data-Card Clash (vs Ace)", `<div style="text-align:center;padding:10px">
      <p><strong>Round ${Math.min(round, 5)}/5</strong> · You ${pScore} — ${aScore} Ace</p>
      <p style="margin:12px 0">${msg || "Draw higher cyber-packets than Ace over 5 rounds!"}</p>
      ${done ? `<button class="btn btn-accent" id="w2b-cc-re">Play Again</button>` : `<button class="btn btn-accent" id="w2b-cc-go">Draw Packet</button>`}
    </div>`, (el) => {
      const go = el.querySelector("#w2b-cc-go"), re = el.querySelector("#w2b-cc-re");
      if (go) go.onclick = () => { const { pCard, aCard } = draw(); round++; render(`You drew [${pCard}] vs Ace's [${aCard}]`); };
      if (re) re.onclick = () => openCyberCardsUI({ w2b, api, page });
    });
  };
  render();
}

export function openFirewallUI({ s, w2b, api, page, closePage, addXp }) {
  let floor = 1, hp = 12;
  const render = (log = "Breach Layer 1 of the Firewall Maze.") => {
    if (hp <= 0) {
      return page("Firewall Maze", `<p>Your deck overheated! Ejected safely.</p><button class="btn btn-accent" id="w2b-fw-re">Retry</button>`, (el) => {
        el.querySelector("#w2b-fw-re").onclick = () => openFirewallUI({ s, w2b, api, page, closePage, addXp });
      });
    }
    if (floor > 5) {
      const bonus = w2b.charms?.shield2b ? 1.25 : 1;
      const pay = Math.round(180 * bonus);
      api.addMon(pay);
      addXp(90);
      w2b.labyrinthCleared = (w2b.labyrinthCleared || 0) + 1;
      api.ping("done");
      api.save();
      return page("Firewall Maze Cleared!", `<p>All 5 security layers breached! +${pay} mon & +90 XP.</p><button class="btn btn-accent" id="w2b-fw-ok">Exit</button>`, (el) => {
        el.querySelector("#w2b-fw-ok").onclick = closePage;
      });
    }
    page(`Firewall Maze — Layer ${floor}/5`, `<div style="padding:10px">
      <p><strong>Integrity:</strong> ${hp}/12 · ${esc(log)}</p>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px">
        <button class="btn btn-accent" data-m="brute">Brute-Force Gate</button>
        <button class="btn" data-m="stealth">Stealth Tunnel</button>
        <button class="btn" data-m="patch">Patch Integrity (+3 HP, 25 mon)</button>
      </div>
    </div>`, (el) => {
      el.querySelectorAll("[data-m]").forEach((b) => {
        b.onclick = () => {
          const m = b.dataset.m;
          if (m === "patch") {
            if (s.mon < 25) return render("Not enough mon to patch!");
            s.mon -= 25; hp = Math.min(12, hp + 3);
            return render("Integrity patched +3.");
          }
          const hit = m === "brute" ? (Math.random() < 0.45 ? 3 : 1) : (Math.random() < 0.25 ? 2 : 0);
          hp -= hit;
          floor++;
          render(hit ? `ICE counter-hit for -${hit} HP, but you broke through!` : "Clean breach! Zero damage.");
        };
      });
    });
  };
  render();
}

export function openNetBountyUI({ s, w2b, api, page, addXp }) {
  const rows = W2B_BOUNTIES.map(([id, name, lv, pay, desc]) => {
    const done = !!w2b.bounties[id];
    return `<div class="wd-row"><div><strong>${esc(name)}</strong> <span class="wd-sub">Lv.${lv} · +${pay} mon</span><div class="wd-sub">${esc(desc)}</div></div><button class="btn btn-sm ${done ? "" : "btn-accent"}" data-bn="${id}">${done ? "Re-Hunt (+50%)" : "Neutralize"}</button></div>`;
  }).join("");
  page("Net-Runner Bounty Board", rows, (el) => {
    el.querySelectorAll("[data-bn]").forEach((b) => {
      b.onclick = () => {
        const bn = W2B_BOUNTIES.find((x) => x[0] === b.dataset.bn);
        if (!bn) return;
        const first = !w2b.bounties[bn[0]];
        w2b.bounties[bn[0]] = (w2b.bounties[bn[0]] || 0) + 1;
        const mult = (first ? 1 : 0.5) * (w2b.charms?.shield2b ? 1.25 : 1);
        const pay = Math.round(bn[3] * mult);
        api.addMon(pay);
        addXp(bn[2] * 25);
        api.ping("done");
        api.save();
        openNetBountyUI({ s, w2b, api, page, addXp });
      };
    });
  });
}

export function openHoloMuseumUI({ w2b, api, page, sayToast }) {
  const found = Object.keys(w2b.relics).length;
  const rows = W2B_RELICS.map(([id, name, desc]) => {
    const has = !!w2b.relics[id];
    return `<div class="wd-row"><div><strong>${has ? esc(name) : "???"}</strong><div class="wd-sub">${has ? esc(desc) : "Undiscovered Cyber-Relic"}</div></div><span>${has ? "💎 Archived" : "🔒"}</span></div>`;
  }).join("");
  page(`Holo-Museum & Vault (${found}/${W2B_RELICS.length})`, rows);
}

export function openNeonArenaUI({ s, w2b, api, page, addXp }) {
  page("Neon Duel Arena", `<div style="text-align:center;padding:12px">
    <p>Face holographic cyber-fox challengers for mon and XP!</p>
    <p class="wd-sub">Arena Victories: ${w2b.duelWins || 0}</p>
    <button class="btn btn-accent" id="w2b-ar-go">Enter Duel Match</button>
  </div>`, (el) => {
    el.querySelector("#w2b-ar-go").onclick = () => {
      const win = Math.random() < 0.72 + (w2b.level || 1) * 0.01;
      if (win) {
        const pay = 75 + (w2b.level || 1) * 6;
        w2b.duelWins = (w2b.duelWins || 0) + 1;
        api.addMon(pay);
        addXp(35);
        api.ping("done");
        api.save();
        el.querySelector(".wd-sub").textContent = `Victory! +${pay} mon (Total Wins: ${w2b.duelWins})`;
      } else {
        api.ping("blip");
        el.querySelector(".wd-sub").textContent = "Close bout! Your opponent parried at the bell.";
      }
    };
  });
}

export function openPenthouseUI({ s, w2b, api, page, sayToast }) {
  w2b.furn ||= {};
  const rows = W2B_FURNITURE.map(([id, name, cost]) => {
    const qty = w2b.furn[id] || 0;
    return `<div class="wd-row"><div><strong>${esc(name)}</strong> <span class="wd-sub">Owned: ${qty}</span></div><button class="btn btn-sm btn-accent" data-fn="${id}" ${s.mon < cost ? "disabled" : ""}>Buy (${cost} mon)</button></div>`;
  }).join("");
  page("Penthouse Pod (Cyber-Decor)", `<p class="wd-sub">Customize your neon high-rise apartment in Sector Zero.</p>${rows}`, (el) => {
    el.querySelectorAll("[data-fn]").forEach((b) => {
      b.onclick = () => {
        const f = W2B_FURNITURE.find((x) => x[0] === b.dataset.fn);
        if (!f || s.mon < f[2]) return;
        s.mon -= f[2];
        w2b.furn[f[0]] = (w2b.furn[f[0]] || 0) + 1;
        api.giveFurn?.(f[0]);
        api.ping("done");
        sayToast(`Placed ${f[1]} in Penthouse Pod!`);
        api.save();
        openPenthouseUI({ s, w2b, api, page, sayToast });
      };
    });
  });
}

export function openDigitalShrineUI({ w2b, todayStr, api, page, sayToast }) {
  const claimed = w2b.fortune?.day === todayStr;
  page("Digital Fox Shrine", `<div style="text-align:center;padding:14px">
    <p>Draw a digital cyber-omikuji once per day for an XP overclock and mon blessing.</p>
    <p id="w2b-sh-t" class="wd-sub">${claimed ? `Today's Fortune: ${w2b.fortune.label}` : "The holo-torii awaits your prayer."}</p>
    <button class="btn btn-accent" id="w2b-sh-go" ${claimed ? "disabled" : ""}>Draw Cyber-Fortune</button>
  </div>`, (el) => {
    el.querySelector("#w2b-sh-go").onclick = () => {
      if (w2b.fortune?.day === todayStr) return;
      w2b.fortune = { day: todayStr, buff: "xp", label: "Neon Overclock (+35% XP today + 60 mon)" };
      api.addMon(60);
      api.ping("done");
      sayToast("Digital Fox Shrine: +60 mon & +35% XP today!");
      api.save();
      openDigitalShrineUI({ w2b, todayStr, api, page, sayToast });
    };
  });
}

export function openArcadeUI({ s, w2b, api, page, addXp }) {
  let score = 0, round = 0, timer = null, active = false;
  page("Pixel-Fox Arcade — Cyber Breach", `<div style="text-align:center;padding:12px">
    <p>Hit the neon target button as soon as it flashes <strong>CYAN</strong>!</p>
    <p id="w2b-arc-st" style="font-weight:700">Score: 0 / 5</p>
    <button type="button" id="w2b-arc-pad" style="width:220px;height:100px;border-radius:14px;border:2px solid #38f6ff;background:#101830;color:#fff;font:800 17px system-ui;cursor:pointer;margin:12px 0">Start Breach</button>
  </div>`, (el) => {
    const pad = el.querySelector("#w2b-arc-pad"), st = el.querySelector("#w2b-arc-st");
    const arm = () => {
      active = false;
      pad.style.background = "#101830";
      pad.textContent = "Wait for CYAN…";
      timer = setTimeout(() => {
        active = true;
        pad.style.background = "#096a78";
        pad.textContent = "NOW! CLICK!";
      }, 650 + Math.random() * 1200);
    };
    pad.onclick = () => {
      if (round === 0 && !active) { round = 1; return arm(); }
      if (!active) { clearTimeout(timer); st.textContent = "Too early! Try again."; return arm(); }
      score++;
      round++;
      api.ping("blip");
      if (round > 5) {
        active = false;
        const pay = 40 + score * 12;
        api.addMon(pay);
        addXp(30);
        api.ping("done");
        api.save();
        pad.style.background = "#1e3a2e";
        pad.textContent = `Breach Complete! +${pay} mon`;
        st.textContent = `Final Score: ${score}/5`;
        round = 0; score = 0;
        return;
      }
      st.textContent = `Score: ${score} / 5`;
      arm();
    };
    return () => clearTimeout(timer);
  });
}

export function openRamenUI({ s, w2b, api, page, sayToast, speedBuffCb }) {
  page("Midnight Ramen Bar", `<div style="text-align:center;padding:12px">
    <p>Chef Yoru's Electric Miso Ramen grants <strong>+35% Turbo Speed</strong> for 3 minutes!</p>
    <button class="btn btn-accent" id="w2b-rm-go" ${s.mon < 25 ? "disabled" : ""}>Order Synth-Ramen (25 mon)</button>
  </div>`, (el) => {
    el.querySelector("#w2b-rm-go").onclick = () => {
      if (s.mon < 25) return;
      s.mon -= 25;
      speedBuffCb(180);
      api.ping("done");
      sayToast("Slurped Midnight Ramen! +35% speed for 3 minutes!");
      api.save();
      el.querySelector("#w2b-rm-go").disabled = s.mon < 25;
    };
  });
}

export function openPlasmaWeldUI({ s, w2b, api, page, addXp }) {
  let pos = 0, dir = 1, raf = 0, hits = 0;
  page("Plasma Weld-Shop", `<div style="text-align:center;padding:12px">
    <p>Stop the plasma arc inside the glowing green zone (3 welds)!</p>
    <div style="position:relative;width:280px;height:26px;margin:14px auto;background:#101524;border:2px solid #38f6ff;border-radius:99px;overflow:hidden">
      <div style="position:absolute;left:110px;width:60px;height:100%;background:rgba(123,255,95,0.35)"></div>
      <div id="w2b-pw-cur" style="position:absolute;left:0;width:8px;height:100%;background:#ff3ea5"></div>
    </div>
    <p id="w2b-pw-st">Welds: 0 / 3</p>
    <button class="btn btn-accent" id="w2b-pw-go">Weld!</button>
  </div>`, (el) => {
    const cur = el.querySelector("#w2b-pw-cur"), st = el.querySelector("#w2b-pw-st");
    const tick = () => {
      pos += dir * 4.5;
      if (pos >= 272) { pos = 272; dir = -1; }
      if (pos <= 0) { pos = 0; dir = 1; }
      cur.style.left = `${pos}px`;
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    el.querySelector("#w2b-pw-go").onclick = () => {
      if (pos >= 108 && pos <= 170) {
        hits++;
        api.ping("blip");
        if (hits >= 3) {
          api.addMon(85);
          addXp(35);
          api.ping("done");
          api.save();
          hits = 0;
          st.textContent = "Perfect weld! +85 mon & +35 XP!";
        } else {
          st.textContent = `Nice! Welds: ${hits} / 3`;
        }
      } else {
        api.ping("blip");
        st.textContent = `Missed the seam! Welds: ${hits} / 3`;
      }
    };
    return () => cancelAnimationFrame(raf);
  });
}

export function openBourseUI({ s, w2b, api, page, sayToast }) {
  w2b.stocks ||= {};
  const tick = Math.floor(Date.now() / 60000);
  const priceOf = (id, base, i) => {
    const wave = Math.sin(tick * 0.7 + i * 1.9) * 0.35 + Math.cos(tick * 0.3 + i) * 0.15;
    return Math.max(12, Math.round(base * (1 + wave)));
  };
  const rows = W2B_STOCKS.map(([id, name, base], i) => {
    const p = priceOf(id, base, i);
    const qty = w2b.stocks[id] || 0;
    return `<div class="wd-row">
      <div><strong>${esc(name)}</strong> <span class="wd-sub">Price: ${p} mon · Held: ${qty}</span></div>
      <div style="display:flex;gap:6px">
        <button class="btn btn-sm btn-accent" data-sb="${id}" ${s.mon < p ? "disabled" : ""}>Buy</button>
        <button class="btn btn-sm" data-ss="${id}" ${qty < 1 ? "disabled" : ""}>Sell</button>
      </div>
    </div>`;
  }).join("");
  page("Neon Black-Market Bourse", `<p class="wd-sub">Prices fluctuate every minute across the Undergrid.</p>${rows}`, (el) => {
    el.querySelectorAll("[data-sb]").forEach((b) => {
      b.onclick = () => {
        const i = W2B_STOCKS.findIndex((x) => x[0] === b.dataset.sb);
        const st = W2B_STOCKS[i];
        const p = priceOf(st[0], st[2], i);
        if (s.mon < p) return;
        s.mon -= p;
        w2b.stocks[st[0]] = (w2b.stocks[st[0]] || 0) + 1;
        api.ping("blip");
        api.save();
        openBourseUI({ s, w2b, api, page, sayToast });
      };
    });
    el.querySelectorAll("[data-ss]").forEach((b) => {
      b.onclick = () => {
        const i = W2B_STOCKS.findIndex((x) => x[0] === b.dataset.ss);
        const st = W2B_STOCKS[i];
        if ((w2b.stocks[st[0]] || 0) < 1) return;
        const p = priceOf(st[0], st[2], i);
        w2b.stocks[st[0]]--;
        api.addMon(p);
        api.ping("done");
        sayToast(`Sold ${st[1]} for +${p} mon`);
        api.save();
        openBourseUI({ s, w2b, api, page, sayToast });
      };
    });
  });
}

export function openDerbyUI({ s, w2b, api, page, addXp }) {
  let racer = 0, rival = 0, raf = 0, running = false, finished = false;
  page("Maglev Hover-Derby", `<div style="text-align:center;padding:12px">
    <p>Tap <strong>BOOST</strong> rapidly to outrun Runner Cipher's Maglev Bike!</p>
    <div style="text-align:left;max-width:320px;margin:14px auto">
      <div style="margin-bottom:8px"><strong>You:</strong><div style="height:14px;background:#101830;border-radius:7px;overflow:hidden"><div id="w2b-db-you" style="width:0%;height:100%;background:#38f6ff"></div></div></div>
      <div><strong>Cipher:</strong><div style="height:14px;background:#101830;border-radius:7px;overflow:hidden"><div id="w2b-db-riv" style="width:0%;height:100%;background:#ff3ea5"></div></div></div>
    </div>
    <p id="w2b-db-st">Ready at the starting grid.</p>
    <button class="btn btn-accent" id="w2b-db-go">Start / BOOST!</button>
  </div>`, (el) => {
    const youBar = el.querySelector("#w2b-db-you"), rivBar = el.querySelector("#w2b-db-riv"), st = el.querySelector("#w2b-db-st");
    const tick = () => {
      if (running && !finished) {
        rival += 0.34;
        youBar.style.width = `${Math.min(100, racer)}%`;
        rivBar.style.width = `${Math.min(100, rival)}%`;
        if (racer >= 100 || rival >= 100) {
          finished = true; running = false;
          if (racer >= rival) {
            const pay = 110;
            api.addMon(pay);
            addXp(45);
            api.ping("done");
            api.save();
            st.textContent = `1st Place! You beat Cipher! +${pay} mon & +45 XP`;
          } else {
            api.ping("blip");
            st.textContent = "Cipher took 1st place! Hit BOOST to rematch.";
          }
        }
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    el.querySelector("#w2b-db-go").onclick = () => {
      if (finished) { racer = 0; rival = 0; finished = false; running = true; st.textContent = "GO! Mash BOOST!"; return; }
      if (!running) { running = true; st.textContent = "GO! Mash BOOST!"; }
      racer += 5.5 + Math.random() * 2.5;
      api.ping("blip");
    };
    return () => cancelAnimationFrame(raf);
  });
}

export function openEventsUI({ w2b, api, page, sayToast, activeEvent, startEvent }) {
  const courierIdx = w2b.courier || 0;
  const nextDrop = W2B_COURIER[courierIdx];
  page("Undergrid Events & Courier Network", `
    <div class="wd-row">
      <div><strong>Grid Surge Event</strong><div class="wd-sub">${activeEvent ? `Active: ${activeEvent.name} (${Math.ceil(activeEvent.left)}s)` : "Trigger a 60s Neon Surge (+2× XP & Shards)"}</div></div>
      <button class="btn btn-sm btn-accent" id="w2b-ev-go" ${activeEvent ? "disabled" : ""}>Trigger Surge</button>
    </div>
    <h3 style="margin:14px 0 6px">8-Stop Cyber-Courier Route (${courierIdx}/${W2B_COURIER.length})</h3>
    ${nextDrop ? `<div class="wd-row"><div><strong>Next Stop: ${esc(nextDrop[1])}</strong><div class="wd-sub">${esc(nextDrop[3])} (+${nextDrop[2]} mon)</div></div><span>📦 Active</span></div>` : `<p class="wd-sub">All 8 Cyber-Courier deliveries completed!</p>`}
  `, (el) => {
    el.querySelector("#w2b-ev-go").onclick = () => {
      startEvent();
      api.ping("done");
      sayToast("Neon Data-Surge activated for 60 seconds!");
      openEventsUI({ w2b, api, page, sayToast, activeEvent: { name: "Neon Data-Surge", left: 60 }, startEvent });
    };
  });
}
